import React, { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Footer, { highlightFinalQuestion } from "./Footer";
import { sendFeedback } from "../services/api";

jest.mock("react-markdown", () => ({
  __esModule: true,
  default: ({ children }) => <>{children}</>,
}));

jest.mock("../services/api", () => ({
  sendFeedback: jest.fn(),
}));

function FooterHarness() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      sender: "Counsellor",
      text: "Your list is ready.",
      data: { session_id: "session-1" },
    },
  ]);

  return (
    <Footer
      profile={{}}
      messages={messages}
      setMessages={setMessages}
    />
  );
}

describe("Counsellor chat footer", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("formats a reply's final question as a highlighted Markdown callout", () => {
    expect(
      highlightFinalQuestion(
        "I found three options. Would you like to add them or leave the list unchanged?"
      )
    ).toBe(
      "I found three options.\n\n> **Would you like to add them or leave the list unchanged?**"
    );
  });

  test("renders replies and sends pending-choice buttons as actions", async () => {
    sendFeedback.mockResolvedValue({
      session_id: "session-1",
      counsellor_responses: [
        "**Added 1 of 2 requested colleges.**\n\n- Example College - Computer Engineering",
      ],
      feedback_ui: {
        type: "pending_choice",
        actions: [
          {
            id: "confirm",
            label: "Add Anyway",
            feedback: "UI_ACTION::CONFIRM_REQUESTED",
            kind: "primary",
          },
        ],
      },
    });

    render(<FooterHarness />);

    fireEvent.change(
      screen.getByPlaceholderText(/adjust your list/i),
      { target: { value: "Add two colleges" } }
    );
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    await screen.findByText(/Example College/);
    const addButton = await screen.findByRole("button", { name: "Add Anyway" });

    fireEvent.click(addButton);

    await waitFor(() => {
      expect(sendFeedback).toHaveBeenLastCalledWith(
        "session-1",
        "UI_ACTION::CONFIRM_REQUESTED"
      );
    });
    expect(screen.getAllByText("Add Anyway").length).toBeGreaterThan(0);
  });
});
