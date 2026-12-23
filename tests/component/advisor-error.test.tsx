import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AdvisorError from "../../app/advisor/error";

// The kind of detail a failed server render can carry. None of it is safe to show a customer.
function internalError() {
  return Object.assign(new Error("Upstash request failed: 401 Unauthorized at lib/rate-limit.ts:62"), {
    digest: "2718281828",
  });
}

describe("Advisor error page", () => {
  it("explains the failure in a safe message that is announced to assistive technology", () => {
    render(<AdvisorError error={internalError()} retry={() => {}} />);

    expect(screen.getByRole("heading", { level: 1, name: "The advisor couldn't load" })).toBeVisible();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please try loading it again. Recovering this page may restart your in-memory conversation.",
    );
  });

  it("never exposes the internal error message or digest, in text or in attributes", () => {
    const error = internalError();
    const { container } = render(<AdvisorError error={error} retry={() => {}} />);

    expect(container).not.toHaveTextContent(error.message);
    expect(container).not.toHaveTextContent(error.digest);
    expect(container.innerHTML).not.toContain(error.message);
    expect(container.innerHTML).not.toContain(error.digest);
  });

  it("asks Next.js to retry the page exactly once when the customer tries again", () => {
    const retry = vi.fn();
    render(<AdvisorError error={internalError()} retry={retry} />);

    fireEvent.click(screen.getByRole("button", { name: "Try loading the advisor again" }));

    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("offers a way back to the homepage", () => {
    render(<AdvisorError error={internalError()} retry={() => {}} />);

    expect(screen.getByRole("link", { name: "Back to homepage" })).toHaveAttribute("href", "/");
  });
});
