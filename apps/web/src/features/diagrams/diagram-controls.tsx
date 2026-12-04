"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Expand, RotateCcw, X } from "lucide-react";
import { DiagramPlot } from "./diagram-plot";
import type { Diagram, DiagramLayout } from "./model";

export function DiagramControls({
  diagram,
  layout,
}: {
  diagram: Diagram;
  layout: DiagramLayout;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);
  const viewer = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const dialogTitle = useId();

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
  const plot = (
    <DiagramPlot
      diagram={diagram}
      layout={layout}
      selected={selected}
      onSelect={toggleNode}
    />
  );
  const selection = (
    <div className="diagram-selection" aria-live="polite">
      {entity ? (
        <>
          <strong>{entity.label}</strong>
          <p>{entity.detail}</p>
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
