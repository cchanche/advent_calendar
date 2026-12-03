import { describe, expect, test } from "vite-plus/test";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createDeferredFetch, createJsonResponse } from "../fixtures/browser";
import { createEdition, createEmptyEdition } from "../fixtures/editions";

describe("static edition loading", () => {
  test("attaches artwork by date and ignores older authored filenames", async () => {
    const input = createEdition({ artworkDays: [1, 2, 3], emptyDays: [3] });
    const artworkForDate = (date: string) =>
      date.endsWith("-01") ? { file: "01_renamed.png" } : undefined;
    const loader = createEditionLoader({
      fetch: async () => createJsonResponse(input),
      artworkForDate,
    });
    const result = await loader.load();
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected synthetic edition");
    expect(result.edition.doors[0].discovery?.artwork).toEqual({ file: "01_renamed.png" });
    expect(result.edition.doors[1].discovery?.artwork).toBeUndefined();
    expect(result.edition.doors[2].discovery).toBeNull();
    expect(Object.isFrozen(result.edition.doors[0].discovery?.artwork)).toBe(true);
  });

  test("loads a supplied base-aware URL once, pins and deeply freezes a normalized snapshot", async () => {
    const network = createDeferredFetch();
    const url = "/synthetic/subdirectory/assets/edition-abc123.json";
    const loader = createEditionLoader({ url, fetch: network.fetch });
    expect(loader.getState()).toEqual({ status: "idle" });
    const first = loader.load();
    expect(loader.getState()).toEqual({ status: "loading" });
    const duplicate = loader.load();
    expect(duplicate).toBe(first);
    expect(network.requests).toHaveLength(1);
    expect(network.requests[0].input).toBe(url);
    expect(network.requests[0].init).toMatchObject({
      method: "GET",
      mode: "same-origin",
      credentials: "same-origin",
    });
    const input = createEdition({ artworkDays: [1] });
    input.name = "  Synthetic name  ";
    network.requests[0].response.resolve(createJsonResponse(input));
    const result = await first;
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected synthetic edition");
    expect(result.edition.name).toBe("Synthetic name");
    function expectFrozen(value: unknown) {
      if (value && typeof value === "object") {
        expect(Object.isFrozen(value)).toBe(true);
        for (const child of Object.values(value)) expectFrozen(child);
      }
    }
    expectFrozen(result);
    expect(loader.getState()).toBe(result);
    expect(await duplicate).toBe(result);
    expect(await loader.load()).toBe(result);
    expect(network.requests).toHaveLength(1); // No artwork request or later snapshot replacement.
  });

  test.each(["http", "json", "schema", "network", "synchronous"])(
    "%s failure exposes no content or technical details and can retry",
    async (failure) => {
      const network = createDeferredFetch();
      let throwsSynchronously = failure === "synchronous";
      const loader = createEditionLoader({
        url: "./assets/edition.json",
        fetch: (input, init) => {
          if (throwsSynchronously) throw new Error("synthetic-private-network-detail");
          return network.fetch(input, init);
        },
      });
      const pending = loader.load();
      if (failure === "http")
        network.requests[0].response.resolve(createJsonResponse(createEdition(), 404));
      if (failure === "json")
        network.requests[0].response.resolve(new Response("synthetic-private-invalid-json"));
      if (failure === "schema")
        network.requests[0].response.resolve(
          createJsonResponse({ name: "synthetic-private-content" }),
        );
      if (failure === "network")
        network.requests[0].response.reject(new Error("synthetic-private-network-detail"));
      expect(await pending).toEqual({ status: "unavailable" });
      expect(loader.getState()).toEqual({ status: "unavailable" });
      throwsSynchronously = false;
      const retry = loader.load();
      expect(loader.getState()).toEqual({ status: "loading" });
      network.requests[network.requests.length - 1].response.resolve(
        createJsonResponse(createEmptyEdition()),
      );
      const result = await retry;
      expect(result.status).toBe("ready");
      if (result.status === "ready")
        expect(result.edition.doors.every((door) => door.discovery === null)).toBe(true);
    },
  );

  test("separate document loaders acquire their own current deployment", async () => {
    const network = createDeferredFetch();
    const first = createEditionLoader({ fetch: network.fetch });
    const second = createEditionLoader({ fetch: network.fetch });
    const loads = [first.load(), second.load()];
    expect(network.requests).toHaveLength(2);
    network.requests[0].response.resolve(createJsonResponse(createEdition()));
    network.requests[1].response.resolve(createJsonResponse(createEmptyEdition()));
    const results = await Promise.all(loads);
    expect(results[0]).not.toEqual(results[1]);
  });
});
