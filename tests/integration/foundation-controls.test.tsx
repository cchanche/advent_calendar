import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { TouchAction } from "../../src/components/TouchAction";
import { StatusMessage } from "../../src/components/StatusMessage";

afterEach(cleanup);

test("pending touch actions communicate waiting, suppress activation, and recover", () => {
  const activate = vi.fn();
  const { rerender } = render(
    <TouchAction label="Try again" onClick={activate} pending pendingLabel="Loading calendar…" />,
  );
  const pending = screen.getByRole("button", { name: "Loading calendar…" });
  expect(pending.getAttribute("aria-busy")).toBe("true");
  fireEvent.click(pending);
  expect(activate).not.toHaveBeenCalled();
  rerender(<TouchAction label="Try again" onClick={activate} />);
  const ready = screen.getByRole("button", { name: "Try again" });
  expect(ready.getAttribute("type")).toBe("button");
  fireEvent.click(ready);
  expect(activate).toHaveBeenCalledOnce();
  rerender(<TouchAction label="Try again" onClick={activate} disabled />);
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(activate).toHaveBeenCalledOnce();
});

test("listening remains a labelled native link in an isolated browsing context", () => {
  render(<TouchAction label="Listen" href="https://example.com/listen" target="_blank" />);
  const link = screen.getByRole("link", { name: "Listen" });
  expect(link.getAttribute("href")).toBe("https://example.com/listen");
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toBe("noopener noreferrer");
});

test("status text remains plain text and offers its supplied recovery action", () => {
  const retry = vi.fn();
  const message = "Synthetic <strong>plain text</strong>.\n\nAnother complete paragraph.";
  render(
    <StatusMessage
      message={message}
      state="unavailable"
      actions={<TouchAction label="Try again" onClick={retry} />}
    />,
  );
  const status = screen.getByRole("status");
  expect(status.textContent).toBe(message);
  expect(status.querySelector("strong")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalledOnce();
});
