// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import ProfileHeaderUpload from "../src/components/ProfileHeaderUpload";

vi.mock("../src/hooks/use-https", () => ({
  usePatch: () => ({
    execute: vi.fn(),
    loading: false,
    error: null,
    success: false,
  }),
}));

vi.mock("../src/hooks/use-toast", () => ({
  useToast: () => ({
    openToast: vi.fn(),
  }),
}));

describe("ProfileHeaderUpload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders gradient fallback and Add header button when src is null", () => {
    const { container } = render(
      <ProfileHeaderUpload src={null} autoUpload={false} />
    );

    expect(
      container.querySelector(".genre-profile-header-fallback")
    ).not.toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Add header" })
    ).not.toBeNull();
    expect(
      screen.queryByRole("button", { name: "Remove header" })
    ).toBeNull();
  });

  it("renders banner image and clears on remove when autoUpload is false", () => {
    const onSelectImage = vi.fn();
    const { container } = render(
      <ProfileHeaderUpload
        src="data:image/jpeg;base64,abc"
        autoUpload={false}
        onSelectImage={onSelectImage}
      />
    );

    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("src")).toBe("data:image/jpeg;base64,abc");
    expect(
      screen.getByRole("button", { name: "Change header image" })
    ).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Remove header" }));
    expect(onSelectImage).toHaveBeenCalledWith(null);
    expect(container.querySelector("img")).toBeNull();
  });
});
