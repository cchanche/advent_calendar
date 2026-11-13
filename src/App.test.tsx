import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import App from "./App";

afterEach(cleanup);

test("shows the starter page and opens Home Screen instructions", () => {
  render(<App />);

  expect(screen.getByRole("heading", { name: "Advent calendar" })).toBeTruthy();
  const instructions = screen.getByText("Add to your iPhone Home Screen");
  const details = instructions.closest("details");
  expect(details?.open).toBe(false);
  fireEvent.click(instructions);
  expect(details?.open).toBe(true);
  expect(screen.getByText(/Open this page in Safari/)).toBeTruthy();
});
