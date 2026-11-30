/** Persistent synthetic production review. Run with pinned Node; Ctrl-C cleans up.
 * node tools/record-scene-preview/serve-touch-review.mjs --port 4175
 * No host option: this server binds exclusively to IPv4 loopback.
 */
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { buildArtifactFixtures, startArtifactServer } from "./artifact-fixtures.mjs";

const workspaceRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const tempRoot = "/tmp/opencode";
const run = promisify(execFile);
let fixtures;
let server;
let stopping = false;
let interrupted = false;
let preparing = true;

function emit(metadata) {
  // Only fixed categories, validated revision and runtime version metadata.
  process.stdout.write(`${JSON.stringify(metadata)}\n`);
}

async function shutdown() {
  if (stopping) return;
  stopping = true;
  try {
    await server?.stop();
    await fixtures?.cleanup();
  } catch {
    process.exitCode = 1;
    emit({ status: "cleanup-failed" });
  }
}

// During preparation defer cleanup until builders settle, avoiding orphaned
// children or deleting a live build directory. The fixture build has a timeout.
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.on(signal, () => {
    interrupted = true;
    if (!preparing) void shutdown();
  });

async function revisionMetadata() {
  try {
    const options = { cwd: workspaceRoot, encoding: "utf8", timeout: 10_000 };
    const { stdout: revision } = await run("git", ["rev-parse", "HEAD"], options);
    // Names/content stay local; only the dirty boolean reaches output.
    const { stdout: status } = await run("git", ["status", "--porcelain"], options);
    return {
      revision: /^[a-f0-9]{40,64}$/.test(revision.trim()) ? revision.trim() : "unavailable",
      worktreeDirty: status.length > 0,
    };
  } catch {
    return { revision: "unavailable", worktreeDirty: null };
  }
}

try {
  const args = process.argv.slice(2);
  if (args.length !== 0 && (args.length !== 2 || args[0] !== "--port" || !/^\d+$/.test(args[1])))
    throw new Error("invalid-options");
  const port = args.length ? Number(args[1]) : 4175;
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) throw new Error("invalid-port");
  const pin = (await readFile(resolve(workspaceRoot, ".nvmrc"), "utf8")).trim();
  if (process.version !== `v${pin}`) throw new Error("node-pin-mismatch");
  const revision = await revisionMetadata();
  if (!interrupted)
    fixtures = await buildArtifactFixtures({
      workspaceRoot,
      tempRoot,
      profile: "t050",
      listeningOrigin: `http://127.0.0.1:${port}`,
    });
  if (!interrupted)
    server = await startArtifactServer({
      variants: fixtures.variants,
      port,
      recordDiagnostics: false,
      syntheticListening: true,
    });
  preparing = false;
  if (interrupted) await shutdown();
  else
    emit({
      status: "ready",
      url: `${server.origin}/`,
      profile: "t050",
      synthetic: true,
      editionYear: fixtures.expectations.year,
      node: process.version,
      platform: process.platform,
      architecture: process.arch,
      ...revision,
      runtimeInputsUnchanged: fixtures.manifest.runtimeInputsUnchanged,
    });
} catch {
  preparing = false;
  process.exitCode = 1;
  emit({ status: "review-preparation-failed" });
  await shutdown();
}
