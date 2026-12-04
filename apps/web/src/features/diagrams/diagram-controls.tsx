"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Expand, RotateCcw, X } from "lucide-react";
import { DiagramPlot } from "./diagram-plot";
import type { Diagram, DiagramLayout } from "./model";

export function DiagramControls({
  diagram,
  layout,
  mobile,
}: {
  diagram: Diagram;
  layout: DiagramLayout;
  mobile?: DiagramLayout;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);
  const viewer = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const dialogTitle = useId();
  const focusId = useId();

  useEffect(() => {
    const element = viewer.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (expanded && element && !element.open) element.showModal();
  }, [expanded]);

  function toggleNode(id: string) {
    setSelected((previous) => (previous === id ? null : id));
  }

  function closeDialog() {
    setExpanded(false);
    expandButton.current?.focus();
  }

  const entity = selected ? diagram.entities[selected] : undefined;
  const renderPlot = (composition: DiagramLayout) => (
    <DiagramPlot
      diagram={diagram}
      layout={composition}
      selected={selected}
      onSelect={toggleNode}
    />
  );
  const plot = mobile ? (
    <div
      className="diagram-responsive"
      data-wide={
        layout.width > 1000 ? "large" : layout.width > 840 ? "medium" : "small"
      }
    >
      <div className="diagram-desktop">{renderPlot(layout)}</div>
      <div className="diagram-mobile">{renderPlot(mobile)}</div>
    </div>
  ) : (
    renderPlot(layout)
  );
  const connections = diagram.edges.filter(
    ({ from, to }) => from === selected || to === selected,
  );
  const selection = (
    <div className="diagram-selection" aria-live="polite">
      {entity ? (
        <>
          <strong>{entity.label}</strong>
          <p>{entity.detail}</p>
          {connections.length > 0 && (
            <ul aria-label="Related components">
              {connections.map((edge) => {
                const other = edge.from === selected ? edge.to : edge.from;
                return (
                  <li key={edge.from + "-" + edge.to}>
                    {diagram.entities[other].label}
                    {edge.label ? " · " + edge.label.toLowerCase() : ""}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : (
        <p>Select a node for details and its direct connections.</p>
      )}
    </div>
  );
  const reset = (
    <button
      className="diagram-button"
      type="button"
      onClick={() => setSelected(null)}
      disabled={!selected}
    >
      <RotateCcw size={15} aria-hidden="true" /> Reset
    </button>
  );

  return (
    <div
      ref={viewer}
      className="diagram-viewer"
      data-in-view={visible || undefined}
    >
      <div className="diagram-toolbar">
        <span>Explore the topology</span>
        <div>
          {reset}
          <button
            className="diagram-button"
            type="button"
            ref={expandButton}
            onClick={() => setExpanded(true)}
          >
            <Expand size={15} aria-hidden="true" /> Expand
          </button>
        </div>
      </div>
      <div className="diagram-focus">
        <label htmlFor={focusId}>Find a component</label>
        <select
          id={focusId}
          value={selected ?? ""}
          onChange={(event) => setSelected(event.target.value || null)}
        >
          <option value="">Show the whole topology</option>
          {Object.entries(diagram.entities).map(([key, item]) => (
            <option key={key} value={key}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div
        className="diagram-scroll diagram-scroll--topology"
        tabIndex={0}
        role="region"
        aria-label="Scrollable topology"
      >
        {plot}
      </div>
      {selection}
      <dialog
        ref={dialog}
        className="diagram-dialog"
        aria-labelledby={dialogTitle}
        onClose={closeDialog}
      >
        {expanded && (
          <>
            <div className="diagram-toolbar">
              <h3 id={dialogTitle}>{diagram.title}</h3>
              <div>
                {reset}
                <button
                  className="diagram-button"
                  type="button"
                  onClick={() => dialog.current?.close()}
                >
                  <X size={15} aria-hidden="true" /> Close
                </button>
              </div>
            </div>
            <div
              className="diagram-scroll diagram-scroll--topology"
              tabIndex={0}
              role="region"
              aria-label="Expanded scrollable topology"
            >
              {plot}
            </div>
            {selection}
          </>
        )}
      </dialog>
    </div>
  );
}
