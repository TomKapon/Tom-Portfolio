/** Entries are published only after evidence, public links and disclosure boundaries are reviewed. */
export interface ResearchNote {
  slug: string;
  title: string;
  summary: string;
  publishedOn: `${number}-${number}-${number}`;
  kind: "technical-note" | "research" | "responsible-disclosure";
  paragraphs: readonly string[];
  sources: readonly { title: string; url: `https://${string}` }[];
}

export const researchNotes: readonly ResearchNote[] = [];
