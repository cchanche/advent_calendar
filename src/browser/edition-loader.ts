import editionUrl from "../content/edition.json?url&no-inline";
import { getArtworkForDate } from "../content/artwork";
import { validateEdition, type Artwork, type CalendarEdition } from "../domain/edition";

export type EditionLoadResult =
  | { readonly status: "ready"; readonly edition: CalendarEdition }
  | { readonly status: "unavailable" };
export type EditionLoadState = EditionLoadResult | { readonly status: "idle" | "loading" };

function freezeSnapshot<T>(value: T): T {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) freezeSnapshot(child);
    Object.freeze(value);
  }
  return value;
}

/** Create once per document/session. A ready snapshot is pinned; failures may retry. */
export function createEditionLoader(
  options: {
    url?: string;
    fetch?: typeof globalThis.fetch;
    artworkForDate?: (date: string) => Artwork | undefined;
  } = {},
) {
  let state: EditionLoadState = Object.freeze({ status: "idle" });
  let pending: Promise<EditionLoadResult> | undefined;

  async function request(): Promise<EditionLoadResult> {
    try {
      const response = await (options.fetch ?? globalThis.fetch)(options.url ?? editionUrl, {
        method: "GET",
        mode: "same-origin",
        credentials: "same-origin",
      });
      if (!response.ok) return Object.freeze({ status: "unavailable" });
      const value: unknown = await response.json();
      const result = validateEdition(value);
      if (result.ok) {
        const artworkForDate = options.artworkForDate;
        const edition = artworkForDate
          ? {
              ...result.edition,
              doors: result.edition.doors.map((door) => ({
                ...door,
                discovery: door.discovery
                  ? { ...door.discovery, artwork: artworkForDate(door.date) }
                  : null,
              })),
            }
          : result.edition;
        return freezeSnapshot({ status: "ready" as const, edition });
      }
    } catch {
      // Network, decoding and schema details belong outside visitor-facing state.
    }
    return Object.freeze({ status: "unavailable" });
  }

  return {
    getState: (): EditionLoadState => state,
    load(): Promise<EditionLoadResult> {
      if (state.status === "ready") return Promise.resolve(state);
      if (pending) return pending;
      state = Object.freeze({ status: "loading" });
      pending = request().then((result) => {
        state = result;
        pending = undefined;
        return result;
      });
      return pending;
    },
  };
}

export type EditionLoader = ReturnType<typeof createEditionLoader>;

export function createActiveEditionLoader(): EditionLoader {
  return createEditionLoader({ artworkForDate: getArtworkForDate });
}
