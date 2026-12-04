import { useId } from "react";
import {
  Activity,
  Check,
  Cloud,
  Database,
  Fingerprint,
  GitPullRequest,
  Globe,
  Network,
  Router,
  Server,
  Shield,
  Terminal,
} from "lucide-react";
import { connectedIds, connectionPath, textLines } from "./model";
import type { Diagram, DiagramLayout, FlowStep, Kind } from "./model";

const icons = {
  internet: Globe,
  router: Router,
  switch: Network,
  server: Server,
  firewall: Shield,
  zone: Network,
  cloud: Cloud,
  database: Database,
  identity: Fingerprint,
  monitor: Activity,
  commit: GitPullRequest,
  check: Check,
  terminal: Terminal,
} satisfies Record<Kind, typeof Globe>;

interface PlotProps {
  diagram: Diagram;
  layout: DiagramLayout;
  selected?: string | null;
  onSelect?: (id: string) => void;
  step?: FlowStep;
  marker?: boolean;
  playbackKey?: string;
  onStepEnd?: () => void;
}

export function DiagramPlot({
  diagram,
  layout,
  selected = null,
  onSelect,
  step,
  marker,
  playbackKey,
  onStepEnd,
}: PlotProps) {
  const id = useId();
  const neighbors = connectedIds(diagram.edges, selected);

  return (
    <svg
      className="diagram-svg"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role={onSelect ? "group" : "img"}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
    >
      <title id={`${id}-title`}>{diagram.title}</title>
      <desc id={`${id}-description`}>{diagram.description}</desc>
      <defs>
        <pattern
          id={`${id}-grid`}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path d="M 16 0 H 0 V 16" className="diagram-grid-line" />
        </pattern>
        <linearGradient id={`${id}-panel`} x2="0" y2="1">
          <stop stopColor="#202a34" />
          <stop offset="1" stopColor="#141a21" />
        </linearGradient>
        <marker
          id={`${id}-arrow`}
          viewBox="0 0 8 8"
          refX="7.1"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M 1 1 L 6 4 L 1 7" className="diagram-arrow" />
        </marker>
      </defs>
      <rect
        width={layout.width}
        height={layout.height}
        fill={`url(#${id}-grid)`}
      />
      {layout.boundaries?.map(({ x, y, w, h, label, subtitle, tone }) => (
        <g key={`${x}-${y}`} className="diagram-boundary" data-tone={tone}>
          <rect x={x} y={y} width={w} height={h} rx="3" />
          {label && (
            <text x={x + 12} y={y + 23}>
              {label}
            </text>
          )}
          {subtitle && (
            <text x={x + w - 12} y={y + 23} textAnchor="end">
              {subtitle}
            </text>
          )}
        </g>
      ))}
      {diagram.edges.map((edge, index) => {
        const route = layout.routes[index];
        if (!route) return null;
        const d = connectionPath(route);
        const active = selected === edge.from || selected === edge.to;
        const link =
          step?.links.findIndex(
            ([from, to]) =>
              (from === edge.from && to === edge.to) ||
              (to === edge.from && from === edge.to),
          ) ?? -1;
        const reverse = link >= 0 && step?.links[link][0] !== edge.from;
        return (
          <g
            key={`${edge.from}-${edge.to}`}
            aria-hidden="true"
            className="diagram-connection"
            data-relation={edge.relation ?? "verified"}
            data-active={active || undefined}
            data-flow-step={link >= 0 || undefined}
            data-kind={edge.kind}
            data-dimmed={(!!selected && !active) || undefined}
          >
            <path
              d={d}
              className="diagram-line"
              markerEnd={
                edge.direction === "none" ? undefined : `url(#${id}-arrow)`
              }
            />
            {link >= 0 && marker && (
              <path
                key={playbackKey}
                d={reverse ? connectionPath(route.toReversed()) : d}
                className="diagram-trace"
                pathLength="100"
                onAnimationEnd={link === 0 ? onStepEnd : undefined}
              />
            )}
          </g>
        );
      })}

      {layout.labels?.map(({ edge: index, x, y, width }) => {
        const edge = diagram.edges[index];
        if (!edge?.label) return null;
        const lines = textLines(edge.label, width - 16, 12.5);
        const height = lines.length * 16 + 8;
        const active = selected === edge.from || selected === edge.to;
        return (
          <g
            key={"label-" + index}
            className="diagram-edge-label"
            aria-hidden="true"
            data-relation={edge.relation ?? "verified"}
            data-dimmed={(!!selected && !active) || undefined}
          >
            <rect
              x={x - width / 2}
              y={y - height / 2}
              width={width}
              height={height}
              rx="4"
            />
            <text x={x} textAnchor="middle">
              {lines.map((line, lineIndex) => (
                <tspan
                  key={lineIndex}
                  x={x}
                  y={y - height / 2 + 16 + lineIndex * 16}
                >
                  {line}{" "}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
      {Object.entries(layout.nodes).map(([key, { x, y, w, h }]) => {
        const entity = diagram.entities[key];
        if (!entity) return null;
        const Icon = icons[entity.kind];
        const compact = w < 190;
        const textX = compact ? 14 : 49;
        const textWidth = w - textX - 14;
        const labels = textLines(entity.label, textWidth, 16);
        // Dense mobile inventory cards show the name; full details remain selectable
        // and in the accessible transcript rather than overflowing the card.
        const subtitles =
          entity.subtitle && w >= 150
            ? textLines(entity.subtitle, textWidth, 13)
            : [];
        const textHeight =
          labels.length * 18 +
          (subtitles.length ? 5 + subtitles.length * 15 : 0);
        const startY = (h - textHeight) / 2 + 14;
        return (
          <g
            key={key}
            transform={`translate(${x} ${y})`}
            className="diagram-node"
            data-node-id={key}
            data-kind={entity.kind}
            data-selected={selected === key || undefined}
            data-adjacent={neighbors.has(key) || undefined}
            data-dimmed={(!!selected && !neighbors.has(key)) || undefined}
            role={onSelect ? "button" : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={
              onSelect
                ? [entity.label, entity.subtitle].filter(Boolean).join(" ")
                : undefined
            }
            aria-pressed={onSelect ? selected === key : undefined}
            onClick={onSelect ? () => onSelect(key) : undefined}
            onKeyDown={
              onSelect
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect(key);
                    }
                  }
                : undefined
            }
          >
            <rect width={w} height={h} rx="4" fill={`url(#${id}-panel)`} />
            {!compact && (
              <>
                <rect
                  x="9"
                  y={h / 2 - 13}
                  width="26"
                  height="26"
                  rx="3"
                  className="diagram-icon-frame"
                />
                <Icon
                  x={14}
                  y={h / 2 - 8}
                  size={16}
                  strokeWidth={1.5}
                  className="diagram-icon"
                  aria-hidden="true"
                />
              </>
            )}
            <text x={textX} className="diagram-label">
              {labels.map((line, index) => (
                <tspan key={"title-" + index} x={textX} y={startY + index * 18}>
                  {line}{" "}
                </tspan>
              ))}
              {subtitles.map((line, index) => (
                <tspan
                  key={"subtitle-" + index}
                  x={textX}
                  y={startY + labels.length * 18 + 5 + index * 15}
                  className="diagram-subtitle"
                >
                  {line}{" "}
                </tspan>
              ))}
            </text>
            {w >= 175 && (
              <path
                d={`M ${w - 16} 9 h 7 m -3.5 -3.5 v 7`}
                className="diagram-calibration"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
