export const profile = {
  name: "Tom Kapon",
  origin: "https://tom-portfolio-tau.vercel.app",
  github: "https://github.com/TomKapon",
  introduction:
    "I spent about a decade developing software, then worked in IT support in Switzerland. Today I build and run my own Linux infrastructure as I develop my skills in networking, cybersecurity and AI-assisted engineering.",
  about: [
    "My background is in C# and .NET development. I built and maintained applications with React and Angular and worked with REST APIs, SQL and Git. In Switzerland, I moved into IT support, where I worked on Windows, Microsoft 365, Active Directory, VPNs and network troubleshooting.",
    "Running my own infrastructure gives me a place to follow a problem from the application down to the network. I work with Linux, virtualization, routing, service publishing and monitoring. I’m developing a specialization in infrastructure security and DevSecOps, with longer-term interests in offensive security, vulnerability research and reverse engineering.",
    "I’m working through the Junior Cybersecurity Analyst path on Hack The Box Academy. It’s part of my current training alongside the practical work I do in the lab.",
  ],
};

export const professionalPath = [
  {
    period: "2012–2022",
    title: "Software development",
    description:
      "Built and maintained C#/.NET applications with React and Angular.",
  },
  {
    period: "2022–2026",
    title: "IT support",
    description:
      "Supported Windows systems and investigated software, connectivity and network incidents in Switzerland.",
  },
  {
    period: "Hands-on practice",
    title: "Infrastructure engineering",
    description:
      "Run a Proxmox homelab to practise Linux administration, routing, monitoring and service publishing.",
  },
  {
    period: "In progress",
    title: "Cybersecurity training",
    description:
      "Working through the Junior Cybersecurity Analyst path on Hack The Box Academy.",
  },
] as const;

export const experience = [
  {
    employer: "Independent · Switzerland",
    role: "Independent IT Support",
    period: "Jul 2024 – Jun 2026",
    description: "Troubleshot workstation, software and connectivity issues.",
  },
  {
    employer: "Performance Automobiles · Bussigny",
    role: "IT Consultant",
    period: "Jul 2023 – Jun 2024",
    description:
      "Supported Windows and Microsoft 365 and investigated email and network incidents.",
  },
  {
    employer: "La Poste · Switzerland",
    role: "IT Support Specialist",
    period: "Mar 2022 – Jul 2023",
    description:
      "Provided L1/L2 support for Active Directory, VPN and business applications and documented and tracked incidents.",
  },
  {
    employer: "Atlas",
    role: "Full-stack .NET / React Developer",
    period: "Jul 2020 – Feb 2022",
    description: "Developed, maintained and tested applications.",
  },
  {
    employer: "Independent",
    role: "Full-stack .NET / React Developer",
    period: "Feb 2017 – Mar 2020",
    description: "Developed software with C#/.NET and React.",
  },
  {
    employer: "Helasoft",
    role: "Full-stack .NET / Angular Developer",
    period: "Jul 2012 – Dec 2016",
    description: "Developed software with C#/.NET and Angular.",
  },
] as const;

export const aiApplications = [
  "Software development and refactoring",
  "Infrastructure analysis and troubleshooting",
  "Technical research and documentation",
  "Automated verification",
] as const;
