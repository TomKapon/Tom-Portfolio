import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { inventory } from "../features/diagrams/infrastructure";

function EditorialLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className: string;
}) {
  const external = href.startsWith("https://") || href.startsWith("mailto:");
  const Icon = external
    ? ArrowUpRight
    : href === "#top"
      ? ArrowUp
      : href.startsWith("#")
        ? ArrowDown
        : ArrowRight;
  const content = (
    <>
      {children}
      <Icon size={15} aria-hidden="true" />
    </>
  );
  return external || href.startsWith("#") ? (
    <a className={className} href={href}>
      {content}
    </a>
  ) : (
    <Link className={className} href={href}>
      {content}
    </Link>
  );
}

type EditorialLinkProps = { href: string; children: ReactNode };

export function TextLink(props: EditorialLinkProps) {
  return <EditorialLink {...props} className="text-link" />;
}

export function PrimaryLink(props: EditorialLinkProps) {
  return <EditorialLink {...props} className="button button--primary" />;
}

export function SecondaryLink(props: EditorialLinkProps) {
  return <EditorialLink {...props} className="button button--secondary" />;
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
