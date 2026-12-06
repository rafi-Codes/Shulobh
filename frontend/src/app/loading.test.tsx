import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Loading from "./loading";

describe("route loading skeleton", () => {
  it("announces loading and renders image, avatar, and text placeholders in cards", () => {
    const { container } = render(<Loading />);

    expect(screen.getByRole("main")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Loading page content");
    expect(container.querySelectorAll(".skeleton-card")).toHaveLength(3);
    expect(container.querySelectorAll(".skeleton-avatar")).toHaveLength(3);
    expect(container.querySelectorAll(".skeleton-image")).toHaveLength(3);
    expect(container.querySelectorAll(".skeleton-text-lines .skeleton-line")).toHaveLength(9);
  });
});
