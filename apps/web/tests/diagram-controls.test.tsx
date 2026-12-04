import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DiagramControls } from "../src/features/diagrams/diagram-controls";
import {
  detailed,
  detailedLayout,
} from "../src/features/diagrams/infrastructure";

afterEach(cleanup);

describe("interactive topology", () => {
  it("finds a component from the selector and returns to the whole topology", async () => {
    const user = userEvent.setup();
    render(<DiagramControls diagram={detailed} layout={detailedLayout} />);
    const finder = screen.getByRole("combobox", { name: "Find a component" });
    const firewall = screen.getByRole("button", {
      name: "OPNsense Virtual firewall",
    });
    await user.selectOptions(finder, "firewall");
    expect(firewall).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("list", { name: "Related components" }),
    ).toBeInTheDocument();
    await user.selectOptions(finder, "");
    expect(firewall).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
  });

  it("shows selected details and highlights direct neighbors using the keyboard", async () => {
    const user = userEvent.setup();
    render(<DiagramControls diagram={detailed} layout={detailedLayout} />);
    const topology = screen.getByRole("region", {
      name: "Scrollable topology",
    });
    const firewall = within(topology).getByRole("button", {
      name: "OPNsense Virtual firewall",
    });
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    firewall.focus();
    await user.keyboard(" ");
    expect(firewall).toHaveAttribute("aria-pressed", "true");
    expect(
      within(topology).getByRole("button", { name: /^Production / }),
    ).toHaveAttribute("data-adjacent", "true");
    expect(
      screen.getByText(/Routes production, DMZ and staging/),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(firewall).toHaveAttribute("aria-pressed", "false");
  });

  it("toggles selection and shares it with the expanded dialog", async () => {
    const user = userEvent.setup();
    render(<DiagramControls diagram={detailed} layout={detailedLayout} />);
    const select = screen.getByRole("button", {
      name: "MikroTik router Upstream network",
    });
    await user.click(select);
    expect(select).toHaveAttribute("aria-pressed", "true");
    const nativeDialog = document.querySelector("dialog");
    if (!nativeDialog) throw new Error("Diagram dialog is missing.");
    // jsdom does not implement showModal or close. Playwright covers their native behavior.
    Object.assign(nativeDialog, {
      showModal() {
        nativeDialog.open = true;
      },
      close() {
        nativeDialog.open = false;
        nativeDialog.dispatchEvent(new Event("close"));
      },
    });
    await user.click(screen.getByRole("button", { name: "Expand" }));
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("button", {
        name: "MikroTik router Upstream network",
      }),
    ).toHaveAttribute("aria-pressed", "true");
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    await user.click(select);
    expect(select).toHaveAttribute("aria-pressed", "false");
  });
});
