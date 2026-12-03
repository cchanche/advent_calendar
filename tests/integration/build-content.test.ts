// @vitest-environment node
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { build, loadConfigFromFile } from "vite-plus";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { createEdition, createEmptyEdition, createPartlyEmptyEdition } from "../fixtures/editions";

const repository = fileURLToPath(new URL("../../", import.meta.url));
const configFile = resolve(repository, "vite.config.ts");
const roots: string[] = [];

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

async function fixture(value: unknown, raw = false) {
  const root = await mkdtemp(resolve(tmpdir(), "edition-build-"));
  roots.push(root);
  await mkdir(resolve(root, "src/content/artwork"), { recursive: true });
  await writeFile(
    resolve(root, "src/content/edition.json"),
    raw ? String(value) : JSON.stringify(value),
  );
  await cp(
    resolve(repository, "tests/fixtures/artwork/example.svg"),
    resolve(root, "src/content/artwork/example.svg"),
  );
  await writeFile(resolve(root, "index.html"), '<script type="module" src="/entry.js"></script>');
  await writeFile(
    resolve(root, "entry.js"),
    'import url from "./src/content/edition.json?url&no-inline"; console.log(url);',
  );
  return root;
}

function publish(root: string, base = "./") {
  return build({ root, base, configFile, logLevel: "silent", publicDir: false });
}

async function failureMessage(root: string) {
  try {
    await publish(root);
  } catch (error) {
    if (error instanceof Error) return error.message;
    throw new Error("Build failure must provide an actionable diagnostic");
  }
  throw new Error("Invalid synthetic content was published");
}

describe("publication through the registered Vite build gate", () => {
  test.each([createEdition, createPartlyEmptyEdition, createEmptyEdition])(
    "valid and empty content builds as a separate hashed asset",
    async (factory) => {
      const root = await fixture(factory());
      await publish(root);
      const assets = await readdir(resolve(root, "dist/assets"));
      const json = assets.find((name) => /^edition-.+\.json$/.test(name));
      expect(json).toBeDefined();
      expect(JSON.parse(await readFile(resolve(root, "dist/assets", json!), "utf8"))).toEqual(
        factory(),
      );
    },
  );

  test("configuration import alone does not validate content", async () => {
    const root = await fixture("synthetic-private-invalid-json", true);
    const result = await loadConfigFromFile(
      { command: "build", mode: "production" },
      configFile,
      root,
      "silent",
    );
    expect(result).not.toBeNull();
    expect(await failureMessage(root)).toContain("invalid-json");
  });

  test("invalid JSON fails with safe file and parse-location diagnostics", async () => {
    const root = await fixture('{\n"name": "synthetic-private-marker",\n}', true);
    const message = await failureMessage(root);
    expect(message).toContain("src/content/edition.json");
    expect(message).toContain("invalid-json");
    expect(message).toMatch(/line \d+|position \d+/);
    expect(message).not.toContain("synthetic-private-marker");
  });

  test("a missing edition fails publication without exposing filesystem details", async () => {
    const root = await fixture(createEdition());
    await rm(resolve(root, "src/content/edition.json"));
    const message = await failureMessage(root);
    expect(message).toContain("unreadable-edition");
    expect(message).toContain("src/content/edition.json");
    expect(message).not.toContain(root);
  });

  test.each(["./", "/synthetic/subdirectory/"])(
    "the actual loader and artwork manifest emit base-aware, non-inlined assets (%s)",
    async (base) => {
      const input = createEdition({ artworkDays: [1] });
      input.doors[0].discovery!.artwork!.file = "nested/example.SvG";
      const root = await fixture(input);
      for (const directory of ["browser", "domain"]) {
        await cp(resolve(repository, `src/${directory}`), resolve(root, `src/${directory}`), {
          recursive: true,
        });
      }
      await cp(
        resolve(repository, "src/content/artwork.ts"),
        resolve(root, "src/content/artwork.ts"),
      );
      await mkdir(resolve(root, "src/content/artwork/nested"));
      await cp(
        resolve(repository, "tests/fixtures/artwork/example.svg"),
        resolve(root, "src/content/artwork/nested/example.SvG"),
      );
      await writeFile(
        resolve(root, "entry.js"),
        `
        import { createEditionLoader } from './src/browser/edition-loader.ts';
        import { getArtworkUrl } from './src/content/artwork.ts';
        globalThis.foundation = { loader: createEditionLoader(), image: getArtworkUrl('nested/example.SvG'), missing: getArtworkUrl('absent.png') };
      `,
      );
      await build({
        root,
        base,
        configFile,
        logLevel: "silent",
        publicDir: false,
        build: { modulePreload: { polyfill: false } },
      });
      const assets = await readdir(resolve(root, "dist/assets"));
      const entry = assets.find((name) => /^index-.+\.js$/.test(name));
      const json = assets.find((name) => /^edition-.+\.json$/.test(name));
      const image = assets.find((name) => /^example-.+\.SvG$/.test(name));
      expect(entry).toBeDefined();
      expect(json).toBeDefined();
      expect(image).toBeDefined();
      // Execute the emitted URL wiring in Node, with a synthetic fetch, not a browser.
      const { stdout } = await promisify(execFile)(process.execPath, [
        "--input-type=module",
        "-e",
        `
        import { readFile } from 'node:fs/promises';
        const requests = [];
        globalThis.fetch = async (url) => {
          requests.push(url);
          return new Response(await readFile(process.argv[2], 'utf8'));
        };
        await import(process.argv[1]);
        const before = requests.length;
        const result = await globalThis.foundation.loader.load();
        console.log(JSON.stringify({ before, requests, status: result.status, image: globalThis.foundation.image, missing: globalThis.foundation.missing === undefined }));
      `,
        pathToFileURL(resolve(root, "dist/assets", entry!)).href,
        resolve(root, "dist/assets", json!),
      ]);
      const observed = JSON.parse(stdout);
      expect(observed.before).toBe(0);
      expect(observed.status).toBe("ready");
      expect(observed.requests).toHaveLength(1);
      expect(observed.missing).toBe(true);
      if (base === "./") {
        expect(observed.requests[0]).toBe(pathToFileURL(resolve(root, "dist/assets", json!)).href);
        expect(observed.image).toBe(pathToFileURL(resolve(root, "dist/assets", image!)).href);
      } else {
        expect(observed.requests[0]).toBe(`${base}assets/${json}`);
        expect(observed.image).toBe(`${base}assets/${image}`);
      }
      const javascript = await readFile(resolve(root, "dist/assets", entry!), "utf8");
      expect(javascript).not.toContain(input.name);
      expect(javascript).not.toContain("data:image");
    },
  );

  test.each(["./", "/synthetic/subdirectory/"])(
    "automatic artwork lookup survives the production bundle (%s)",
    async (base) => {
      const input = createEdition({ emptyDays: [2] });
      const root = await fixture(input);
      for (const directory of ["browser", "domain"]) {
        await cp(resolve(repository, `src/${directory}`), resolve(root, `src/${directory}`), {
          recursive: true,
        });
      }
      await cp(
        resolve(repository, "src/content/artwork.ts"),
        resolve(root, "src/content/artwork.ts"),
      );
      const svg = await readFile(resolve(repository, "tests/fixtures/artwork/example.svg"), "utf8");
      await writeFile(resolve(root, "src/content/artwork/01_cover.SvG"), `${svg}\n`);
      await writeFile(resolve(root, "src/content/artwork/02_cover.svg"), `${svg}\n\n`);
      await writeFile(
        resolve(root, "entry.js"),
        `
        import { createEditionLoader } from './src/browser/edition-loader.ts';
        import { getArtworkForDate, getArtworkUrl } from './src/content/artwork.ts';
        globalThis.foundation = { loader: createEditionLoader({ artworkForDate: getArtworkForDate }), getArtworkUrl };
      `,
      );
      await build({
        root,
        base,
        configFile,
        logLevel: "silent",
        publicDir: false,
        build: { modulePreload: { polyfill: false } },
      });
      const assets = await readdir(resolve(root, "dist/assets"));
      const entry = assets.find((name) => /^index-.+\.js$/.test(name));
      const json = assets.find((name) => /^edition-.+\.json$/.test(name));
      const image = assets.find((name) => /^01_cover-.+\.SvG$/.test(name));
      expect(entry).toBeDefined();
      expect(json).toBeDefined();
      expect(image).toBeDefined();
      const { stdout } = await promisify(execFile)(process.execPath, [
        "--input-type=module",
        "-e",
        `
        import { readFile } from 'node:fs/promises';
        globalThis.fetch = async () => new Response(await readFile(process.argv[2], 'utf8'));
        await import(process.argv[1]);
        const result = await globalThis.foundation.loader.load();
        const doors = result.edition.doors;
        console.log(JSON.stringify({ status: result.status, artwork: doors[0].discovery.artwork,
          image: globalThis.foundation.getArtworkUrl(doors[0].discovery.artwork.file),
          empty: doors[1].discovery, missing: doors[2].discovery.artwork ?? null }));
      `,
        pathToFileURL(resolve(root, "dist/assets", entry!)).href,
        resolve(root, "dist/assets", json!),
      ]);
      const observed = JSON.parse(stdout);
      expect(observed.status).toBe("ready");
      expect(observed.artwork).toEqual({ file: "01_cover.SvG" });
      expect(observed.empty).toBeNull();
      expect(observed.missing).toBeNull();
      expect(observed.image).toBe(
        base === "./"
          ? pathToFileURL(resolve(root, "dist/assets", image!)).href
          : `${base}assets/${image}`,
      );
      expect(JSON.parse(await readFile(resolve(root, "dist/assets", json!), "utf8"))).toEqual(
        input,
      );
    },
  );

  test("direct builds cannot bypass the shared validator and report all affected dates", async () => {
    const input = createEdition();
    input.doors[0].date = "2026-12-02";
    input.doors[2].discovery!.sources.youtube = "synthetic-private-marker";
    const message = await failureMessage(await fixture(input));
    for (const expected of [
      "missing-door",
      "duplicate-date",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "discovery.sources.youtube",
    ])
      expect(message).toContain(expected);
    expect(message).not.toContain("synthetic-private-marker");
  });

  test("valid local SVG and PNG artwork pass", async () => {
    const input = createEdition({ artworkDays: [1, 2] });
    input.doors[1].discovery!.artwork!.file = "example.png";
    const root = await fixture(input);
    await cp(
      resolve(repository, "tests/fixtures/performance/example.png"),
      resolve(root, "src/content/artwork/example.png"),
    );
    await expect(publish(root)).resolves.toBeDefined();
  });

  test("automatic artwork is optional and only matches supported root-level day names", async () => {
    const root = await fixture(createEdition({ emptyDays: [2] }));
    const artwork = resolve(root, "src/content/artwork");
    await cp(
      resolve(repository, "tests/fixtures/artwork/example.svg"),
      resolve(artwork, "01_cover.SvG"),
    );
    await cp(
      resolve(repository, "tests/fixtures/artwork/example.svg"),
      resolve(artwork, "25_cover.svg"),
    );
    for (const name of [
      "00_bad.svg",
      "26_bad.svg",
      "1_bad.svg",
      "01_bad.txt",
      "02_bad.svg",
      "02_other.svg",
    ])
      await writeFile(resolve(artwork, name), "not an image");
    await mkdir(resolve(artwork, "nested"));
    await writeFile(resolve(artwork, "nested/01_nested.svg"), "not an image");
    await expect(publish(root)).resolves.toBeDefined();
  });

  test("an absent artwork directory is allowed when no artwork is authored", async () => {
    const root = await fixture(createEdition());
    await rm(resolve(root, "src/content/artwork"), { recursive: true });
    await expect(publish(root)).resolves.toBeDefined();
  });

  test("multiple automatic matches for a discovery fail without exposing filenames", async () => {
    const root = await fixture(createEdition());
    for (const name of ["01_synthetic-private-one.svg", "01_synthetic-private-two.PNG"])
      await writeFile(resolve(root, "src/content/artwork", name), "not an image");
    const message = await failureMessage(root);
    expect(message).toContain("2026-12-01");
    expect(message).toContain("duplicate-artwork");
    expect(message).not.toContain("synthetic-private");
    expect(message).not.toContain(root);
  });

  test.each([
    "non-image",
    "wrong-extension",
    "directory",
    "symlink",
    "control",
    "backslash",
    "colon",
    "percent",
    "query",
    "hash",
  ])("automatic %s artwork blocks publication safely", async (kind) => {
    const root = await fixture(createEdition());
    const suffix =
      { control: "\n", backslash: "\\", colon: ":", percent: "%", query: "?", hash: "#" }[kind] ??
      "";
    const image = resolve(root, "src/content/artwork", `01_synthetic-private${suffix}.svg`);
    if (kind === "directory") await mkdir(image);
    else if (kind === "symlink") {
      const outside = resolve(root, "outside.svg");
      await cp(resolve(repository, "tests/fixtures/artwork/example.svg"), outside);
      await symlink(outside, image);
    } else if (kind === "non-image") await writeFile(image, "synthetic-private-marker");
    else
      await cp(
        resolve(
          repository,
          kind === "wrong-extension"
            ? "tests/fixtures/performance/example.png"
            : "tests/fixtures/artwork/example.svg",
        ),
        image,
      );
    const message = await failureMessage(root);
    expect(message).toContain("2026-12-01");
    expect(message).toContain("invalid-artwork");
    expect(message).not.toContain("synthetic-private");
    expect(message).not.toContain(root);
  });

  test("artwork failures aggregate with original indices even when authored out of order", async () => {
    const input = createEdition({ artworkDays: [1, 2] });
    input.doors[0].discovery!.artwork!.file = "missing-one.png";
    input.doors[1].discovery!.artwork!.file = "missing-two.png";
    input.doors.reverse();
    const message = await failureMessage(await fixture(input));
    expect(message).toContain("2026-12-01 doors[24].discovery.artwork.file");
    expect(message).toContain("2026-12-02 doors[23].discovery.artwork.file");
    expect(message).not.toContain("missing-one");
    expect(message).not.toContain("missing-two");
  });

  test.each([
    "missing",
    "non-image",
    "wrong-extension",
    "directory",
    "symlink",
    "traversal",
    "absolute",
  ])("%s artwork blocks publication safely", async (kind) => {
    const input = createEdition({ artworkDays: [1] });
    const artwork = input.doors[0].discovery!.artwork!;
    if (kind === "missing") artwork.file = "synthetic-private-marker.png";
    if (kind === "traversal") artwork.file = "../synthetic-private-marker.png";
    if (kind === "absolute") artwork.file = "/synthetic-private-marker.png";
    const root = await fixture(input);
    const image = resolve(root, "src/content/artwork/example.svg");
    if (["non-image", "wrong-extension", "directory", "symlink"].includes(kind)) await rm(image);
    if (kind === "non-image") await writeFile(image, "synthetic-private-marker");
    if (kind === "wrong-extension")
      await cp(resolve(repository, "tests/fixtures/performance/example.png"), image);
    if (kind === "directory") await mkdir(image);
    if (kind === "symlink") {
      const outside = resolve(root, "synthetic-private-marker.svg");
      await cp(resolve(repository, "tests/fixtures/artwork/example.svg"), outside);
      await symlink(outside, image);
    }
    const message = await failureMessage(root);
    expect(message).toContain("2026-12-01");
    expect(message).toContain("doors[0].discovery.artwork.file");
    expect(message).not.toContain("synthetic-private-marker");
    expect(message).not.toContain(root);
  });
});
