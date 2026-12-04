export const profile = {
  name: "Tom Kapon",
  origin: "https://tom-portfolio-tau.vercel.app",
  github: "https://github.com/TomKapon",
  focus: "Software development, infrastructure & cybersecurity",
  introduction:
    "I spent nearly a decade developing software before moving into IT support in Switzerland. These days, I work with Linux, run my own infrastructure and keep building my skills in networking and cybersecurity.",
  about: [
    "I started in software development, building and maintaining C#/.NET applications with React and Angular. I worked with REST APIs, SQL and Git. Later, in IT support in Switzerland, my day-to-day work shifted to Windows, Microsoft 365, Active Directory, VPNs and troubleshooting.",
    "My homelab is where I get to work through the whole problem. I deploy Linux services, configure networks and investigate what happens when something stops working. Following a request from an application down to the network helps me connect what I learned as a developer with the systems that keep it running.",
    "Cybersecurity is where I’m taking that experience next. I’m working through the Junior Cybersecurity Analyst path on Hack The Box Academy alongside the practical work I do in the lab. My current focus is infrastructure security and DevSecOps, with longer-term interests in offensive security, vulnerability research and reverse engineering.",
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
      "Run my own Proxmox lab and work through Linux, routing, monitoring and service publishing problems.",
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
  "Writing and reviewing code",
  "Investigating infrastructure problems",
  "Researching and documenting decisions",
  "Drafting tests and checking results",
] as const;
