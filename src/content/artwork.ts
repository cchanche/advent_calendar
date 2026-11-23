// Eager URL strings, not image bytes: Vite rewrites these for the deployment base.
// The image is requested only when a readable view uses the URL as an image source.
const artworkUrls = import.meta.glob<string>(
  "./artwork/**/*.{[pP][nN][gG],[jJ][pP][gG],[jJ][pP][eE][gG],[gG][iI][fF],[wW][eE][bB][pP],[aA][vV][iI][fF],[sS][vV][gG]}",
  { eager: true, query: "?url&no-inline", import: "default" },
);

export function getArtworkUrl(file: string): string | undefined {
  return artworkUrls[`./artwork/${file}`];
}
