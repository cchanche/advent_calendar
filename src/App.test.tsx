import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { createJsonResponse } from "../tests/fixtures/browser";
import { createEdition } from "../tests/fixtures/editions";
import App from "./App";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("loads the integrated 24-door calendar without automatically revealing", async () => {
  window.history.replaceState(null, "", "/#calendar");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const fetch = vi.fn(async () => createJsonResponse(createEdition()));
  vi.stubGlobal("fetch", fetch);
  render(<App />);
  expect(screen.getByText("Loading your calendar…")).toBeTruthy();
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  expect(screen.getAllByRole("link")).toHaveLength(24);
  expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
  expect(fetch).toHaveBeenCalledOnce();
});
