import { DiagramControls } from "./diagram-controls";
import { DiagramPlot } from "./diagram-plot";
import { relationLabels } from "./model";
import type { Diagram, DiagramLayout } from "./model";

export function DiagramFigure({
  diagram,
  layout,
  mobile,
  interactive = false,
  inventoryLinks = false,
  note,
}: {
  diagram: Diagram;
  layout: DiagramLayout;
  mobile?: DiagramLayout;
  interactive?: boolean;
  inventoryLinks?: boolean;
  note?: string;
}) {
  const relations = [
    ...new Set(diagram.edges.map((edge) => edge.relation ?? "verified")),
  ];
  return (
    <figure className="diagram-figure">
      <figcaption className="diagram-caption">
        <span>{diagram.title}</span>
        {note && <span>{note}</span>}
      </figcaption>
      {interactive || diagram.flows?.length ? (
        <DiagramControls
          diagram={diagram}
          layout={layout}
          mobile={mobile}
          interactive={interactive}
          inventoryLinks={inventoryLinks}
        />
      ) : mobile ? (
        <div
          className="diagram-responsive"
          data-wide={
            layout.width > 1000
              ? "large"
              : layout.width > 840
                ? "medium"
                : "small"
          }
        >
          <div className="diagram-desktop">
            <DiagramPlot diagram={diagram} layout={layout} />
          </div>
          <div className="diagram-mobile">
            <DiagramPlot diagram={diagram} layout={mobile} />
          </div>
        </div>
      ) : (
        <div
          className="diagram-scroll"
          tabIndex={0}
          role="region"
          aria-label={`Scrollable ${diagram.title.toLowerCase()} diagram`}
        >
          <DiagramPlot diagram={diagram} layout={layout} />
        </div>
      )}
      {relations.length > 1 && (
        <ul className="diagram-legend" aria-label="Connection legend">
          {relations.map((relation) => (
            <li key={relation}>
              <span data-relation={relation} />
              {relationLabels[relation]}
            </li>
          ))}
        </ul>
      )}
      <details className="diagram-transcript">
        <summary>Read diagram description</summary>
        <p>{diagram.description}</p>
        <ul className="diagram-relationships">
          {diagram.edges.map((edge) => (
            <li key={edge.from + "-" + edge.to}>
              <strong>{diagram.entities[edge.from].label}</strong> —{" "}
              {edge.label ?? relationLabels[edge.relation ?? "verified"]} —{" "}
              {diagram.entities[edge.to].label}.
            </li>
          ))}
        </ul>
        {interactive && (
          <dl>
            {Object.entries(diagram.entities).map(([key, entity]) => (
              <div key={key}>
                <dt>{entity.label}</dt>
                <dd>{entity.detail}</dd>
              </div>
            ))}
          </dl>
        )}
      </details>
    </figure>
  );
}
