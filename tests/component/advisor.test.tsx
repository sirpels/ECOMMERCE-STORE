import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdvisorChat from "../../app/advisor/advisor-chat";
import CatalogueMatchResult, { type CatalogueMatchPart } from "../../app/advisor/catalogue-match-result";
import FabricGuidanceResult, { type FabricGuidancePart } from "../../app/advisor/fabric-guidance-result";
import { FABRIC_GUIDANCE_DISCLAIMER } from "../../lib/ai/fabric-guidance";
import {
  CATALOGUE_RECOMMENDATION_DISCLAIMER,
  type CatalogueLookupOutput,
} from "../../lib/ai/catalogue-recommendations";
import { getProduct } from "../../lib/catalogue/data";
import type { AdvisorMessage } from "../../lib/ai/messages";

type FinishEvent = {
  message: AdvisorMessage;
  messages: AdvisorMessage[];
  isAbort: boolean;
  isError: boolean;
  finishReason?: string;
};

// The actual Advisor component renders; only useChat's provider transport is mocked.
const chat = vi.hoisted(() => ({
  messages: [] as AdvisorMessage[],
  status: "ready" as "ready" | "submitted" | "streaming",
  sendMessage: vi.fn(async () => {}),
  regenerate: vi.fn(async () => {}),
  stop: vi.fn(async () => {}),
  clearError: vi.fn(),
  onFinish: null as ((event: FinishEvent) => void) | null,
  onError: null as ((error: Error) => void) | null,
}));

vi.mock("@ai-sdk/react", () => ({
  useChat: (options: { onFinish: (event: FinishEvent) => void; onError: (error: Error) => void }) => {
    chat.onFinish = options.onFinish;
    chat.onError = options.onError;
    return chat;
  },
}));

const input = { occasion: "wedding", climate: "hot", priority: "breathability" } as const;
const output = {
  kind: "general-fabric-guidance" as const,
  input,
  suggestions: [{
    name: "Light- to medium-weight cotton wovens",
    rationale: "Cotton wovens can offer breathable occasion wear.",
    consideration: "Check weight, density, and finish.",
  }],
  source: "developer-curated-reference" as const,
  inventoryVerified: false as const,
  disclaimer: FABRIC_GUIDANCE_DISCLAIMER,
};
const toolBase = { type: "tool-findFabricGuidance", toolCallId: "test-call" } as const;
const toolPart = (part: Record<string, unknown>) => ({ ...toolBase, ...part }) as FabricGuidancePart;
const catalogueProduct = getProduct("mrw-01");
if (!catalogueProduct) throw new Error("Expected the Classic Senator Set test fixture.");
const catalogueOutput: CatalogueLookupOutput = {
  kind: "catalogue-search-results",
  query: "Classic Senator Set",
  status: "matches",
  matches: [{
    id: catalogueProduct.id,
    name: catalogueProduct.name,
    category: catalogueProduct.category,
    description: catalogueProduct.description,
    colours: [...catalogueProduct.colours],
    material: "Model-generated material must not be used.",
  }],
  source: "catalogue-data",
  disclaimer: CATALOGUE_RECOMMENDATION_DISCLAIMER,
};
const catalogueToolBase = { type: "tool-findCatalogueProducts", toolCallId: "catalogue-test-call" } as const;
const catalogueToolPart = (part: Record<string, unknown>) => ({ ...catalogueToolBase, ...part }) as CatalogueMatchPart;
const message = (id: string, role: "user" | "assistant", text: string): AdvisorMessage => ({
  id, role, parts: [{ type: "text", text }],
});

beforeEach(() => {
  chat.messages = [];
  chat.status = "ready";
  chat.sendMessage.mockReset().mockResolvedValue(undefined);
  chat.regenerate.mockReset().mockResolvedValue(undefined);
  chat.stop.mockReset().mockResolvedValue(undefined);
  chat.clearError.mockReset();
  chat.onFinish = null;
  chat.onError = null;
});
afterEach(() => vi.useRealTimers());

describe("Advisor conversation and composer", () => {
  it("renders actual user and assistant text parts in named articles", () => {
    chat.messages = [message("u1", "user", "Which fabric is breathable?"), message("a1", "assistant", "Consider a cotton woven.")];
    render(<AdvisorChat />);
    expect(within(screen.getByRole("article", { name: "Your message" })).getByText("Which fabric is breathable?")).toBeVisible();
    expect(within(screen.getByRole("article", { name: "Advisor response" })).getByText("Consider a cotton woven.")).toBeVisible();
    expect(within(screen.getByRole("article", { name: "Advisor response" })).getByText("Advisor guidance · not catalogue data")).toBeVisible();
  });

  it("shows a pending response and an accessible Stop action", () => {
    chat.messages = [message("u1", "user", "Help with fabric")];
    chat.status = "submitted";
    render(<AdvisorChat />);
    expect(screen.getAllByText("Advisor is thinking…").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Stop" })).toBeEnabled();
    expect(screen.getByRole("textbox", { name: "Your fabric or style question" })).toBeDisabled();
  });

  it("shows streamed text while allowing Stop, without a stale thinking indicator", () => {
    chat.messages = [message("u1", "user", "Help"), message("a1", "assistant", "A first streamed sentence")];
    chat.status = "streaming";
    render(<AdvisorChat />);
    expect(within(screen.getByRole("article", { name: "Advisor response" })).getByText("A first streamed sentence")).toBeVisible();
    expect(screen.queryByText("Advisor is thinking…")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Stop" })).toBeEnabled();
  });

  it("announces new answer batches, not the whole growing response, and drops queued text on Stop", async () => {
    vi.useFakeTimers();
    chat.messages = [message("u1", "user", "Help")];
    chat.status = "submitted";
    const view = render(<AdvisorChat />);
    const announcement = screen.getByTestId("answer-announcement");
    chat.messages = [...chat.messages, message("a1", "assistant", "Cotton is one option. ")];
    chat.status = "streaming";
    view.rerender(<AdvisorChat />);
    expect(announcement).toHaveTextContent("");
    act(() => vi.advanceTimersByTime(1500));
    expect(announcement).toHaveTextContent("Cotton is one option.");

    chat.messages = [chat.messages[0], message("a1", "assistant", "Cotton is one option. Linen can also work. ")];
    view.rerender(<AdvisorChat />);
    act(() => vi.advanceTimersByTime(1500));
    expect(announcement).toHaveTextContent("Linen can also work.");
    expect(announcement).not.toHaveTextContent("Cotton is one option.");

    chat.messages = [chat.messages[0], message("a1", "assistant", "Cotton is one option. Linen can also work. A final idea. ")];
    view.rerender(<AdvisorChat />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Stop" })); });
    act(() => vi.advanceTimersByTime(3000));
    expect(announcement).toHaveTextContent("");
    expect(chat.stop).toHaveBeenCalledOnce();
  });

  it("flushes a short final answer on completion and suppresses queued text after an error", () => {
    vi.useFakeTimers();
    const user = message("u1", "user", "Help");
    chat.messages = [user];
    chat.status = "submitted";
    const view = render(<AdvisorChat />);
    const announcement = screen.getByTestId("answer-announcement");
    const answer = message("a1", "assistant", "Brief answer");
    chat.messages = [user, answer];
    chat.status = "streaming";
    view.rerender(<AdvisorChat />);
    act(() => vi.advanceTimersByTime(1500));
    expect(announcement).toHaveTextContent("");
    chat.status = "ready";
    act(() => chat.onFinish?.({ message: answer, messages: chat.messages, isAbort: false, isError: false, finishReason: "stop" }));
    view.rerender(<AdvisorChat />);
    act(() => vi.advanceTimersByTime(0));
    expect(announcement).toHaveTextContent("Brief answer");

    const nextUser = message("u2", "user", "Another question");
    chat.messages = [user, answer, nextUser];
    chat.status = "submitted";
    view.rerender(<AdvisorChat />);
    const partial = message("a2", "assistant", "This answer should not be announced. ");
    chat.messages = [user, answer, nextUser, partial];
    chat.status = "streaming";
    view.rerender(<AdvisorChat />);
    act(() => chat.onError?.(new Error("Connection lost")));
    act(() => vi.advanceTimersByTime(3000));
    expect(announcement).toHaveTextContent("");
  });

  it("keeps partial text and retries only the failed response", async () => {
    const user = userEvent.setup();
    const userMessage = message("u1", "user", "A fabric question");
    const partial = message("a1", "assistant", "Useful partial guidance");
    chat.messages = [userMessage, partial];
    render(<AdvisorChat />);
    act(() => {
      chat.onError?.(new Error("Transport failed"));
      chat.onFinish?.({ message: partial, messages: chat.messages, isAbort: false, isError: true, finishReason: "error" });
    });
    expect(screen.getByRole("alert", { name: "Advisor response issue" })).toHaveTextContent("Response interrupted");
    expect(within(screen.getByRole("article", { name: "Advisor response" })).getByText("Useful partial guidance")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Retry response" }));
    expect(chat.regenerate).toHaveBeenCalledExactlyOnceWith({ messageId: "a1" });
    expect(chat.sendMessage).not.toHaveBeenCalled();
    expect(screen.getAllByRole("article", { name: "Your message" })).toHaveLength(1);
    expect(within(screen.getByRole("complementary", { name: "Previous incomplete response" })).getByText("Useful partial guidance")).toBeVisible();
  });

  it("blocks empty and whitespace-only submissions", async () => {
    const user = userEvent.setup();
    render(<AdvisorChat />);
    const composer = screen.getByRole("textbox", { name: "Your fabric or style question" });
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();
    await user.type(composer, "   ");
    expect(send).toBeDisabled();
    expect(chat.sendMessage).not.toHaveBeenCalled();
  });

  it("sends trimmed valid input and clears the composer", async () => {
    const user = userEvent.setup();
    render(<AdvisorChat />);
    const composer = screen.getByRole("textbox", { name: "Your fabric or style question" });
    await user.type(composer, "  How does linen feel?  ");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(chat.sendMessage).toHaveBeenCalledExactlyOnceWith({ text: "How does linen feel?" });
    expect(composer).toHaveValue("");
  });

  describe("focus after a reply ends", () => {
    // Sends by keyboard: focus moves from the composer to Send, Enter submits, Send becomes Stop.
    async function sendByKeyboard() {
      const user = userEvent.setup();
      const view = render(<AdvisorChat />);
      const composer = screen.getByRole("textbox", { name: "Your fabric or style question" });
      await user.click(composer);
      await user.keyboard("Which lace suits a wedding?");
      await user.tab();
      expect(screen.getByRole("button", { name: "Send" })).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(chat.sendMessage).toHaveBeenCalledExactlyOnceWith({ text: "Which lace suits a wedding?" });
      const question = message("u1", "user", "Which lace suits a wedding?");
      chat.messages = [question];
      chat.status = "submitted";
      view.rerender(<AdvisorChat />);
      expect(screen.getByRole("button", { name: "Stop" })).toHaveFocus();
      return { user, view, composer, question };
    }

    it("returns focus to the composer when a reply fails", async () => {
      const { view, composer, question } = await sendByKeyboard();
      const partial = message("a1", "assistant", "Partial");
      chat.messages = [question, partial];
      chat.status = "ready";
      act(() => {
        chat.onError?.(new Error("Transport failed"));
        chat.onFinish?.({ message: partial, messages: chat.messages, isAbort: false, isError: true, finishReason: "error" });
      });
      view.rerender(<AdvisorChat />);
      expect(screen.getByRole("alert", { name: "Advisor response issue" })).toBeVisible();
      await waitFor(() => expect(composer).toHaveFocus());
    });

    it("returns focus to the composer when a reply completes", async () => {
      const { view, composer, question } = await sendByKeyboard();
      const answer = message("a1", "assistant", "Consider a cord lace.");
      chat.messages = [question, answer];
      chat.status = "ready";
      act(() => chat.onFinish?.({ message: answer, messages: chat.messages, isAbort: false, isError: false, finishReason: "stop" }));
      view.rerender(<AdvisorChat />);
      await waitFor(() => expect(composer).toHaveFocus());
    });

    it("does not move focus when the user has moved elsewhere during the reply", async () => {
      const { user, view, composer, question } = await sendByKeyboard();
      await user.tab({ shift: true }); // The composer is disabled, so focus leaves the form.
      const elsewhere = document.activeElement;
      expect(elsewhere).not.toBe(document.body);
      expect(elsewhere).not.toBe(composer);
      const answer = message("a1", "assistant", "Consider a cord lace.");
      chat.messages = [question, answer];
      chat.status = "ready";
      act(() => chat.onFinish?.({ message: answer, messages: chat.messages, isAbort: false, isError: false, finishReason: "stop" }));
      view.rerender(<AdvisorChat />);
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(elsewhere).toHaveFocus();
    });

    it("does not move focus when the user has clicked away from the controls during the reply", async () => {
      const { user, view, composer, question } = await sendByKeyboard();
      // Clicking non-focusable text moves focus to the page body, as a deliberate choice.
      await user.click(screen.getByText("Up to 2,000 characters. Chats are not saved."));
      expect(document.body).toHaveFocus();
      const answer = message("a1", "assistant", "Consider a cord lace.");
      chat.messages = [question, answer];
      chat.status = "ready";
      act(() => chat.onFinish?.({ message: answer, messages: chat.messages, isAbort: false, isError: false, finishReason: "stop" }));
      view.rerender(<AdvisorChat />);
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(composer).not.toHaveFocus();
    });
  });

  it("fills an editable example without sending it", async () => {
    const user = userEvent.setup();
    render(<AdvisorChat />);
    await user.click(screen.getByRole("button", { name: /Suggest fabric categories for a wedding/ }));
    const composer = screen.getByRole("textbox", { name: "Your fabric or style question" });
    expect(composer).toHaveValue("Suggest fabric categories for a wedding in hot weather; breathability matters most.");
    expect(chat.sendMessage).not.toHaveBeenCalled();
    await user.type(composer, " Please explain.");
    expect((composer as HTMLTextAreaElement).value).toContain("Please explain.");
  });

  it("renders a tool part as a recommendation card inside the assistant response", () => {
    chat.messages = [message("u1", "user", "Wedding fabric"), {
      id: "a1", role: "assistant", parts: [toolPart({ state: "output-available", input, output })],
    }];
    render(<AdvisorChat />);
    const response = screen.getByRole("article", { name: "Advisor response" });
    expect(within(response).getByRole("region", { name: "Fabric Match results" })).toBeVisible();
    expect(within(response).getByRole("heading", { name: "Light- to medium-weight cotton wovens" })).toBeVisible();
  });

  it("counts a completed catalogue-only result as an answered turn", () => {
    const userMessage = message("u1", "user", "Find a senator set.");
    const assistantMessage: AdvisorMessage = {
      id: "a1",
      role: "assistant",
      parts: [catalogueToolPart({ state: "output-available", input: { query: "Classic Senator Set" }, output: catalogueOutput })],
    };
    chat.messages = [userMessage, assistantMessage];
    chat.status = "streaming";
    const view = render(<AdvisorChat />);
    chat.status = "ready";
    act(() => chat.onFinish?.({
      message: assistantMessage,
      messages: chat.messages,
      isAbort: false,
      isError: false,
      finishReason: "stop",
    }));
    view.rerender(<AdvisorChat />);
    expect(screen.queryByRole("alert", { name: "Advisor response issue" })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Catalogue matches" })).toBeVisible();
  });

  it("hides unrestricted text and announcements when catalogue matches exist", () => {
    vi.useFakeTimers();
    const userMessage = message("u1", "user", "Find a senator set.");
    const unsupportedClaim = "Invented Agbada costs NGN 5000 and is in stock.";
    const assistantMessage: AdvisorMessage = {
      id: "a1",
      role: "assistant",
      parts: [
        catalogueToolPart({ state: "output-available", input: { query: "Classic Senator Set" }, output: catalogueOutput }),
        { type: "text", text: unsupportedClaim },
      ],
    };
    chat.messages = [userMessage, assistantMessage];
    chat.status = "streaming";
    render(<AdvisorChat />);
    expect(screen.getByRole("region", { name: "Catalogue matches" })).toBeVisible();
    expect(screen.queryByText(unsupportedClaim)).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByTestId("answer-announcement")).toHaveTextContent("");
  });

  it("keeps text hidden while lookup is pending, then labels it for a no-match", () => {
    vi.useFakeTimers();
    const userMessage = message("u1", "user", "Suggest an outfit.");
    const inspiration = "A flowing silhouette may suit the occasion.";
    const moreInspiration = "Consider softer layers for comfort.";
    const pending: AdvisorMessage = {
      id: "a1",
      role: "assistant",
      parts: [
        catalogueToolPart({ state: "input-available", input: { query: "flowing outfit" } }),
        { type: "text", text: inspiration },
      ],
    };
    chat.messages = [userMessage, pending];
    chat.status = "streaming";
    const view = render(<AdvisorChat />);
    expect(screen.queryByText(inspiration)).not.toBeInTheDocument();

    const noMatch: AdvisorMessage = {
      ...pending,
      parts: [
        catalogueToolPart({
          state: "output-available",
          input: { query: "flowing outfit" },
          output: { ...catalogueOutput, query: "flowing outfit", status: "no-match", matches: [] },
        }),
        { type: "text", text: inspiration },
      ],
    };
    chat.messages = [userMessage, noMatch];
    view.rerender(<AdvisorChat />);
    expect(screen.getByText("General fashion inspiration — not catalogue products")).toBeVisible();
    expect(screen.getByText(inspiration)).toBeVisible();
    const announcement = screen.getByTestId("answer-announcement");
    expect(announcement).toHaveAttribute("aria-live", "polite");
    expect(announcement).toHaveAttribute("aria-atomic", "true");
    act(() => vi.advanceTimersByTime(1500));
    expect(announcement).toHaveTextContent(`General fashion inspiration — not catalogue products. ${inspiration}`);

    chat.messages = [userMessage, {
      ...noMatch,
      parts: [
        noMatch.parts[0],
        { type: "text", text: `${inspiration} ${moreInspiration}` },
      ],
    }];
    view.rerender(<AdvisorChat />);
    act(() => vi.advanceTimersByTime(1500));
    expect(announcement).toHaveTextContent(`General fashion inspiration — not catalogue products. ${moreInspiration}`);
  });

  it("shows a safe catalogue error and suppresses replacement recommendations", () => {
    vi.useFakeTimers();
    const userMessage = message("u1", "user", "Find a bag.");
    const unsupportedClaim = "Try our imaginary bag; it is available today for NGN 12000.";
    const assistantMessage: AdvisorMessage = {
      id: "a1",
      role: "assistant",
      parts: [
        catalogueToolPart({
          state: "output-error",
          input: { query: "handbag" },
          errorText: "PRIVATE_LOOKUP_FAILURE",
        }),
        { type: "text", text: unsupportedClaim },
      ],
    };
    chat.messages = [userMessage, assistantMessage];
    chat.status = "streaming";
    render(<AdvisorChat />);
    expect(screen.getByRole("alert", { name: "Catalogue lookup error" })).toHaveTextContent("Catalogue matches couldn't be loaded. Please try again.");
    expect(screen.queryByText(unsupportedClaim)).not.toBeInTheDocument();
    expect(screen.queryByText("PRIVATE_LOOKUP_FAILURE")).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByTestId("answer-announcement")).toHaveTextContent("");
  });

  it("marks a stopped catalogue lookup as stopped in the conversation", async () => {
    const user = userEvent.setup();
    const userMessage = message("u1", "user", "Find a senator set.");
    const assistantMessage: AdvisorMessage = {
      id: "a1",
      role: "assistant",
      parts: [catalogueToolPart({ state: "input-available", input: { query: "Classic Senator Set" } })],
    };
    chat.messages = [userMessage, assistantMessage];
    chat.status = "streaming";
    const view = render(<AdvisorChat />);
    expect(screen.getByRole("region", { name: "Catalogue lookup" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Stop" }));
    expect(chat.stop).toHaveBeenCalledOnce();
    chat.status = "ready";
    act(() => chat.onFinish?.({
      message: assistantMessage,
      messages: chat.messages,
      isAbort: true,
      isError: false,
      finishReason: undefined,
    }));
    view.rerender(<AdvisorChat />);
    expect(screen.getByRole("heading", { name: /Catalogue lookup · Stopped/ })).toBeVisible();
    expect(within(screen.getByRole("region", { name: "Catalogue lookup" })).getByRole("status")).toHaveTextContent("Lookup stopped.");
    expect(screen.queryByText(/Checking the approved catalogue data/)).not.toBeInTheDocument();
  });

  it("renders canonical catalogue data and a product-id-derived link", () => {
    render(<CatalogueMatchResult part={catalogueToolPart({
      state: "output-available",
      input: { query: "Classic Senator Set" },
      output: { ...catalogueOutput, matches: [{ ...catalogueOutput.matches[0], name: "Forged model name" }] },
    })} active={false} />);
    const region = screen.getByRole("region", { name: "Catalogue matches" });
    expect(within(region).getByRole("heading", { name: catalogueProduct.name })).toBeVisible();
    expect(within(region).getByText(catalogueProduct.description)).toBeVisible();
    expect(within(region).queryByText("Forged model name")).not.toBeInTheDocument();
    expect(within(region).getByRole("link", { name: `View catalogue details for ${catalogueProduct.name}` })).toHaveAttribute("href", "/products/mrw-01");
    expect(within(region).getByText(CATALOGUE_RECOMMENDATION_DISCLAIMER)).toBeVisible();
    expect(within(region).getByRole("status")).toHaveTextContent("1 catalogue match found");
  });

  it("states when catalogue search has no match and labels further ideas as inspiration", () => {
    render(<CatalogueMatchResult part={catalogueToolPart({
      state: "output-available",
      input: { query: "unicorn spaceship" },
      output: { ...catalogueOutput, query: "unicorn spaceship", status: "no-match", matches: [] },
    })} active={false} />);
    expect(screen.getByText("No suitable catalogue product was found for this search. Any further suggestions are general fashion inspiration, not catalogue matches.")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("No suitable catalogue product was found.");
    expect(screen.getByText(/general fashion inspiration, not catalogue matches/)).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("does not display a product for an unknown catalogue ID", () => {
    render(<CatalogueMatchResult part={catalogueToolPart({
      state: "output-available",
      input: { query: "Classic Senator Set" },
      output: { ...catalogueOutput, matches: [{ ...catalogueOutput.matches[0], id: "forged-product" }] },
    })} active={false} />);
    expect(screen.getByRole("alert", { name: "Catalogue results unavailable" })).toHaveTextContent("No product details are shown.");
    expect(screen.queryByText(catalogueProduct.name)).not.toBeInTheDocument();
  });

  it("presents a stopped pending catalogue search without a loading state", () => {
    render(<CatalogueMatchResult part={catalogueToolPart({
      state: "input-available",
      input: { query: "Classic Senator Set" },
    })} active={false} outcome="stopped" />);
    expect(screen.getByRole("status")).toHaveTextContent("Lookup stopped.");
    expect(screen.queryByText(/Checking the approved catalogue data/)).not.toBeInTheDocument();
  });
});

describe("Fabric Match lifecycle", () => {
  it("renders validated preferences, rationale, consideration, and inventory disclaimer", () => {
    render(<FabricGuidanceResult part={toolPart({ state: "output-available", input, output })} active={false} />);
    const results = screen.getByRole("region", { name: "Fabric Match results" });
    expect(within(results).getByRole("heading", { name: "Light- to medium-weight cotton wovens" })).toBeVisible();
    expect(within(results).getByText(output.suggestions[0].rationale)).toBeVisible();
    expect(within(results).getByText(output.suggestions[0].consideration)).toBeVisible();
    expect(within(results).getByText(FABRIC_GUIDANCE_DISCLAIMER)).toBeVisible();
    expect(within(results).getByText("Wedding")).toBeVisible();
  });

  it("offers preference adjustment after a genuine no-results output", async () => {
    const user = userEvent.setup();
    const adjust = vi.fn();
    render(<FabricGuidanceResult part={toolPart({ state: "output-available", input, output: { ...output, suggestions: [] } })} active={false} onAdjustPreferences={adjust} />);
    expect(screen.getByText(/No matching fabric category is listed/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Adjust preferences" }));
    expect(adjust).toHaveBeenCalledOnce();
  });

  it("shows a safe tool failure and hides internal error details", () => {
    render(<FabricGuidanceResult part={toolPart({ state: "output-error", input, errorText: "PRIVATE_INTERNAL_ERROR" })} active={false} />);
    expect(screen.getByRole("alert", { name: "Fabric Match error" })).toHaveTextContent("Fabric guidance couldn't be loaded. Please try again.");
    expect(screen.queryByText("PRIVATE_INTERNAL_ERROR")).not.toBeInTheDocument();
  });

  it("distinguishes streamed input from a parsed lookup", () => {
    const { rerender } = render(<FabricGuidanceResult part={toolPart({ state: "input-streaming", input: { occasion: "wed" } })} active />);
    expect(screen.getByRole("heading", { name: /Fabric Match.*Preparing/ })).toBeVisible();
    expect(screen.getByText(/Preparing a fabric lookup/)).toBeVisible();
    expect(screen.queryByText("Wedding")).not.toBeInTheDocument();
    rerender(<FabricGuidanceResult part={toolPart({ state: "input-available", input })} active />);
    expect(screen.getByRole("heading", { name: /Fabric Match.*Searching/ })).toBeVisible();
    expect(screen.getByText("Wedding")).toBeVisible();
  });

  it("explains interrupted pending work without pretending it is still loading", () => {
    render(<FabricGuidanceResult part={toolPart({ state: "input-available", input })} active={false} outcome="interrupted" />);
    expect(screen.getByRole("status")).toHaveTextContent("Lookup interrupted. Retry the response or send another question.");
    expect(screen.queryByText(/Finding general fabric categories/)).not.toBeInTheDocument();
  });
});
