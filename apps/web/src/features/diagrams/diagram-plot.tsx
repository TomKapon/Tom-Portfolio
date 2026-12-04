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
import { connectedIds, connectionPath } from "./model";
import type { Diagram, DiagramLayout, Kind } from "./model";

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
}

export function DiagramPlot({
  diagram,
  layout,
  selected = null,
  onSelect,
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
            <text x={x + 12} y={y + 16}>
              {label}
            </text>
          )}
          {subtitle && (
            <text x={x + w - 12} y={y + 16} textAnchor="end">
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
        return (
          <g
            key={`${edge.from}-${edge.to}`}
            aria-hidden="true"
            className="diagram-connection"
            data-relation={edge.relation ?? "verified"}
            data-active={active || undefined}
            data-dimmed={(!!selected && !active) || undefined}
          >
            <path
              d={d}
              className="diagram-line"
              markerEnd={`url(#${id}-arrow)`}
            />
            {(edge.relation === undefined || edge.relation === "verified") && (
              <path d={d} className="diagram-trace" pathLength="100" />
            )}
          </g>
        );
      })}
      {Object.entries(layout.nodes).map(([key, { x, y, w, h }]) => {
        const entity = diagram.entities[key];
        if (!entity) return null;
        const Icon = icons[entity.kind];
        const baseline = entity.subtitle ? h / 2 - 2 : h / 2 + 5;
        return (
          <g
            key={key}
            transform={`translate(${x} ${y})`}
            className="diagram-node"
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
            <text x="44" y={baseline} className="diagram-label">
              {entity.label}
              {entity.subtitle && (
                <>
                  {" "}
                  <tspan x="44" y={baseline + 15} className="diagram-subtitle">
                    {entity.subtitle}
                  </tspan>
                </>
              )}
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
