import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Sidebar from "./Sidebar";

jest.mock("../services/api", () => ({
  sendCounselRequest: jest.fn(),
}));

describe("district selector", () => {
  test("shows district names without exposing mapped city values", () => {
    render(
      <Sidebar
        profile={{
          ui_percentile: 90,
          ui_category: "OPEN",
          ui_gender: "General Pool",
          ui_streams: [],
          ui_districts: ["Pune"],
          ui_city: "Any",
        }}
        setProfile={jest.fn()}
        setMessages={jest.fn()}
      />
    );

    fireEvent.click(screen.getByText("1 selected"));

    expect(screen.getByRole("checkbox", { name: "Pune" })).toBeChecked();
    expect(screen.queryByText("Wagholi")).not.toBeInTheDocument();
    expect(screen.queryByText("Lonavala")).not.toBeInTheDocument();
  });
});
