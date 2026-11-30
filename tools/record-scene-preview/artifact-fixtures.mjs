/** Synthetic complete-production artifacts and an isolated loopback static host.
 * Importing this module does not build anything or start a server.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import {
  copyFile,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { dirname, extname, isAbsolute, join, relative, sep } from "node:path";

const variantNames = ["baseline", "changed", "restored"];
const extendedVariantNames = ["artworkCases", "separateEdition"];
const editionId = "t049-artifact-check";
const fixedInputs = [
  ".nvmrc",
  "package.json",
  "index.html",
  "tsconfig.json",
  "vite.config.ts",
  "tailwind.config.ts",
  "tooling/validate-edition-plugin.ts",
  "tools/record-material-study/paper-grain.svg",
  "public/manifest.webmanifest",
  "public/icons/apple-touch-icon.png",
  "public/icons/icon-192.png",
  "public/icons/icon-512.png",
];

function failure(category) {
  // Native subprocess/filesystem errors can expose paths or source excerpts.
  return new Error(`T049 artifact fixtures: ${category}`);
}

function contained(root, path) {
  const rel = relative(root, path);
  return rel !== "" && rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}

async function filesUnder(root) {
  const files = [];
  async function visit(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isSymbolicLink()) throw failure("unexpected-symbolic-link");
      if (entry.isDirectory()) await visit(path);
      else if (entry.isFile()) files.push(path);
    }
  }
  await visit(root);
  return files.sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
}

async function runtimeInputs(workspaceRoot) {
  const inputs = [...fixedInputs];
  // Do not enter content/artwork or read authored edition JSON. Only the URL
  // resolver belongs to the runtime copy; all actual content is synthetic.
  async function visit(directory) {
    for (const entry of await readdir(join(workspaceRoot, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`;
      if (path === "src/content") continue;
      if (entry.isSymbolicLink()) throw failure("unexpected-runtime-symbolic-link");
      if (entry.isDirectory()) await visit(path);
      else if (/\.(?:tsx?|jsx?|css)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name))
        inputs.push(path);
    }
  }
  await visit("src");
  inputs.push("src/content/artwork.ts");
  return inputs.sort();
}

async function fingerprint(root, inputs) {
  const digest = createHash("sha256");
  for (const input of inputs) {
    const path = join(root, input);
    if (!(await lstat(path)).isFile()) throw failure("nonregular-build-input");
    digest
      .update(input)
      .update("\0")
      .update(await readFile(path))
      .update("\0");
  }
  return digest.digest("hex");
}

function discovery(key, title, type = "song") {
  return {
    title,
    creator: `Synthetic creator ${key}`,
    type,
    ...(type === "other" ? { typeLabel: "Synthetic selection" } : {}),
    listeningUrl: `https://example.com/t049/${key}`,
    trivia: [`Synthetic trivia ${key}, first item.`, `Synthetic trivia ${key}, second item.`],
    note: `Synthetic note ${key}. This is fixture content for production artifact verification.`,
    artwork: { file: `${key}.svg`, width: 128, height: 128 },
  };
}

function syntheticExpectations() {
  const dates = {
    edited: "2026-12-01",
    deleted: "2026-12-02",
    added: "2026-12-03",
    live: "2026-12-04",
    other: "2026-12-05",
    empty: "2026-12-06",
    futureEmpty: "2026-12-23",
    futureSupplied: "2026-12-24",
  };
  const baseline = {
    schemaVersion: 1,
    id: editionId,
    name: "Synthetic artifact calendar",
    year: 2026,
    doors: Array.from({ length: 24 }, (_, index) => ({
      date: `2026-12-${String(index + 1).padStart(2, "0")}`,
      discovery: null,
    })),
  };
  baseline.doors[0].discovery = discovery("first-baseline", "Artifact first baseline");
  baseline.doors[1].discovery = discovery("second-baseline", "Artifact second baseline", "album");
  baseline.doors[3].discovery = discovery("live", "Artifact live", "live-performance");
  baseline.doors[4].discovery = discovery("other", "Artifact other", "other");
  baseline.doors[23].discovery = discovery("future", "Artifact future", "album");
  const changed = structuredClone(baseline);
  changed.doors[0].discovery = discovery("first-changed", "Artifact first changed");
  changed.doors[1].discovery = null;
  changed.doors[2].discovery = discovery("third-added", "Artifact third added");
  return {
    editionId,
    year: 2026,
    dates,
    fragments: { unknown: "#day/2026-12-25", malformed: "#day/not-a-date" },
    editions: { baseline, changed, restored: structuredClone(baseline) },
  };
}

/** Opt-in stress content. Past dates permit owner review without runtime hooks. */
function touchReviewExpectations(listeningOrigin) {
  const expectations = syntheticExpectations();
  expectations.editionId = "t050-touch-review";
  expectations.year = 2025;
  for (const key of Object.keys(expectations.dates))
    expectations.dates[key] = expectations.dates[key].replace("2026", "2025");
  expectations.fragments.unknown = "#day/2025-12-25";
  const cases = [
    { key: "song", type: "song", date: expectations.dates.edited },
    { key: "album", type: "album", date: expectations.dates.deleted },
    { key: "live", type: "live-performance", date: expectations.dates.live },
    {
      key: "other",
      type: "other",
      typeLabel: "Synthetic extended selection",
      date: expectations.dates.other,
    },
  ].map((item) => ({
    ...item,
    markers: { left: `T050_LEFT_END_${item.key}`, right: `T050_RIGHT_END_${item.key}` },
    unbroken: {
      left: `T050LEFT${"SyntheticWrapProbe".repeat(24)}`,
      right: `T050RIGHT${"SyntheticWrapProbe".repeat(32)}`,
    },
  }));
  for (const edition of Object.values(expectations.editions)) {
    edition.id = expectations.editionId;
    edition.name = "Synthetic touch review calendar";
    edition.year = expectations.year;
    for (const door of edition.doors) {
      door.date = door.date.replace("2026", "2025");
      if (!door.discovery) continue;
      const item = cases.find((candidate) => candidate.type === door.discovery.type);
      door.discovery.title = `${door.discovery.title}. ${"Synthetic long title for touch reading and line wrapping. ".repeat(16)}${item.unbroken.left}`;
      door.discovery.creator = `${"Synthetic ensemble and imaginary collaborators for extended panel reading. ".repeat(18)}${item.markers.left}`;
      if (item.typeLabel) door.discovery.typeLabel = item.typeLabel;
      door.discovery.listeningUrl = `${listeningOrigin}/t050-listen/${item.key}`;
      door.discovery.trivia = Array.from(
        { length: 8 },
        (_, index) =>
          `Synthetic trivia section ${index + 1}. ${"This invented musical detail exercises long panel reading with ordinary touch scrolling. ".repeat(7)}`,
      );
      door.discovery.note = `${"Synthetic review note with imaginary listening observations and no personal content. ".repeat(16)}${item.unbroken.right} ${item.markers.right}`;
    }
  }
  expectations.touchReview = {
    profile: "t050",
    baselineVariant: "baseline",
    datePolicy: "past-edition-no-clock-override",
    cases,
  };
  return expectations;
}

function addExtendedCoverage(expectations) {
  const artworkCases = structuredClone(expectations.editions.baseline);
  delete artworkCases.doors[0].discovery.artwork;
  artworkCases.doors[1].discovery.artwork = {
    file: "t050-nonsquare.svg",
    width: 256,
    height: 128,
  };
  const separateEdition = structuredClone(expectations.editions.baseline);
  separateEdition.id = "t050-touch-review-separate";
  expectations.editions.artworkCases = artworkCases;
  expectations.editions.separateEdition = separateEdition;
  expectations.extendedCoverage = {
    artwork: {
      variant: "artworkCases",
      absentDate: expectations.dates.edited,
      nonsquareDate: expectations.dates.deleted,
      width: 256,
      height: 128,
    },
    separateEdition: { variant: "separateEdition", editionId: separateEdition.id },
  };
}

async function runBuild(command, cwd, outDir, scratch) {
  return new Promise((resolveBuild, reject) => {
    let outputBytes = 0;
    let timedOut = false;
    const child = spawn(command, ["build", "--outDir", outDir], {
      cwd,
      // A separate Linux/POSIX process group lets the timeout terminate vp and
      // its build workers together, rather than orphaning compiler processes.
      detached: process.platform !== "win32",
      // No inherited deployment credentials, provider configuration or .env.
      env: {
        PATH: `${dirname(process.execPath)}${sep === "/" ? ":" : ";"}${process.env.PATH ?? ""}`,
        HOME: join(scratch, "home"),
        TMPDIR: join(scratch, "tmp"),
        CI: "true",
        NO_COLOR: "1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    // Capture only byte counts. Neither raw build output nor native errors
    // leave the local process, including failure paths.
    child.stdout.on("data", (chunk) => (outputBytes += chunk.length));
    child.stderr.on("data", (chunk) => (outputBytes += chunk.length));
    const timeout = setTimeout(() => {
      timedOut = true;
      try {
        if (process.platform !== "win32" && child.pid) process.kill(-child.pid, "SIGKILL");
        else child.kill("SIGKILL");
      } catch {
        // The process group may already have exited at the deadline.
      }
    }, 180_000);
    child.on("error", () => {
      clearTimeout(timeout);
      reject(failure("build-launch-failed"));
    });
    child.on("close", (code) => {
      clearTimeout(timeout);
      if (timedOut) reject(failure("build-timeout"));
      else if (code !== 0) reject(failure("production-build-failed"));
      else resolveBuild({ outputBytes });
    });
  });
}

/**
 * Requires the caller to select the repository's pinned Node before invocation.
 * Creates its own unique child directory under tempRoot; never alters the repo.
 * Returned variant directories are complete, independent, immutable snapshots.
 * The t050 profile requires an explicit http://127.0.0.1:<port> listeningOrigin.
 * extendedCoverage adds artworkCases and separateEdition only for t050.
 * manifest.variants[name].artworkByDate maps discovery dates to emitted paths;
 * absent artwork has no entry. Use these paths for runner-owned network faults.
 * Call cleanup() after stopping the server to remove all owned build inputs,
 * artifacts, temporary HOME and scratch files. scratchRoot is local-only metadata.
 */
export async function buildArtifactFixtures({
  workspaceRoot,
  tempRoot,
  profile = "t049",
  listeningOrigin,
  extendedCoverage = false,
}) {
  let scratch;
  try {
    if (profile !== "t049" && profile !== "t050") throw failure("unknown-fixture-profile");
    if (typeof extendedCoverage !== "boolean" || (extendedCoverage && profile !== "t050"))
      throw failure("invalid-extended-coverage");
    if (
      profile === "t050"
        ? typeof listeningOrigin !== "string" ||
          !/^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/.test(listeningOrigin) ||
          Number(listeningOrigin.slice(listeningOrigin.lastIndexOf(":") + 1)) > 65535
        : listeningOrigin !== undefined
    )
      throw failure("invalid-listening-origin");
    workspaceRoot = await realpath(workspaceRoot);
    await mkdir(tempRoot, { recursive: true });
    tempRoot = await realpath(tempRoot);
    if (tempRoot === workspaceRoot || contained(workspaceRoot, tempRoot))
      throw failure("temporary-root-must-be-outside-workspace");
    const pin = (await readFile(join(workspaceRoot, ".nvmrc"), "utf8")).trim();
    if (pin !== "24.22.3" || process.version !== `v${pin}`) throw failure("node-pin-mismatch");
    scratch = await mkdtemp(join(tempRoot, `${profile}-artifacts-`));
    const sourceRoot = join(scratch, "source");
    await mkdir(join(scratch, "home"));
    await mkdir(join(scratch, "tmp"));
    const inputs = await runtimeInputs(workspaceRoot);
    const before = await fingerprint(workspaceRoot, inputs);
    for (const input of inputs) {
      const destination = join(sourceRoot, input);
      await mkdir(dirname(destination), { recursive: true });
      await copyFile(join(workspaceRoot, input), destination);
    }
    if ((await fingerprint(sourceRoot, inputs)) !== before) throw failure("input-copy-mismatch");
    // Copying config beside src preserves import.meta.url's @ alias. Building
    // with this cwd also preserves Tailwind's relative content globs.
    await symlink(join(workspaceRoot, "node_modules"), join(sourceRoot, "node_modules"), "dir");
    const expectations =
      profile === "t050" ? touchReviewExpectations(listeningOrigin) : syntheticExpectations();
    if (extendedCoverage) addExtendedCoverage(expectations);
    const artwork = new Map();
    for (const edition of Object.values(expectations.editions))
      for (const door of edition.doors)
        if (door.discovery?.artwork)
          artwork.set(door.discovery.artwork.file, door.discovery.artwork);
    await mkdir(join(sourceRoot, "src/content/artwork"), { recursive: true });
    for (const [index, [file, dimensions]] of [...artwork].entries()) {
      // A real SVG, kept external by the unchanged production no-inline import.
      const hue = (index * 47) % 360;
      await writeFile(
        join(sourceRoot, "src/content/artwork", file),
        `<svg xmlns="http://www.w3.org/2000/svg" width="${dimensions.width}" height="${dimensions.height}" viewBox="0 0 ${dimensions.width} ${dimensions.height}"><rect width="${dimensions.width}" height="${dimensions.height}" fill="hsl(${hue} 45% 40%)"/><circle cx="64" cy="64" r="44" fill="#ece5d7"/><circle cx="64" cy="64" r="12" fill="#26353c"/></svg>`,
      );
    }
    const variants = {};
    const summaries = {};
    for (const name of Object.keys(expectations.editions)) {
      await writeFile(
        join(sourceRoot, "src/content/edition.json"),
        `${JSON.stringify(expectations.editions[name], null, 2)}\n`,
      );
      const outDir = join(scratch, name);
      const build = await runBuild(
        join(workspaceRoot, "node_modules/.bin/vp"),
        sourceRoot,
        outDir,
        scratch,
      );
      const files = await filesUnder(outDir);
      const paths = files.map((file) => relative(outDir, file).split(sep).join("/"));
      const jsonFiles = paths.filter((file) => /^assets\/edition-[\w-]+\.json$/.test(file));
      const artworkFiles = paths.filter((file) =>
        [...artwork.keys()].some(
          (source) => file.startsWith(`assets/${source.slice(0, -4)}-`) && file.endsWith(".svg"),
        ),
      );
      const decorativeArtworkFiles = paths.filter(
        (file) => /^assets\/[\w-]+\.svg$/.test(file) && !artworkFiles.includes(file),
      );
      const html = await readFile(join(outDir, "index.html"), "utf8");
      const entryScripts = [...html.matchAll(/<script\b[^>]*\bsrc="\.\/([^"]+)"/g)].map(
        (match) => match[1],
      );
      const stylesheets = [...html.matchAll(/<link\b[^>]*\bhref="\.\/([^"]+\.css)"/g)].map(
        (match) => match[1],
      );
      if (
        !paths.includes("index.html") ||
        !paths.some((file) => /^assets\/.*\.js$/.test(file)) ||
        !paths.some((file) => /^assets\/.*\.css$/.test(file)) ||
        entryScripts.length === 0 ||
        stylesheets.length === 0 ||
        ![...entryScripts, ...stylesheets].every((file) => paths.includes(file)) ||
        jsonFiles.length !== 1 ||
        artworkFiles.length !== artwork.size
      )
        throw failure("incomplete-production-artifact");
      const emitted = JSON.parse(await readFile(join(outDir, jsonFiles[0]), "utf8"));
      if (JSON.stringify(emitted) !== JSON.stringify(expectations.editions[name]))
        throw failure("emitted-edition-mismatch");
      const artworkByDate = {};
      if (extendedCoverage) {
        for (const door of expectations.editions[name].doors) {
          const image = door.discovery?.artwork;
          if (!image) continue;
          const matches = artworkFiles.filter(
            (file) =>
              file.startsWith(`assets/${image.file.slice(0, -4)}-`) && file.endsWith(".svg"),
          );
          if (matches.length !== 1) throw failure("discovery-artwork-path-mismatch");
          artworkByDate[door.date] = matches[0];
        }
      }
      variants[name] = outDir;
      summaries[name] = {
        fileCount: files.length,
        editionJson: jsonFiles[0],
        entryScripts,
        stylesheets,
        artworkFiles,
        decorativeArtworkFiles,
        buildOutputBytes: build.outputBytes,
        ...(extendedCoverage ? { artworkByDate } : {}),
      };
    }
    if ((await fingerprint(workspaceRoot, await runtimeInputs(workspaceRoot))) !== before)
      throw failure("runtime-inputs-changed-during-build");
    if ((await fingerprint(sourceRoot, inputs)) !== before) throw failure("copied-runtime-changed");
    // Digests remain local. Only a comparison result is returned to reporters.
    return {
      variants,
      expectations,
      scratchRoot: scratch,
      async cleanup() {
        try {
          await rm(scratch, { recursive: true, force: true });
        } catch {
          throw failure("fixture-cleanup-failed");
        }
      },
      manifest: {
        synthetic: true,
        nodePin: pin,
        runtimeInputsUnchanged: true,
        copiedInputCount: inputs.length,
        variants: summaries,
      },
    };
  } catch (error) {
    if (scratch) {
      try {
        await rm(scratch, { recursive: true, force: true });
      } catch {
        throw failure("fixture-preparation-and-cleanup-failed");
      }
    }
    if (error instanceof Error && error.message.startsWith("T049 artifact fixtures:")) throw error;
    throw failure("fixture-preparation-failed");
  }
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

/**
 * Loopback-only static host (ephemeral port by default); no SPA fallback or source routes.
 * Publication switches complete snapshots while retaining previously published
 * hashed assets, matching the documented open-document replacement contract.
 */
export async function startArtifactServer({
  variants,
  port = 0,
  recordDiagnostics = true,
  syntheticListening = false,
}) {
  try {
    if (!Number.isSafeInteger(port) || port < 0 || port > 65535) throw failure("invalid-port");
    const snapshots = {};
    const names = [
      ...variantNames,
      ...extendedVariantNames.filter((name) => Object.hasOwn(variants, name)),
    ];
    for (const name of names) {
      if (typeof variants[name] !== "string") throw failure("missing-artifact-variant");
      const root = await realpath(variants[name]);
      const files = new Map();
      for (const file of await filesUnder(root)) {
        const path = relative(root, file).split(sep).join("/");
        files.set(path, await readFile(file));
      }
      if (!files.has("index.html")) throw failure("missing-artifact-html");
      snapshots[name] = files;
    }
    let active = "baseline";
    let activeMount = null;
    let remainingFaults = 0;
    const published = new Set([active]);
    const requestDiagnostics = [];
    const mounts = ["/", "/artifact-check/"];
    const server = createServer((request, response) => {
      const variant = active;
      let mount = "/";
      let kind = "other";
      let path = "(unmatched)";
      function finish(status, body = "", fault = false, headers = {}) {
        if (recordDiagnostics)
          requestDiagnostics.push({ mount, variant, kind, path, status, fault });
        response.writeHead(status, { "Cache-Control": "no-store", ...headers });
        response.end(request.method === "HEAD" ? undefined : body);
      }
      try {
        if (request.method !== "GET" && request.method !== "HEAD") return finish(405);
        const pathname = new URL(request.url, "http://127.0.0.1").pathname;
        if (syntheticListening && /^\/t050-listen\/(song|album|live|other)$/.test(pathname))
          return finish(
            200,
            "Synthetic listening destination. No audio or external request.",
            false,
            {
              "Content-Type": "text/plain; charset=utf-8",
            },
          );
        if (pathname === "/artifact-check") {
          mount = "/artifact-check/";
          if (activeMount && activeMount !== mount) return finish(404);
          kind = "redirect";
          path = "/artifact-check";
          return finish(308, "", false, { Location: "/artifact-check/" });
        }
        if (pathname.startsWith("/artifact-check/")) mount = "/artifact-check/";
        if (activeMount && activeMount !== mount) return finish(404);
        const key = decodeURIComponent(pathname.slice(mount.length)) || "index.html";
        if (key.split("/").some((part) => part === ".." || part === ".") || key.includes("\\"))
          return finish(404);
        let bytes = snapshots[variant].get(key);
        if (!bytes && key.startsWith("assets/")) {
          for (const name of published) {
            bytes = snapshots[name].get(key);
            if (bytes) break;
          }
        }
        if (!bytes) return finish(404);
        // Only known build artifact paths enter diagnostics; query strings and
        // arbitrary request URLs never do.
        path = key;
        const extension = extname(key);
        kind = /^assets\/edition-[\w-]+\.json$/.test(key)
          ? "json"
          : extension === ".svg" || extension === ".png"
            ? "artwork"
            : extension === ".html"
              ? "html"
              : extension === ".js"
                ? "script"
                : extension === ".css"
                  ? "style"
                  : "other";
        if (kind === "json" && remainingFaults > 0 && request.method === "GET") {
          remainingFaults -= 1;
          return finish(503, "Synthetic temporary edition failure", true, {
            "Content-Type": "text/plain; charset=utf-8",
          });
        }
        return finish(200, bytes, false, {
          "Content-Type": contentTypes[extension] ?? "application/octet-stream",
          "Content-Length": bytes.length,
        });
      } catch {
        return finish(400);
      }
    });
    await new Promise((ready, reject) => {
      server.once("error", () => reject(failure("loopback-server-start-failed")));
      server.listen(port, "127.0.0.1", ready);
    });
    const address = server.address();
    let stopped = false;
    return {
      origin: `http://127.0.0.1:${address.port}`,
      mounts,
      requestDiagnostics,
      get activeMount() {
        return activeMount;
      },
      setMount(mount) {
        if (!mounts.includes(mount)) throw failure("unknown-mount");
        activeMount = mount;
      },
      setVariant(name) {
        if (!names.includes(name)) throw failure("unknown-variant");
        active = name;
        published.add(name);
      },
      failNextJson(count = 1) {
        if (!Number.isSafeInteger(count) || count < 0) throw failure("invalid-fault-count");
        remainingFaults = count;
      },
      async stop() {
        if (stopped) return;
        stopped = true;
        await new Promise((done) => {
          server.close(done);
          server.closeAllConnections();
        });
      },
    };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("T049 artifact fixtures:")) throw error;
    throw failure("artifact-server-preparation-failed");
  }
}
