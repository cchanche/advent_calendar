export interface Artwork {
  readonly file: string;
  readonly width?: number;
  readonly height?: number;
}

export interface ListeningSources {
  readonly youtube?: string;
  readonly spotify?: string;
}

interface DiscoveryContent {
  readonly title: string;
  readonly creator: string;
  readonly sources: ListeningSources;
  readonly trivia?: readonly string[];
  readonly note?: string;
  readonly artwork?: Artwork;
}

export type MusicalDiscovery = DiscoveryContent &
  (
    | { readonly type: "song" | "album" | "live-performance"; readonly typeLabel?: never }
    | { readonly type: "other"; readonly typeLabel: string }
  );

export interface DailyEntry {
  readonly date: string;
  readonly discovery: MusicalDiscovery | null;
}

export interface CalendarEdition {
  readonly schemaVersion: 1;
  readonly id: string;
  readonly name: string;
  readonly year: number;
  readonly doors: readonly DailyEntry[];
}

export type EditionIssueCode =
  | "missing-door"
  | "duplicate-date"
  | "out-of-schedule"
  | "invalid-field"
  | "unknown-field"
  | "invalid-listening-url"
  | "missing-accompanying-text"
  | "unsupported-version";

export interface EditionIssue {
  readonly code: EditionIssueCode;
  readonly path: string;
  readonly date?: string;
  readonly message: string;
}

export type EditionValidation =
  | { readonly ok: true; readonly edition: CalendarEdition }
  | { readonly ok: false; readonly issues: readonly EditionIssue[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function has(value: Record<string, unknown>, field: string): boolean {
  return Object.prototype.hasOwnProperty.call(value, field);
}

// Only canonical calendar dates can enter diagnostics. Never echo malformed input.
function canonicalDate(value: unknown): string | undefined {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1] ? value : undefined;
}

function isListeningUrl(value: string): boolean {
  // URL() repairs incomplete URLs and strips control characters; authoring must not.
  // eslint-disable-next-line no-control-regex -- Reject control characters rather than silently repairing authored URLs.
  if (!/^https?:\/\/[^/]/i.test(value) || /[\u0000-\u0020\u007f\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.hostname !== "" &&
      url.username === "" &&
      url.password === ""
    );
  } catch {
    return false;
  }
}

function isPlatformUrl(value: string, platform: keyof ListeningSources): boolean {
  if (!isListeningUrl(value)) return false;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.port !== "") return false;
  return platform === "spotify"
    ? url.hostname === "open.spotify.com"
    : ["www.youtube.com", "youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"].includes(
        url.hostname,
      );
}

function isArtworkPath(value: string): boolean {
  return (
    // eslint-disable-next-line no-control-regex -- Local paths must not contain NUL or other control characters.
    !/[\u0000-\u001f\u007f\\:%?#]/.test(value) &&
    value.split("/").every((part) => part !== "" && part !== "." && part !== "..") &&
    /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(value)
  );
}

class EditionParser {
  readonly issues: EditionIssue[] = [];

  issue(code: EditionIssueCode, path: string, message: string, date?: string) {
    this.issues.push({ code, path, ...(date ? { date } : {}), message });
  }

  object(value: unknown, fields: readonly string[], path: string, date?: string) {
    if (!isRecord(value)) {
      this.issue("invalid-field", path, "Supply an object with the documented fields.", date);
      return;
    }
    if (Object.keys(value).some((key) => !fields.includes(key))) {
      // Unknown keys may themselves contain private prose; report the safe parent only.
      this.issue("unknown-field", path, "Remove fields not listed in the edition contract.", date);
    }
    return value;
  }

  text(value: unknown, path: string, date?: string): string | undefined {
    if (typeof value !== "string" || value.trim() === "") {
      this.issue("invalid-field", path, "Supply nonblank text.", date);
      return;
    }
    return value.trim();
  }

  artwork(value: unknown, path: string, date?: string): Artwork | undefined {
    const item = this.object(value, ["file", "width", "height"], path, date);
    if (!item) return;
    const file = this.text(item.file, `${path}.file`, date);
    if (file && !isArtworkPath(file)) {
      this.issue(
        "invalid-field",
        `${path}.file`,
        "Use a relative local image path under src/content/artwork, without traversal.",
        date,
      );
    }
    const dimension = (value: unknown, field: string): number | undefined => {
      if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
        this.issue(
          "invalid-field",
          `${path}.${field}`,
          "Supply a positive integer pixel dimension.",
          date,
        );
        return;
      }
      return value;
    };
    const width = dimension(item.width, "width");
    const height = dimension(item.height, "height");
    if (file && width && height) return { file, width, height };
  }

  discovery(value: unknown, path: string, date?: string): MusicalDiscovery | null | undefined {
    if (value === null) return null;
    const item = this.object(
      value,
      ["title", "creator", "type", "typeLabel", "sources", "trivia", "note", "artwork"],
      path,
      date,
    );
    if (!item) return;
    const title = this.text(item.title, `${path}.title`, date);
    const creator = this.text(item.creator, `${path}.creator`, date);
    const type = this.text(item.type, `${path}.type`, date);
    if (type && !["song", "album", "live-performance", "other"].includes(type)) {
      this.issue(
        "invalid-field",
        `${path}.type`,
        "Choose song, album, live-performance, or other.",
        date,
      );
    }
    let typeLabel: string | undefined;
    if (type === "other") typeLabel = this.text(item.typeLabel, `${path}.typeLabel`, date);
    else if (has(item, "typeLabel")) {
      this.issue(
        "invalid-field",
        `${path}.typeLabel`,
        "Omit typeLabel except when type is other.",
        date,
      );
    }
    let sources: ListeningSources | undefined;
    if (has(item, "sources")) {
      const source = this.object(item.sources, ["youtube", "spotify"], `${path}.sources`, date);
      if (source) {
        const parsed: { youtube?: string; spotify?: string } = {};
        for (const platform of ["youtube", "spotify"] as const) {
          if (!has(source, platform)) continue;
          const url = this.text(source[platform], `${path}.sources.${platform}`, date);
          if (url && !isPlatformUrl(url, platform)) {
            this.issue(
              "invalid-listening-url",
              `${path}.sources.${platform}`,
              "Supply a direct HTTPS URL for this platform, without credentials or a custom port.",
              date,
            );
          }
          if (url) parsed[platform] = url;
        }
        if (!parsed.youtube && !parsed.spotify) {
          this.issue("invalid-field", `${path}.sources`, "Supply YouTube, Spotify, or both.", date);
        }
        sources = parsed;
      }
    } else {
      this.issue("invalid-field", `${path}.sources`, "Supply YouTube, Spotify, or both.", date);
    }
    let trivia: string[] | undefined;
    if (has(item, "trivia")) {
      if (!Array.isArray(item.trivia) || item.trivia.length === 0) {
        this.issue(
          "invalid-field",
          `${path}.trivia`,
          "Supply at least one nonblank trivia item, or omit trivia.",
          date,
        );
      } else {
        trivia = [];
        for (const [index, value] of item.trivia.entries()) {
          const text = this.text(value, `${path}.trivia[${index}]`, date);
          if (text) trivia.push(text);
        }
      }
    }
    const note = has(item, "note") ? this.text(item.note, `${path}.note`, date) : undefined;
    if (!note && !trivia?.length) {
      this.issue(
        "missing-accompanying-text",
        path,
        "Supply nonblank trivia, a note, or both.",
        date,
      );
    }
    const artwork = has(item, "artwork")
      ? this.artwork(item.artwork, `${path}.artwork`, date)
      : undefined;
    if (!title || !creator || !sources) return;
    const content: DiscoveryContent = {
      title,
      creator,
      sources,
      ...(trivia ? { trivia } : {}),
      ...(note ? { note } : {}),
      ...(artwork ? { artwork } : {}),
    };
    if (type === "other" && typeLabel) return { ...content, type, typeLabel };
    if (type === "song" || type === "album" || type === "live-performance")
      return { ...content, type };
  }

  parse(value: unknown): EditionValidation {
    const item = this.object(value, ["schemaVersion", "id", "name", "year", "doors"], "$");
    if (!item) return { ok: false, issues: this.issues };
    if (item.schemaVersion !== 1) {
      this.issue("unsupported-version", "schemaVersion", "Use edition schema version 1.");
    }
    const id = this.text(item.id, "id");
    if (id && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
      this.issue(
        "invalid-field",
        "id",
        "Use a lowercase ASCII slug with single hyphen separators.",
      );
    }
    const name = this.text(item.name, "name");
    const year =
      typeof item.year === "number" &&
      Number.isInteger(item.year) &&
      item.year >= 1000 &&
      item.year <= 9999
        ? item.year
        : undefined;
    if (year === undefined)
      this.issue("invalid-field", "year", "Supply an integer year from 1000 to 9999.");
    const expected = new Set(
      year === undefined
        ? []
        : Array.from(
            { length: 25 },
            (_, index) => `${year}-12-${String(index + 1).padStart(2, "0")}`,
          ),
    );
    const seen = new Set<string>();
    const doors: DailyEntry[] = [];
    if (!Array.isArray(item.doors))
      this.issue("invalid-field", "doors", "Supply an array of 25 dated doors.");
    else {
      if (item.doors.length !== 25)
        this.issue("invalid-field", "doors", "Supply exactly 25 dated doors.");
      for (const [index, value] of item.doors.entries()) {
        const path = `doors[${index}]`;
        const date = isRecord(value) ? canonicalDate(value.date) : undefined;
        const door = this.object(value, ["date", "discovery"], path, date);
        if (!door) continue;
        if (!date)
          this.issue("invalid-field", `${path}.date`, "Supply an exact, valid YYYY-MM-DD date.");
        else {
          if (year !== undefined && !expected.has(date))
            this.issue(
              "out-of-schedule",
              `${path}.date`,
              "Use December 1–25 in the edition year.",
              date,
            );
          if (seen.has(date))
            this.issue("duplicate-date", `${path}.date`, "Supply this date exactly once.", date);
          seen.add(date);
        }
        const discovery = this.discovery(door.discovery, `${path}.discovery`, date);
        if (date && discovery !== undefined) doors.push({ date, discovery });
      }
    }
    for (const date of expected) {
      if (!seen.has(date))
        this.issue(
          "missing-door",
          "doors",
          "Add the missing dated door, with a discovery or explicit null.",
          date,
        );
    }
    if (this.issues.length || !id || !name || year === undefined)
      return { ok: false, issues: this.issues };
    doors.sort((left, right) => left.date.localeCompare(right.date));
    return { ok: true, edition: { schemaVersion: 1, id, name, year, doors } };
  }
}

/** All-or-nothing authoring validation. No I/O, wall clock, or framework dependencies. */
export function validateEdition(value: unknown): EditionValidation {
  return new EditionParser().parse(value);
}
