import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import type { Plugin } from "vite-plus";
import { validateEdition } from "../src/domain/edition";

const editionPath = "src/content/edition.json";
const artworkPath = "src/content/artwork";

function contained(root: string, file: string): boolean {
  const path = relative(root, file);
  return path !== "" && path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

// Check format signatures as well as extensions; this is not a full image decoder.
function isWebImage(bytes: Buffer, extension: string): boolean {
  switch (extension.toLowerCase()) {
    case ".png":
      return (
        bytes.length >= 24 &&
        bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
        bytes.toString("ascii", 12, 16) === "IHDR"
      );
    case ".jpg":
    case ".jpeg":
      return bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    case ".gif":
      return bytes.length >= 13 && /^GIF8[79]a$/.test(bytes.toString("ascii", 0, 6));
    case ".webp":
      return (
        bytes.length >= 20 &&
        bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP"
      );
    case ".avif": {
      if (bytes.length < 16) return false;
      const boxSize = bytes.readUInt32BE(0);
      if (boxSize < 16 || boxSize > bytes.length || bytes.toString("ascii", 4, 8) !== "ftyp")
        return false;
      const brands = [bytes.toString("ascii", 8, 12)];
      for (let offset = 16; offset + 4 <= boxSize; offset += 4)
        brands.push(bytes.toString("ascii", offset, offset + 4));
      return brands.includes("avif") || brands.includes("avis");
    }
    case ".svg": {
      const text = bytes
        .toString("utf8")
        .replace(/^\uFEFF/, "")
        .trim();
      return /^(?:<\?xml\b[^?]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b[^>]*\bxmlns=["']http:\/\/www\.w3\.org\/2000\/svg["'][^>]*(?:\/>|>[\s\S]*<\/svg>)\s*$/.test(
        text,
      );
    }
    default:
      return false;
  }
}

function parseLocation(error: unknown): string {
  if (!(error instanceof SyntaxError)) return "";
  // Native parser messages may include input text. Extract numeric positions only.
  const line = /line (\d+) column (\d+)/.exec(error.message);
  if (line) return ` at line ${line[1]}, column ${line[2]}`;
  const position = /position (\d+)/.exec(error.message);
  return position ? ` at position ${position[1]}` : "";
}

/** Runs only in the actual build lifecycle, including direct Vite/Vite+ builds. */
export function validateEditionPlugin(): Plugin {
  let root: string;
  return {
    name: "validate-edition",
    apply: "build",
    configResolved(config) {
      root = config.root;
    },
    async buildStart() {
      let source: string;
      try {
        source = await readFile(resolve(root, editionPath), "utf8");
      } catch {
        return this.error(
          `${editionPath}: unreadable-edition: Supply a readable edition JSON file.`,
        );
      }
      let value: unknown;
      try {
        value = JSON.parse(source);
      } catch (error) {
        return this.error(
          `${editionPath}: invalid-json${parseLocation(error)}: Correct the JSON syntax.`,
        );
      }
      const result = validateEdition(value);
      if (!result.ok) {
        return this.error(
          `${editionPath}: edition validation failed\n${result.issues.map((issue) => `${issue.date ? `${issue.date} ` : ""}${issue.path}: ${issue.code}: ${issue.message}`).join("\n")}`,
        );
      }
      // Validation succeeded; capture only authored date order for original field indices.
      const dateOrder: string[] = [];
      if (value && typeof value === "object" && "doors" in value && Array.isArray(value.doors)) {
        for (const door of value.doors) {
          if (door && typeof door === "object" && "date" in door && typeof door.date === "string")
            dateOrder.push(door.date);
        }
      }
      const failures: string[] = [];
      let candidates: string[];
      try {
        candidates = (await readdir(resolve(root, artworkPath))).filter(
          (name) =>
            /^(?:0[1-9]|1\d|2[0-5])_/.test(name) &&
            [".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg"].includes(
              extname(name).toLowerCase(),
            ),
        );
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
          return this.error(`${editionPath}: invalid-artwork: Cannot read src/content/artwork.`);
        }
        candidates = [];
      }
      for (const door of result.edition.doors) {
        if (!door.discovery) continue;
        const path = `doors[${dateOrder.indexOf(door.date)}].discovery.artwork`;
        const matches = candidates.filter((name) => name.startsWith(`${door.date.slice(-2)}_`));
        if (matches.length > 1) {
          failures.push(
            `${door.date} ${path}: duplicate-artwork: Supply at most one image for this date.`,
          );
        }
        const files = new Set([
          ...(door.discovery.artwork ? [door.discovery.artwork.file] : []),
          ...(matches.length === 1 ? matches : []),
        ]);
        for (const artwork of files) {
          const field = artwork === door.discovery.artwork?.file ? `${path}.file` : path;
          // eslint-disable-next-line no-control-regex -- Apply the authored local-path rules to discovered names too.
          if (/[\u0000-\u001f\u007f\\:%?#]/.test(artwork)) {
            failures.push(`${door.date} ${field}: invalid-artwork: Use a safe local image path.`);
            continue;
          }
          try {
            const realRoot = await realpath(root);
            const directory = await realpath(resolve(root, artworkPath));
            const file = await realpath(resolve(root, artworkPath, artwork));
            if (!contained(realRoot, directory) || !contained(directory, file)) {
              failures.push(
                `${door.date} ${field}: invalid-artwork: Keep artwork inside src/content/artwork (including symbolic link targets).`,
              );
              continue;
            }
            if (
              !(await stat(file)).isFile() ||
              !isWebImage(await readFile(file), extname(artwork))
            ) {
              failures.push(
                `${door.date} ${field}: invalid-artwork: Supply a local web image matching its file extension.`,
              );
            }
          } catch {
            failures.push(
              `${door.date} ${field}: invalid-artwork: Supply a readable local web image under src/content/artwork.`,
            );
          }
        }
      }
      if (failures.length)
        this.error(`${editionPath}: artwork validation failed\n${failures.join("\n")}`);
    },
  };
}
