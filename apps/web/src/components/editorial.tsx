import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { inventory } from "../features/diagrams/infrastructure";

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className="text-link" href={href}>
      {children}
      <ArrowUpRight size={15} aria-hidden="true" />
    </Link>
  );
}

export function PrimaryLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link className="button button--primary" href={href}>
      {children}
      <ArrowDown size={14} aria-hidden="true" />
    </Link>
  );
}

export function Metrics({ className = "" }: { className?: string }) {
  return (
    <dl className={`metrics ${className}`}>
      {inventory.map(([value, label]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Tags({ technologies }: { technologies: readonly string[] }) {
  return (
    <ul className="tags" aria-label="Technologies">
      {technologies.map((technology) => (
        <li key={technology}>{technology}</li>
      ))}
    </ul>
  );
}
