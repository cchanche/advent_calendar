import { describe, expect, test } from "vite-plus/test";
import { validateEdition } from "../../src/domain/edition";
import {
  createDiscovery,
  createEdition,
  createEmptyEdition,
  createLongDiscovery,
  createMalformedEditions,
  createPartlyEmptyEdition,
} from "../fixtures/editions";

function withDiscovery(discovery: unknown) {
  const edition = createEdition();
  return { ...edition, doors: [{ date: "2026-12-01", discovery }, ...edition.doors.slice(1)] };
}

function issuesFor(value: unknown) {
  const result = validateEdition(value);
  expect(result.ok).toBe(false);
  expect(result).not.toHaveProperty("edition");
  if (result.ok) throw new Error("Expected invalid synthetic edition");
  expect(result.issues.length).toBeGreaterThan(0);
  return result.issues;
}

describe("edition authoring boundary", () => {
  test.each([
    { youtube: "https://www.youtube.com/watch?v=synthetic01" },
    { youtube: "https://youtu.be/synthetic01?t=12" },
    { spotify: "https://open.spotify.com/album/synthetic01" },
    {
      youtube: "https://www.youtube.com/playlist?list=synthetic01",
      spotify: "https://open.spotify.com/track/synthetic01?si=synthetic",
    },
  ])("accepts platform sources without a legacy URL (%j)", (sources) => {
    const discovery = createDiscovery();
    const result = validateEdition(withDiscovery({ ...discovery, sources }));
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Expected valid sources");
    expect(result.edition.doors[0].discovery).toEqual({ ...discovery, sources });
  });

  test.each([
    undefined,
    null,
    [],
    {},
    { youtube: "" },
    { spotify: null },
    { youtube: "https://example.com/watch?v=synthetic" },
    { spotify: "https://open.spotify.com.example.com/track/synthetic" },
    { youtube: "http://youtube.com/watch?v=synthetic" },
    { spotify: "spotify:track:synthetic" },
    { spotify: "https://synthetic@open.spotify.com/track/synthetic" },
    { youtube: "https://www.youtube.com:8443/watch?v=synthetic" },
    { youtube: "https://www.youtube.com/watch?v=synthetic", other: "https://example.com" },
    { youtube: "https://www.youtube.com/watch?v=synthetic", spotify: "invalid" },
  ])("rejects missing, empty or invalid sources (%j)", (sources) => {
    const discovery = createDiscovery();
    issuesFor(withDiscovery({ ...discovery, sources }));
  });

  test("requires sources and rejects legacy URLs with or without platform links", () => {
    const { sources, ...discovery } = createDiscovery();
    issuesFor(withDiscovery(discovery));
    for (const fields of [{}, { sources }]) {
      expect(
        issuesFor(
          withDiscovery({ ...discovery, ...fields, listeningUrl: "https://youtu.be/synthetic01" }),
        ),
      ).toContainEqual(
        expect.objectContaining({ code: "unknown-field", path: "doors[0].discovery" }),
      );
    }
  });

  test.each([createEdition, createPartlyEmptyEdition, createEmptyEdition])(
    "accepts a complete schedule independently of content presence",
    (factory) => {
      const input = factory();
      const result = validateEdition(input);
      expect(result).toEqual({ ok: true, edition: input });
    },
  );

  test("normalizes strings without mutating input or losing plain text and paragraph order", () => {
    const discovery = createLongDiscovery();
    const input = withDiscovery({
      ...discovery,
      title: `  ${discovery.title}  `,
      creator: "  Synthetic creator  ",
      type: " other ",
      typeLabel: " Synthetic session ",
      sources: { youtube: " https://www.youtube.com/watch?v=synthetic01 " },
      trivia: [" first ", " second\nline "],
      note: ` \n${discovery.note}\n `,
      artwork: { file: " nested/example.svg ", width: 600, height: 400 },
    });
    input.id = " synthetic-music-2026 ";
    input.name = " Synthetic Music Calendar ";
    input.doors.reverse();
    const before = JSON.stringify(input);
    const result = validateEdition(input);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Expected normalized edition");
    expect(result.edition.id).toBe("synthetic-music-2026");
    expect(result.edition.name).toBe("Synthetic Music Calendar");
    expect(result.edition.doors.map((door) => door.date)).toEqual(
      createEdition().doors.map((door) => door.date),
    );
    expect(result.edition.doors[0].discovery).toEqual({
      ...discovery,
      creator: "Synthetic creator",
      type: "other",
      typeLabel: "Synthetic session",
      sources: { youtube: "https://www.youtube.com/watch?v=synthetic01" },
      trivia: ["first", "second\nline"],
      artwork: { file: "nested/example.svg", width: 600, height: 400 },
    });
    expect(JSON.stringify(input)).toBe(before);
  });

  test.each(createMalformedEditions())("rejects $name", ({ value }) => {
    issuesFor(value);
  });

  test.each([null, [], true, 1, "edition"])("rejects non-object root %j", (value) => {
    expect(issuesFor(value)).toEqual([
      expect.objectContaining({ code: "invalid-field", path: "$" }),
    ]);
  });

  test.each([
    ["schemaVersion", undefined],
    ["schemaVersion", "1"],
    ["schemaVersion", 1.5],
    ["id", undefined],
    ["id", 42],
    ["id", ""],
    ["id", "a--b"],
    ["id", "-a"],
    ["id", "a-"],
    ["id", "café"],
    ["name", undefined],
    ["name", []],
    ["year", undefined],
    ["year", "2026"],
    ["year", 10000],
    ["year", 2026.5],
    ["year", NaN],
    ["year", Infinity],
    ["doors", undefined],
    ["doors", {}],
  ])("rejects malformed root field %s (%j)", (field, value) => {
    expect(issuesFor({ ...createEdition(), [String(field)]: value })).toContainEqual(
      expect.objectContaining({ path: field }),
    );
  });

  test.each([1000, 9999])("accepts year boundary %i", (year) => {
    expect(validateEdition(createEdition({ year })).ok).toBe(true);
  });

  test("reports missing, duplicate and out-of-schedule dates together", () => {
    const input = createEdition();
    input.doors[0].date = "2026-12-02";
    input.doors[2].date = "2027-12-03";
    const issues = issuesFor(input);
    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "missing-door", date: "2026-12-01", path: "doors" }),
        expect.objectContaining({ code: "missing-door", date: "2026-12-03" }),
        expect.objectContaining({
          code: "duplicate-date",
          date: "2026-12-02",
          path: "doors[1].date",
        }),
        expect.objectContaining({
          code: "out-of-schedule",
          date: "2027-12-03",
          path: "doors[2].date",
        }),
      ]),
    );
  });

  test("requires December 25", () => {
    const input = createEdition();
    input.doors.pop();
    expect(issuesFor(input)).toContainEqual(
      expect.objectContaining({ code: "missing-door", date: "2026-12-25" }),
    );
  });

  test.each([undefined, 1, "2026-12-1", " 2026-12-01 ", "2026-02-30", "synthetic-private-date"])(
    "rejects malformed dates using their index (%j)",
    (date) => {
      const input = createEdition();
      const issues = issuesFor({
        ...input,
        doors: [{ ...input.doors[0], date }, ...input.doors.slice(1)],
      });
      const issue = issues.find((item) => item.path === "doors[0].date");
      expect(issue).toMatchObject({ code: "invalid-field" });
      expect(issue).not.toHaveProperty("date");
    },
  );

  test.each(["2026-11-30", "2026-12-26", "2028-02-29"])(
    "rejects canonical out-of-schedule %s",
    (date) => {
      const input = createEdition();
      input.doors[0].date = date;
      expect(issuesFor(input)).toContainEqual(
        expect.objectContaining({ code: "out-of-schedule", date }),
      );
    },
  );

  test("rejects surplus doors and malformed door/discovery shapes", () => {
    const input = createEdition();
    expect(issuesFor({ ...input, doors: [...input.doors, input.doors[0]] })).toContainEqual(
      expect.objectContaining({ path: "doors" }),
    );
    for (const door of [null, [], "door", { date: "2026-12-01" }]) {
      issuesFor({ ...input, doors: [door, ...input.doors.slice(1)] });
    }
    for (const discovery of [undefined, [], false, "discovery"])
      issuesFor(withDiscovery(discovery));
  });

  test.each([
    ["title", undefined],
    ["title", 1],
    ["title", "\n"],
    ["creator", undefined],
    ["creator", " "],
    ["type", undefined],
    ["type", 4],
    ["sources", undefined],
    ["sources", {}],
    ["trivia", null],
    ["trivia", "text"],
    ["trivia", ["valid", 4]],
    ["note", null],
    ["note", []],
    ["artwork", null],
    ["artwork", []],
  ])("rejects malformed discovery field %s (%j)", (field, value) => {
    expect(
      issuesFor(withDiscovery({ ...createDiscovery(), [String(field)]: value })),
    ).toContainEqual(
      expect.objectContaining({
        path: `doors[0].discovery.${String(field)}${Array.isArray(value) && value.length ? "[1]" : ""}`,
        date: "2026-12-01",
      }),
    );
  });

  test.each([undefined, "", " ", 1, null])("other requires a nonblank label (%j)", (typeLabel) => {
    issuesFor(withDiscovery({ ...createDiscovery(1, "other"), typeLabel }));
  });

  test.each(["song", "album", "live-performance"])("%s must omit typeLabel", (type) => {
    for (const typeLabel of ["label", "", null, undefined]) {
      issuesFor(withDiscovery({ ...createDiscovery(), type, typeLabel }));
    }
  });

  test.each([
    "//example.com/song",
    "https:example.com",
    "https:///example.com",
    "https://",
    "mailto:example@example.com",
    "javascript:alert(1)",
    "data:text/plain,example",
    "https://synthetic@example.com/song",
    "https://:synthetic@example.com/song",
    "https://example.com/\nselection",
    "https:\\example.com\\selection",
  ])("rejects incomplete, non-web or credentialed URLs (%s)", (youtube) => {
    expect(issuesFor(withDiscovery({ ...createDiscovery(), sources: { youtube } }))).toContainEqual(
      expect.objectContaining({
        code: "invalid-listening-url",
        path: "doors[0].discovery.sources.youtube",
      }),
    );
  });

  test.each([
    "https://youtu.be/synthetic01",
    "https://www.youtube.com/watch?v=synthetic01&t=90#listen",
  ])("accepts complete platform URLs (%s)", (youtube) => {
    expect(validateEdition(withDiscovery({ ...createDiscovery(), sources: { youtube } })).ok).toBe(
      true,
    );
  });

  test("allows note, trivia, or both but rejects every present blank field", () => {
    const { trivia, note, ...base } = createDiscovery();
    for (const fields of [{ trivia }, { note }, { trivia, note }]) {
      expect(validateEdition(withDiscovery({ ...base, ...fields })).ok).toBe(true);
    }
    expect(issuesFor(withDiscovery(base))).toContainEqual(
      expect.objectContaining({ code: "missing-accompanying-text" }),
    );
    for (const fields of [
      { trivia: [], note },
      { trivia: [" "], note },
      { trivia, note: " " },
      { trivia: undefined, note },
    ]) {
      issuesFor(withDiscovery({ ...base, ...fields }));
    }
  });

  test.each([
    "",
    "../example.svg",
    "nested/../example.svg",
    "/example.svg",
    "//example.com/image.png",
    "C:\\image.png",
    "nested\\image.png",
    "./example.svg",
    "nested//example.svg",
    "https://example.com/image.png",
    "%2e%2e/example.png",
    "image.png?raw",
    "image.svg#id",
    "image.txt",
    "image",
    "image\u0000.png",
  ])("rejects nonlocal or non-image artwork paths (%j)", (file) => {
    expect(
      issuesFor(withDiscovery({ ...createDiscovery(), artwork: { file, width: 1, height: 1 } })),
    ).toContainEqual(expect.objectContaining({ path: "doors[0].discovery.artwork.file" }));
  });

  test.each(["png", "jpg", "jpeg", "gif", "webp", "avif", "svg"])(
    "accepts local %s artwork",
    (extension) => {
      expect(
        validateEdition(
          withDiscovery({
            ...createDiscovery(),
            artwork: { file: `nested/example.${extension}`, width: 1, height: 600 },
          }),
        ).ok,
      ).toBe(true);
    },
  );

  test.each(["file", "width", "height"])("requires artwork %s", (field) => {
    const artwork: Record<string, unknown> = { file: "example.svg", width: 600, height: 600 };
    delete artwork[field];
    issuesFor(withDiscovery({ ...createDiscovery(), artwork }));
  });

  test.each([0, -1, 1.5, "600", null, NaN, Infinity])(
    "rejects invalid artwork dimensions (%j)",
    (value) => {
      const issues = issuesFor(
        withDiscovery({
          ...createDiscovery(),
          artwork: { file: "example.svg", width: value, height: value },
        }),
      );
      for (const field of ["width", "height"]) {
        expect(issues).toContainEqual(
          expect.objectContaining({ path: `doors[0].discovery.artwork.${field}` }),
        );
      }
    },
  );

  test("aggregates unknown fields at every level without echoing keys, prose, paths or URLs", () => {
    const marker = "synthetic-private-marker";
    const input = createEdition();
    const value = {
      ...input,
      [marker]: marker,
      doors: [
        {
          date: "2026-12-01",
          [marker]: marker,
          discovery: {
            ...createDiscovery(),
            [marker]: marker,
            sources: { youtube: marker },
            artwork: { file: marker, width: 0, height: 0, [marker]: marker },
          },
        },
        { date: marker, discovery: { title: marker } },
        ...input.doors.slice(2),
      ],
    };
    const issues = issuesFor(value);
    expect(
      issues.filter((issue) => issue.code === "unknown-field").map((issue) => issue.path),
    ).toEqual(["$", "doors[0]", "doors[0].discovery", "doors[0].discovery.artwork"]);
    expect(JSON.stringify(issues)).not.toContain(marker);
    expect(issues.length).toBeGreaterThan(8);
    for (const issue of issues) {
      expect(Object.keys(issue).sort()).toEqual(
        issue.date ? ["code", "date", "message", "path"] : ["code", "message", "path"],
      );
      expect(issue.message.length).toBeGreaterThan(0);
    }
  });
});
