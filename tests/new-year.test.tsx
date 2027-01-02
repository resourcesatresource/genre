// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { getNewYearState } from "../src/helpers/utils/new-year";
import {
  NewYearAmbient,
  NewYearPill,
  isInteractiveTarget,
} from "../src/components/NewYearAccent";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("getNewYearState", () => {
  test("stays inactive before Dec 28 and after Jan 31", () => {
    expect(getNewYearState(new Date(2026, 11, 27), "")).toEqual({
      active: false,
      year: 2026,
    });
    expect(getNewYearState(new Date(2027, 1, 1), "")).toEqual({
      active: false,
      year: 2027,
    });
  });

  test("activates from Dec 28 through all of January with the upcoming/current year", () => {
    expect(getNewYearState(new Date(2026, 11, 28), "")).toEqual({
      active: true,
      year: 2027,
    });
    expect(getNewYearState(new Date(2027, 0, 1), "")).toEqual({
      active: true,
      year: 2027,
    });
    expect(getNewYearState(new Date(2027, 0, 31), "")).toEqual({
      active: true,
      year: 2027,
    });
  });

  test("supports ?newyear=1 preview override outside the window", () => {
    expect(getNewYearState(new Date(2027, 5, 15), "?newyear=1")).toEqual({
      active: true,
      year: 2027,
    });
  });
});

describe("NewYearAccent components", () => {
  test("NewYearPill renders plain year badge and triggers full-screen celebration on click", () => {
    vi.useFakeTimers();
    const listener = vi.fn();
    window.addEventListener("genre:newyear-burst", listener);

    render(<NewYearPill year={2027} />);
    const button = screen.getByRole("button", {
      name: /happy new year 2027/i,
    });
    expect(button.textContent).toBe("2027");
    expect(screen.queryByRole("status")).toBeNull();

    fireEvent.click(button);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Now Showing")).not.toBeNull();
    expect(screen.getByText("Happy New Year")).not.toBeNull();
    expect(document.body.querySelector(".ny-confetti-canvas")).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(4300);
    });
    expect(screen.queryByText("Now Showing")).toBeNull();

    window.removeEventListener("genre:newyear-burst", listener);
  });

  test("NewYearAmbient mounts cleanly when canvas 2D context is unavailable", () => {
    const { container, unmount } = render(<NewYearAmbient />);
    expect(container.querySelector("canvas")).not.toBeNull();
    unmount();
  });

  test("isInteractiveTarget ignores controls while allowing empty/snow taps", () => {
    const { container } = render(
      <nav>
        <span>space</span>
        <button type="button">Action</button>
      </nav>
    );
    expect(isInteractiveTarget(container.querySelector("button"))).toBe(true);
    expect(isInteractiveTarget(container.querySelector("span"))).toBe(false);
    expect(isInteractiveTarget(container.querySelector("nav"))).toBe(false);
  });
});
