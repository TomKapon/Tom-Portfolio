import { DiagramControls } from "./diagram-controls";
import { DiagramPlot } from "./diagram-plot";
import { relationLabels } from "./model";
import type { Diagram, DiagramLayout } from "./model";

export function DiagramFigure({
  diagram,
  layout,
  mobile,
  interactive = false,
  note,
}: {
  diagram: Diagram;
  layout: DiagramLayout;
  mobile?: DiagramLayout;
  interactive?: boolean;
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
      {interactive ? (
        <DiagramControls diagram={diagram} layout={layout} />
      ) : mobile ? (
        <>
          <div className="diagram-desktop">
            <DiagramPlot diagram={diagram} layout={layout} />
          </div>
          <div className="diagram-mobile">
            <DiagramPlot diagram={diagram} layout={mobile} />
          </div>
        </>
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
