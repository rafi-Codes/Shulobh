import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "@/components/shared/Logo";
import "@/app/globals.css";

describe("Logo", () => {
  it("shows the cart mark beside the requested wordmark", () => {
    const { unmount } = render(<Logo />);
    expect(screen.getByText("সুলভ")).toBeInTheDocument();
    unmount();
  });

  it("scales the wordmark with the cart mark", () => {
    const { unmount } = render(<Logo size={52} />);
    expect(Number.parseFloat(getComputedStyle(screen.getByText("সুলভ")).fontSize)).toBeGreaterThan(19);
    unmount();
  });

  it("renders both theme variants and displays the light logo in light mode", () => {
    document.documentElement.classList.remove("dark");
    document.documentElement.dataset.theme = "light";
    render(<Logo />);
    const logos = screen.getAllByAltText("Shulobh cart mark");
    expect(logos).toHaveLength(2);
    expect(logos[0]).toHaveClass("logo-light");
    expect(logos[1]).toHaveClass("logo-dark");
    expect(getComputedStyle(logos[0]).display).not.toBe("none");
    expect(getComputedStyle(logos[1]).display).toBe("none");
  });

  it("displays the dark logo when the dark theme class is active", () => {
    document.documentElement.classList.add("dark");
    document.documentElement.dataset.theme = "dark";
    render(<Logo />);
    const logos = screen.getAllByAltText("Shulobh cart mark");
    expect(getComputedStyle(logos[0]).display).toBe("none");
    expect(getComputedStyle(logos[1]).display).not.toBe("none");
    document.documentElement.classList.remove("dark");
    document.documentElement.dataset.theme = "light";
  });
});
