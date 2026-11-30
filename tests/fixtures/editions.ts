// Synthetic authoring inputs, deliberately independent of implementation types/validators.
export type FixtureDiscoveryType = "song" | "album" | "live-performance" | "other";

export interface FixtureDiscovery {
  title: string;
  creator: string;
  type: FixtureDiscoveryType;
  typeLabel?: string;
  sources: { youtube?: string; spotify?: string };
  trivia?: string[];
  note?: string;
  artwork?: { file: string; width: number; height: number };
}

export interface FixtureEdition {
  schemaVersion: 1;
  id: string;
  name: string;
  year: number;
  doors: { date: string; discovery: FixtureDiscovery | null }[];
}

export const discoveryTypes: readonly FixtureDiscoveryType[] = [
  "song",
  "album",
  "live-performance",
  "other",
];

export function createDiscovery(day = 1, type: FixtureDiscoveryType = "song"): FixtureDiscovery {
  const label = String(day).padStart(2, "0");
  return {
    title: `Synthetic Selection ${label}`,
    creator: `Synthetic Creator ${label}`,
    type,
    ...(type === "other" ? { typeLabel: "Synthetic session" } : {}),
    sources: { youtube: `https://www.youtube.com/watch?v=synthetic${label}` },
    trivia: [`Synthetic trivia ${label} A.`, `Synthetic trivia ${label} B.`],
    note: `Synthetic note ${label}.\n\nAnother synthetic paragraph.`,
  };
}

export function createLongDiscovery(day = 1): FixtureDiscovery {
  return {
    ...createDiscovery(day),
    title: "Synthetic long title with several wrapping words. ".repeat(12).trim(),
    creator: "Synthetic creator with a long credit. ".repeat(6).trim(),
    trivia: Array.from({ length: 4 }, (_, index) =>
      `Synthetic trivia paragraph ${index + 1}. `.repeat(20).trim(),
    ),
    note: [
      ...Array.from({ length: 8 }, () => "Synthetic long note. ".repeat(50).trim()),
      "SyntheticUnbrokenWord".repeat(20),
      "Plain text only: <strong>not HTML</strong> and **not Markdown**.",
    ].join("\n\n"),
  };
}

interface EditionOptions {
  id?: string;
  year?: number;
  emptyDays?: readonly number[];
  longDays?: readonly number[];
  artworkDays?: readonly number[];
}

export function createEdition({
  id = "synthetic-music-2026",
  year = 2026,
  emptyDays = [],
  longDays = [],
  artworkDays = [],
}: EditionOptions = {}): FixtureEdition {
  return {
    schemaVersion: 1,
    id,
    name: "Synthetic Music Calendar",
    year,
    doors: Array.from({ length: 25 }, (_, index) => {
      const day = index + 1;
      const discovery = longDays.includes(day)
        ? createLongDiscovery(day)
        : createDiscovery(day, discoveryTypes[index % discoveryTypes.length]);
      if (artworkDays.includes(day)) {
        discovery.artwork = { file: "example.svg", width: 600, height: 600 };
      }
      return {
        date: `${year}-12-${String(day).padStart(2, "0")}`,
        discovery: emptyDays.includes(day) ? null : discovery,
      };
    }),
  };
}

export function createPartlyEmptyEdition(): FixtureEdition {
  return createEdition({ emptyDays: [2, 12, 24] });
}

export function createEmptyEdition(): FixtureEdition {
  return createEdition({ emptyDays: Array.from({ length: 25 }, (_, index) => index + 1) });
}

// Separate objects let maintenance tests replace a snapshot without mutating old visits.
export function createMaintenanceSnapshots(day = 7) {
  if (!Number.isInteger(day) || day < 1 || day > 25) {
    throw new RangeError("Synthetic maintenance day must be between 1 and 25.");
  }
  const beforeAdd = createEdition({ emptyDays: [day] });
  const added = createEdition();
  const edited = createEdition();
  edited.doors[day - 1].discovery = {
    ...createDiscovery(day, "album"),
    title: "Synthetic edited selection",
    note: "Synthetic replacement note.",
  };
  const deleted = createEdition({ emptyDays: [day] });
  const restored = createEdition();
  restored.doors[day - 1].discovery = {
    ...createDiscovery(day, "other"),
    title: "Synthetic restored selection",
  };
  return { date: added.doors[day - 1].date, beforeAdd, added, edited, deleted, restored };
}

export function createMalformedEditions(): { name: string; value: unknown }[] {
  const edition = createEdition();
  const discovery = createDiscovery();
  const withDiscovery = (value: unknown) => ({
    ...createEdition(),
    doors: edition.doors.map((door, index) =>
      index === 0 ? { ...door, discovery: value } : { ...door },
    ),
  });

  return [
    { name: "wrong-root", value: [] },
    { name: "unsupported-version", value: { ...createEdition(), schemaVersion: 2 } },
    { name: "unknown-root-field", value: { ...createEdition(), unexpected: true } },
    { name: "invalid-id", value: { ...createEdition(), id: "Not a slug" } },
    { name: "blank-name", value: { ...createEdition(), name: "  " } },
    { name: "invalid-year", value: { ...createEdition(), year: 999 } },
    { name: "missing-date", value: { ...createEdition(), doors: edition.doors.slice(1) } },
    {
      name: "duplicate-date",
      value: { ...createEdition(), doors: [edition.doors[0], ...edition.doors.slice(0, 24)] },
    },
    ...["2026-12-26", "2027-12-01", "2026-12-1"].map((date) => ({
      name: `invalid-date-${date}`,
      value: {
        ...createEdition(),
        doors: [{ ...edition.doors[0], date }, ...edition.doors.slice(1)],
      },
    })),
    {
      name: "missing-discovery",
      value: {
        ...createEdition(),
        doors: [{ date: edition.doors[0].date }, ...edition.doors.slice(1)],
      },
    },
    { name: "unknown-discovery-field", value: withDiscovery({ ...discovery, unexpected: true }) },
    { name: "blank-title", value: withDiscovery({ ...discovery, title: "  " }) },
    { name: "wrong-creator-type", value: withDiscovery({ ...discovery, creator: 42 }) },
    { name: "unsupported-type", value: withDiscovery({ ...discovery, type: "podcast" }) },
    { name: "missing-other-label", value: withDiscovery({ ...discovery, type: "other" }) },
    { name: "unexpected-type-label", value: withDiscovery({ ...discovery, typeLabel: "Song" }) },
    ...["/listen/01", "ftp://example.com/01", "https://synthetic:synthetic@example.com/01"].map(
      (youtube, index) => ({
        name: `invalid-listening-url-${index + 1}`,
        value: withDiscovery({ ...discovery, sources: { youtube } }),
      }),
    ),
    { name: "blank-note", value: withDiscovery({ ...discovery, note: "\n " }) },
    { name: "empty-trivia", value: withDiscovery({ ...discovery, trivia: [] }) },
    { name: "blank-trivia", value: withDiscovery({ ...discovery, trivia: [" "] }) },
    {
      name: "missing-accompanying-text",
      value: withDiscovery({
        title: discovery.title,
        creator: discovery.creator,
        type: discovery.type,
        sources: discovery.sources,
      }),
    },
    ...["../example.svg", "/example.svg"].map((file, index) => ({
      name: `unsafe-artwork-path-${index + 1}`,
      value: withDiscovery({ ...discovery, artwork: { file, width: 600, height: 600 } }),
    })),
    {
      name: "invalid-artwork-dimensions",
      value: withDiscovery({
        ...discovery,
        artwork: { file: "example.svg", width: 0, height: 1.5 },
      }),
    },
  ];
}
