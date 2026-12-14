import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { shipments } from "../data/shipments";
import { ShipmentDetail } from "./ShipmentDetail";

describe("ShipmentDetail", () => {
  it("shows shipment context and logs a carrier follow-up", async () => {
    const user = userEvent.setup();
    const onLogFollowUp = vi.fn();

    render(
      <ShipmentDetail
        shipment={shipments[0]}
        onClose={vi.fn()}
        onLogFollowUp={onLogFollowUp}
      />,
    );

    expect(screen.getByRole("dialog", { name: "Northstar Medical" })).toBeInTheDocument();
    expect(screen.getByText("Rotterdam, NL")).toBeInTheDocument();
    expect(screen.getByText("Port congestion")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Log carrier follow-up" }));

    expect(onLogFollowUp).toHaveBeenCalledWith("SHP-28491");
  });

  it("closes on Escape and restores focus to the previously focused element", () => {
    const onClose = vi.fn();
    const trigger = document.createElement("button");
    document.body.append(trigger);
    trigger.focus();

    const { unmount } = render(
      <ShipmentDetail shipment={shipments[0]} onClose={onClose} onLogFollowUp={vi.fn()} />,
    );

    expect(screen.getByRole("button", { name: "Close shipment details" })).toHaveFocus();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();

    unmount();
    expect(trigger).toHaveFocus();
    trigger.remove();
  });

  it("keeps keyboard focus inside the drawer", () => {
    render(
      <ShipmentDetail shipment={shipments[0]} onClose={vi.fn()} onLogFollowUp={vi.fn()} />,
    );

    const closeButton = screen.getByRole("button", { name: "Close shipment details" });
    const followUpButton = screen.getByRole("button", { name: "Log carrier follow-up" });

    closeButton.focus();
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(followUpButton).toHaveFocus();

    fireEvent.keyDown(window, { key: "Tab" });
    expect(closeButton).toHaveFocus();
  });
});
