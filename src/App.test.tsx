import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { createJsonResponse } from "../tests/fixtures/browser";
import { createEdition } from "../tests/fixtures/editions";
import App from "./App";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("loads the integrated 24-door calendar without automatically revealing", async () => {
  window.history.replaceState(null, "", "/#calendar");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 10, 12));
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(Storage.prototype, "getItem").mockReturnValue(null);
  const saveProgress = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {});
  const fetch = vi.fn(async () => createJsonResponse(createEdition()));
  vi.stubGlobal("fetch", fetch);
  render(<App />);
  expect(screen.getByText("Loading your calendar…")).toBeTruthy();
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  const collection = screen.getByRole("list", { name: "December doors" });
  const slots = within(collection).getAllByRole("listitem");
  expect(slots).toHaveLength(24);
  expect(within(collection).getAllByRole("button")).toHaveLength(24);
  for (const [index, slot] of slots.entries()) {
    const day = index + 1;
    const available = day <= 10;
    expect(slot.getAttribute("data-record-slot")).toBe(`2026-12-${String(day).padStart(2, "0")}`);
    expect(slot.getAttribute("data-available")).toBe(String(available));
    expect(slot.getAttribute("data-opened")).toBe("false");
    expect(slot.getAttribute("data-gap")).toBe("false");
    const button = within(slot).getByRole("button", {
      name: `${available ? "Pick up record" : "Locked"} — December ${day}, 2026`,
    });
    expect(button.getAttribute("aria-disabled")).toBe(String(!available));
  }
  expect(document.body.textContent).not.toMatch(
    /Synthetic Selection|Synthetic Creator|Synthetic trivia|Synthetic note/,
  );
  expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Open sleeve" })).toBeNull();
  expect(saveProgress).not.toHaveBeenCalled();
  expect(fetch).toHaveBeenCalledOnce();
});
