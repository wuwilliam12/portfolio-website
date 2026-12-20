// Project content for detail pages
window.projects = {
  fitinnature: {
    title: "FitInNature",
    category: "Full-stack web application",
    image: "../assets/project-1.png",
    alt: "FitInNature web application screenshot",
    demo: { caption: "FitInNature park discovery preview" },
    summary: "National parks discovery and trip planning web app",
    overview: ["Search and filtering across scraped national park information", "Transportation and weather tools for trip planning"],
    contribution: [
      "Co-developed React frontend, Python services, and SQL-backed data",
      "Built search, sorting, pagination, and REST API features",
      "Added nearby transportation suggestions, weather checks, profiles, and saved events",
      "Added CI, unit tests, and documentation"
    ],
    technologies: ["React", "Python", "SQL", "REST API"],
    learning: ["Connected data collection, API design, and user workflows", "Full-stack feature integration for a discovery app"],
    links: []
  },
  "omnidirectional-robot": {
    title: "Omnidirectional transport robot",
    category: "Robotics · Team of three",
    image: "../assets/project-2.png",
    alt: "Omnidirectional transport robot",
    demo: { caption: "Omnidirectional transport robot prototype" },
    summary: "Omnidirectional transport robot for warehouse and hospital loads",
    overview: ["Indoor load-moving robot prototype", "Load-bearing chassis, two-speed transmission, and manual control"],
    contribution: [
      "Led a three-person team through design, construction, and programming",
      "Chassis designed for loads up to approximately 200 lb",
      "Developed C manual driving software and integrated robot hardware",
      "Helped develop the two-speed transmission"
    ],
    technologies: ["C", "Robotics", "Mechanical design", "Embedded systems"],
    learning: ["Coordinated software and mechanical decisions", "Prioritized reliability, load handling, and clear team ownership"],
    links: []
  },
  pintos: {
    title: "Pintos",
    category: "Operating systems",
    image: "../assets/project-3.png",
    alt: "Pintos operating system project",
    demo: { caption: "Pintos operating system project" },
    summary: "Educational operating system extensions: threads, virtual memory, and file systems",
    overview: ["Kernel and user-program extensions to an educational operating system", "Synchronization for concurrent operations"],
    contribution: [
      "Implemented shell, user program, and system call support",
      "Built thread and synchronization features with semaphores and locks",
      "Extended virtual memory and file system features"
    ],
    technologies: ["C", "Operating systems", "Virtual memory", "Synchronization"],
    learning: ["Connected operating system concepts to implementation", "Debugged across threads, memory, and file operations"],
    links: [{ label: "Pintos course information", href: "https://www.cs.utexas.edu/~ans/classes/cs439/projects/pintos/WWW/pintos.html" }]
  }
};
