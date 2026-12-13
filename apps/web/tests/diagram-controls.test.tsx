import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DiagramControls } from "../src/features/diagrams/diagram-controls";
import {
  detailed,
  detailedLayout,
} from "../src/features/diagrams/infrastructure";
import {
  serviceView,
  servicesLayout,
} from "../src/features/diagrams/lab-views";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("interactive topology", () => {
  it("finds a component from the selector and returns to the whole topology", async () => {
    const user = userEvent.setup();
    render(<DiagramControls diagram={detailed} layout={detailedLayout} />);
    const finder = screen.getByRole("combobox", { name: "Find a component" });
    const firewall = screen.getByRole("button", {
      name: /^OPNsense VM/,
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
      name: "Scrollable Proxmox topology",
    });
    const firewall = within(topology).getByRole("button", {
      name: /^OPNsense VM/,
    });
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    firewall.focus();
    await user.keyboard(" ");
    expect(firewall).toHaveAttribute("aria-pressed", "true");
    expect(
      within(topology).getByRole("button", { name: /^Production bridge / }),
    ).toHaveAttribute("data-adjacent", "true");
    expect(
      screen.getByText(/All four interfaces belong to this VM/),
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
    await user.click(screen.getByRole("button", { name: "Expand diagram" }));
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

describe("illustrative flow controls", () => {
  it("offers every sequence in the transcript without moving under reduced motion", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DiagramControls
        diagram={serviceView}
        layout={servicesLayout}
        interactive={false}
      />,
    );
    const caption = container.querySelector(".flow-step:not([aria-hidden])");
    expect(caption).toHaveTextContent(
      /Step 1 of 2.*server uses its PostgreSQL/,
    );
    expect(
      screen.queryByRole("button", { name: /animation/ }),
    ).not.toBeInTheDocument();
    expect(container.querySelector(".diagram-trace")).toBeNull();
    await user.click(screen.getByText("Read all steps"));
    const transcript = container.querySelector(".flow-transcript");
    if (!(transcript instanceof HTMLElement))
      throw new Error("Expected a transcript.");
    expect(within(transcript).getAllByRole("listitem")).toHaveLength(4);
    expect(
      within(transcript).getByText(/uses its own PostgreSQL/),
    ).toBeVisible();
    expect(caption).toHaveTextContent(/server uses its PostgreSQL/);
  });

  it("pauses and then loops through both dependency sequences in order", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }));
    let observe: (ratio: number) => void = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(
          callback: (
            entries: { isIntersecting: boolean; intersectionRatio: number }[],
          ) => void,
        ) {
          observe = (intersectionRatio) =>
            callback([
              { isIntersecting: intersectionRatio > 0, intersectionRatio },
            ]);
        }
        observe() {}
        disconnect() {}
      },
    );
    const { container } = render(
      <DiagramControls
        diagram={serviceView}
        layout={servicesLayout}
        interactive={false}
      />,
    );
    const plot = screen.getByRole("region", {
      name: "Current flow step: Services by machine",
    });
    act(() => observe(0.2));
    await new Promise((resolve) => setTimeout(resolve, 220));
    expect(plot).not.toHaveAttribute("data-playing");
    act(() => observe(1));
    await waitFor(() => expect(plot).toHaveAttribute("data-playing"));
    await user.click(screen.getByRole("button", { name: "Pause animation" }));
    expect(plot).not.toHaveAttribute("data-playing");
    await user.click(screen.getByRole("button", { name: "Resume animation" }));
    expect(plot).toHaveAttribute("data-playing");

    function finishMarker() {
      const marker = container.querySelector(".diagram-trace");
      if (!marker)
        throw new Error("Expected a marker for the current flow step.");
      // JSDOM exposes the prefixed style property, but omits AnimationEvent.
      fireEvent(marker, new Event("webkitAnimationEnd", { bubbles: true }));
    }
    for (const explanation of [
      /Step 2 of 2.*worker uses the same database/,
      /Step 1 of 2.*Guacamole uses guacd/,
      /Step 2 of 2.*uses its own PostgreSQL/,
      /Step 1 of 2.*server uses its PostgreSQL/,
    ]) {
      finishMarker();
      expect(
        container.querySelector(".flow-step:not([aria-hidden])"),
      ).toHaveTextContent(explanation);
    }
    act(() => observe(0));
    expect(plot).not.toHaveAttribute("data-playing");
  });

  it("finds the canonical machine referenced by the inventory link", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DiagramControls
        diagram={detailed}
        layout={detailedLayout}
        inventoryLinks
      />,
    );
    await user.selectOptions(
      screen.getByLabelText("Find a component"),
      "development",
    );
    expect(
      screen.getByRole("link", { name: "View machine services" }),
    ).toHaveAttribute("href", "#inventory-development");
    const select = screen.getByLabelText("Find a component");
    const node = container.querySelector(
      '.diagram-scroll [data-node-id="deployment"]',
    );
    if (!(node instanceof SVGElement))
      throw new Error("Expected a guest node.");
    vi.spyOn(node, "getClientRects").mockReturnValue([
      new DOMRect(10, 10, 200, 100),
    ] as unknown as DOMRectList);
    node.scrollIntoView = vi.fn();
    window.history.replaceState(null, "", "#topology-deployment");
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(select).toHaveValue("deployment");
    expect(node).toHaveFocus();
    expect(node.scrollIntoView).toHaveBeenCalled();
    window.history.replaceState(null, "", "/");
  });
});
