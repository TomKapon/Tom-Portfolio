export const profile = {
  name: "Tom Kapon",
  origin: "https://kapon-myportfolio.com",
  github: "https://github.com/TomKapon",
  repository: "https://github.com/TomKapon/Tom-Portfolio",
};

export const publicLinks: { contact?: string; cv?: string } = {};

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
