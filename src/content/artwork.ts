// Eager URL strings, not image bytes: Vite rewrites these for the deployment base.
// Image requests start in a committed readable view or an already-opened sleeve.
const artworkUrls = import.meta.glob<string>(
  "./artwork/**/*.{[pP][nN][gG],[jJ][pP][gG],[jJ][pP][eE][gG],[gG][iI][fF],[wW][eE][bB][pP],[aA][vV][iI][fF],[sS][vV][gG]}",
  { eager: true, query: "?url&no-inline", import: "default" },
);

export function getArtworkUrl(file: string): string | undefined {
  return artworkUrls[`./artwork/${file}`];
}

export function getArtworkForDate(date: string): { file: string } | undefined {
  const prefix = `./artwork/${date.slice(8)}_`;
  const matches = Object.keys(artworkUrls).filter(
    (path) => path.startsWith(prefix) && !path.slice("./artwork/".length).includes("/"),
  );
  return matches.length === 1 ? { file: matches[0].slice("./artwork/".length) } : undefined;
}
