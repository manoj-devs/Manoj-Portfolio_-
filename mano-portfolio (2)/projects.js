/* ==========================================================================
   projects.js — the single place to edit portfolio content.

   PROJECTS     Every card on the Projects page and the featured cards on Home
                are rendered from this array. To add a project, copy one object.
                - category:  "web" | "backend" | "automation" | "data"
                - featured:  true shows it on the Home page (first three are used)
                - github:    repository URL (leave "" to hide the button)
                - live:      live site URL (leave "" to hide the button)
                - screenshot: path such as "assets/screenshots/campusprint.png";
                              leave "" to show the placeholder box

   SKILL_GROUPS Grouped skills for the Toolbox page and the Home marquee.
   ========================================================================== */

const CATEGORY_LABELS = {
  all: "All",
  web: "Web",
  backend: "Backend",
  automation: "Automation",
  data: "Data",
};

const PROJECTS = [
  {
    id: "campusprint",
    title: "CampusPrint",
    category: "backend",
    description:
      "Online Xerox ordering and queue app for a print shop serving students, so orders are placed and tracked online instead of at the counter.",
    tech: ["Spring Boot", "MySQL", "Razorpay"],
    github: "https://github.com/buildwithbugs", // TODO: replace with the repository URL
    live: "",
    screenshot: "",
    featured: true,
  },
  {
    id: "kg-dmi-print",
    title: "KG Print and DMI Print",
    category: "web",
    description:
      "Live, zero-cost print-shop order websites for Anil Xerox at KG apartment and DMI college.",
    tech: ["GitHub Pages", "Supabase"],
    github: "https://github.com/buildwithbugs", // TODO: replace with the repository URL
    live: "", // TODO: add the live site URL
    screenshot: "",
    featured: true,
  },
  {
    id: "arms-monitor",
    title: "ARMS Monitor",
    category: "automation",
    description:
      "Selenium-based scraper that checks the university portal for new exam results and sends Telegram alerts.",
    tech: ["Python", "Selenium", "Telegram Bot API"],
    github: "https://github.com/buildwithbugs", // TODO: replace with the repository URL
    live: "",
    screenshot: "",
    featured: true,
  },
  {
    id: "credit-risk",
    title: "Credit Risk Capstone",
    category: "data",
    description:
      "Compares Monte Carlo and Markov Chain methods for loan default probability, with a desktop app to run the comparison.",
    tech: ["Python", "Tkinter", "MySQL"],
    github: "https://github.com/buildwithbugs", // TODO: replace with the repository URL
    live: "",
    screenshot: "",
    featured: false,
  },
  {
    id: "smart-campus",
    title: "Smart Campus Print Management System",
    category: "web",
    description:
      "Multi-page Bootstrap frontend with a PrintEase C++ backend demo.",
    tech: ["Bootstrap", "C++"],
    github: "https://github.com/buildwithbugs", // TODO: replace with the repository URL
    live: "",
    screenshot: "",
    featured: false,
  },
];

const SKILL_GROUPS = {
  Languages: ["Java", "Python", "C++"],
  Backend: ["Spring Boot"],
  Frontend: ["HTML", "CSS", "JavaScript"],
  Database: ["SQL / MySQL", "Supabase"],
  Tools: ["Selenium", "Git / GitHub", "VS Code"],
};
