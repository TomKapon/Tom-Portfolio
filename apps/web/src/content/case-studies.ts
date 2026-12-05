import type { ProjectSlug } from "@portfolio/content";
import { deliveryCopy, dnsTitle, labIntroduction } from "./portfolio-copy";

interface CaseStudy {
  heading: string;
  introduction: readonly string[];
  sections: { title: string; paragraphs: readonly string[] }[];
}

export const caseStudies: Record<ProjectSlug, CaseStudy> = {
  "infrastructure-security-homelab": {
    heading: "Why I run the lab",
    introduction: labIntroduction,
    sections: [],
  },
  "portfolio-ci-cd-testing": {
    heading: "Build, checks and deployment",
    introduction: deliveryCopy,
    sections: [],
  },
  "platform-incident-lab": {
    heading: "An earlier Python learning project.",
    introduction: [
      "I used this project to practise Python, object-oriented design and Git with infrastructure problems as the starting point. The project is paused while I prioritise Hack The Box Academy.",
    ],
    sections: [],
  },
};

type DnsParagraph = readonly [string, ...(string | { code: string })[]];

export const dnsCaseStudy = {
  title: dnsTitle,
  accountDate: "28 July 2026",
  sections: [
    {
      title: "The problem",
      paragraphs: [
        [
          "I was testing services in my homelab. The web services on a Linux server responded, but queries from my workstation to the server’s test DNS service timed out.",
        ],
        [
          "DNS was supposed to return the address associated with an internal lab hostname. Instead, the queries received no answer.",
        ],
      ],
    },
    {
      title: "What I checked",
      paragraphs: [
        [
          "I used ",
          { code: "dig" },
          " to query the DNS service. The recorded UDP queries timed out twice while the web services were responding.",
        ],
        [
          "That gave me a specific service and its firewall access to investigate.",
        ],
      ],
    },
    {
      title: "What I changed",
      paragraphs: [
        [
          "I added a UDP firewall pass rule, then repeated the query to the DNS service’s configured listening port. The response contained the expected address.",
        ],
        [
          "I then added the corresponding TCP permission and tested again using ",
          { code: "dig +tcp" },
          ".",
        ],
      ],
    },
    {
      title: "How I verified the result",
      paragraphs: [
        [
          "The UDP and TCP queries both returned ",
          { code: "NOERROR" },
          " and the expected A-record address. This confirmed that the DNS service answered over both transports after the firewall changes.",
        ],
      ],
    },
    {
      title: "What this shows",
      paragraphs: [
        [
          "I used service-specific checks and repeated the queries after changing the firewall permissions so I could verify the result.",
        ],
      ],
    },
  ] satisfies { title: string; paragraphs: readonly DnsParagraph[] }[],
  scope:
    "The retained account identifies the permissions I added and the responses I observed. The exact filtering device and full rule configuration are unknown.",
};

// A verified, completed production release example, not a live status badge.
export const releaseEvidence = {
  revision: "3fbd960da454fac01bd718dab44299bb593b84ef",
  date: "4 December 2026",
  production: "47401706038",
} as const;
