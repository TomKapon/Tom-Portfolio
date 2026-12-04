"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Expand, RotateCcw, X } from "lucide-react";
import { DiagramPlot } from "./diagram-plot";
import { focusFlowViews } from "./flow-focus";
import type { Diagram, DiagramLayout } from "./model";

export function DiagramControls({
  diagram,
  layout,
  mobile,
  interactive = true,
  inventoryLinks = false,
}: {
  diagram: Diagram;
  layout: DiagramLayout;
  mobile?: DiagramLayout;
  interactive?: boolean;
  inventoryLinks?: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [flowIndex, setFlowIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [complete, setComplete] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(false);
  const [reduced, setReduced] = useState(true);
  const plotRef = useRef<HTMLDivElement>(null);
  const expandedPlot = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const expandedFlow = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const expandedPlayer = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const dialogTitle = useId();
  const focusId = useId();
  const flow = diagram.flows?.[flowIndex];
  const step = flow?.steps[stepIndex];
  const flowViews = useMemo(() => focusFlowViews(diagram), [diagram]);
  const focus = flowViews[flowIndex]?.[stepIndex];

  useEffect(() => {
    if (!diagram.flows?.length) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setReduced(motion.matches);
      setDocumentVisible(!document.hidden);
    }
    sync();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [diagram.flows]);

  useEffect(() => {
    const target = expanded ? expandedFlow.current : flowRef.current;
    if (
      !diagram.flows?.length ||
      !target ||
      !("IntersectionObserver" in window)
    )
      return;
    let intersecting = false;
    let idle: ReturnType<typeof setTimeout>;
    function queuePlayback() {
      clearTimeout(idle);
      if (intersecting) idle = setTimeout(() => setOnScreen(true), 180);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting && entry.intersectionRatio >= 0.95;
        if (!intersecting) setOnScreen(false);
        queuePlayback();
      },
      { threshold: 0.95 },
    );
    observer.observe(target);
    const scroller = expanded ? dialog.current : window;
    scroller?.addEventListener("scroll", queuePlayback, { passive: true });
    return () => {
      clearTimeout(idle);
      observer.disconnect();
      scroller?.removeEventListener("scroll", queuePlayback);
    };
  }, [diagram.flows, expanded]);

  useEffect(() => {
    const element = dialog.current;
    if (expanded && element && !element.open) element.showModal();
  }, [expanded]);

  useEffect(() => {
    if (!inventoryLinks) return;
    function locateGuest() {
      const hash = window.location.hash;
      if (!hash.startsWith("#topology-")) return;
      const guestId = hash.slice("#topology-".length);
      const match = Object.entries(diagram.entities).find(
        ([, entity]) => entity.guestId === guestId,
      );
      if (!match) return;
      setSelected(match[0]);
      const node = Array.from(
        plotRef.current?.querySelectorAll<SVGGElement>("[data-node-id]") ?? [],
      ).find(
        (candidate) =>
          candidate.dataset.nodeId === match[0] &&
          candidate.getClientRects().length > 0,
      );
      if (node) {
        node.scrollIntoView({
          block: "center",
          inline: "center",
          behavior: "instant",
        });
        node.focus({ preventScroll: true });
      } else {
        const selector = document.getElementById(focusId);
        selector?.focus({ preventScroll: true });
        selector?.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }
    function repeatGuestLink(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>(
        'a[href^="#topology-"]',
      );
      if (link?.hash === window.location.hash) locateGuest();
    }
    locateGuest();
    window.addEventListener("hashchange", locateGuest);
    document.addEventListener("click", repeatGuestLink);
    return () => {
      window.removeEventListener("hashchange", locateGuest);
      document.removeEventListener("click", repeatGuestLink);
    };
  }, [diagram.entities, focusId, inventoryLinks]);

  function toggleNode(id: string) {
    setSelected((previous) => (previous === id ? null : id));
  }

  function openDialog() {
    setOnScreen(false);
    setExpanded(true);
  }

  function closeDialog() {
    setOnScreen(false);
    setExpanded(false);
    expandButton.current?.focus();
  }

  function revealPlayer() {
    requestAnimationFrame(() => {
      const player = expanded ? expandedPlayer.current : playerRef.current;
      player?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
    });
  }

  function restart(nextFlow: number) {
    setFlowIndex(nextFlow);
    setStepIndex(0);
    setCycle((value) => value + 1);
    setPaused(false);
    setComplete(false);
    revealPlayer();
  }

  function manualStep(index: number) {
    setStepIndex(index);
    setCycle((value) => value + 1);
    setPaused(true);
    setComplete(false);
    revealPlayer();
  }

  function finishStep() {
    if (!flow) return;
    if (stepIndex + 1 === flow.steps.length) setComplete(true);
    else setStepIndex(stepIndex + 1);
  }

  const entity = selected ? diagram.entities[selected] : undefined;
  const connections = diagram.edges.filter(
    ({ from, to }) => from === selected || to === selected,
  );
  const play =
    !!flow && !reduced && !paused && !complete && documentVisible && onScreen;

  function renderPlot(composition: DiagramLayout) {
    return (
      <DiagramPlot
        diagram={diagram}
        layout={composition}
        selected={selected}
        onSelect={interactive ? toggleNode : undefined}
        step={step}
      />
    );
  }

  function renderCanvas(isExpanded: boolean) {
    return (
      <div
        ref={isExpanded ? expandedPlot : plotRef}
        className="diagram-scroll diagram-scroll--topology"
        tabIndex={0}
        role="region"
        aria-label={`${isExpanded ? "Expanded " : ""}Scrollable ${diagram.title}`}
      >
        {mobile ? (
          <div
            className="diagram-responsive"
            data-wide={
              layout.width > 1100
                ? "large"
                : layout.width > 800
                  ? "medium"
                  : "small"
            }
          >
            <p className="diagram-pan-hint">
              Scroll sideways to see the full diagram.
            </p>
            <div className="diagram-desktop">{renderPlot(layout)}</div>
            <div className="diagram-mobile">{renderPlot(mobile)}</div>
          </div>
        ) : (
          renderPlot(layout)
        )}
      </div>
    );
  }

  function playbackControls(inDialog: boolean) {
    if (!flow || !step || !focus) return null;
    const id = `${focusId}-flow-${inDialog ? "expanded" : "inline"}`;
    const active = expanded === inDialog;
    return (
      <div className="flow-player">
        <div
          className="flow-player-main"
          ref={inDialog ? expandedPlayer : playerRef}
        >
          <div
            className="flow-stage"
            ref={inDialog ? expandedFlow : flowRef}
            role="region"
            aria-label={`Current flow step: ${diagram.title}`}
            data-playing={active && play ? "" : undefined}
          >
            <p className="flow-stage-title">Current flow step</p>
            <DiagramPlot
              diagram={focus.diagram}
              layout={focus.layout}
              step={step}
              marker={active && !reduced && !complete}
              playbackKey={`${flowIndex}-${stepIndex}-${cycle}`}
              onStepEnd={finishStep}
            />
          </div>
          <div className="flow-controls">
            <label htmlFor={id}>Illustrative flow</label>
            <select
              id={id}
              value={flowIndex}
              onChange={(event) => restart(Number(event.target.value))}
            >
              {diagram.flows?.map(({ label }, index) => (
                <option value={index} key={label}>
                  {label}
                </option>
              ))}
            </select>
            <div className="flow-buttons">
              {!reduced && (
                <>
                  <button
                    className="diagram-button"
                    type="button"
                    onClick={() => {
                      if (complete) restart(flowIndex);
                      else {
                        setPaused(!paused);
                        if (paused) revealPlayer();
                      }
                    }}
                  >
                    {paused || complete ? "Play" : "Pause"}
                  </button>
                  <button
                    className="diagram-button"
                    type="button"
                    onClick={() => restart(flowIndex)}
                  >
                    Replay
                  </button>
                </>
              )}
              <button
                className="diagram-button"
                type="button"
                disabled={stepIndex === 0}
                onClick={() => manualStep(stepIndex - 1)}
              >
                Previous step
              </button>
              <button
                className="diagram-button"
                type="button"
                disabled={stepIndex + 1 === flow.steps.length}
                onClick={() => manualStep(stepIndex + 1)}
              >
                Next step
              </button>
            </div>
            <p className="flow-step">
              <strong>
                Step {stepIndex + 1} of {flow.steps.length}.
              </strong>{" "}
              {step.text}
            </p>
          </div>
        </div>
        <details className="flow-transcript">
          <summary>Read all steps</summary>
          <ol>
            {flow.steps.map(({ text }) => (
              <li key={text}>{text}</li>
            ))}
          </ol>
        </details>
      </div>
    );
  }

  const selection = interactive && (
    <div className="diagram-selection" aria-live="polite">
      {entity ? (
        <>
          <strong>{entity.label}</strong>
          <p>{entity.detail}</p>
          {inventoryLinks && entity.guestId && (
            <a
              href={`#inventory-${entity.guestId}`}
              onClick={() => dialog.current?.close()}
            >
              View machine services
            </a>
          )}
          {connections.length > 0 && (
            <ul aria-label="Related components">
              {connections.map((edge) => {
                const other = edge.from === selected ? edge.to : edge.from;
                return (
                  <li key={edge.from + "-" + edge.to}>
                    {diagram.entities[other].label}
                    {edge.label ? " · " + edge.label : ""}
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

  const reset = interactive && (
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
    <div className="diagram-viewer" data-diagram={diagram.title}>
      <div className="diagram-toolbar">
        {interactive && <span>Explore the topology</span>}
        <div>
          {reset}
          <button
            className="diagram-button"
            type="button"
            ref={expandButton}
            onClick={openDialog}
          >
            <Expand size={15} aria-hidden="true" /> Expand diagram
          </button>
        </div>
      </div>
      {interactive && (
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
                {item.guestId ? ` · ${item.guestId}` : ""}
              </option>
            ))}
          </select>
        </div>
      )}
      {playbackControls(false)}
      {renderCanvas(false)}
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
            {playbackControls(true)}
            {renderCanvas(true)}
            {selection}
          </>
        )}
      </dialog>
    </div>
  );
}
