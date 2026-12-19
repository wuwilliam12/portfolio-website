// Add a project here, then create a small page that loads project.html with its slug.
// Keep project facts specific to your own work; the detail page renders these fields.
window.projects = {
  fitinnature: {
    title: "FitInNature",
    category: "Full-stack web application",
    image: "../assets/project-1.png",
    alt: "FitInNature web application screenshot",
    demo: { caption: "Preview of the FitInNature park discovery experience." },
    summary: "A data-driven web app for discovering national parks and planning visits.",
    overview: "FitInNature brings park discovery and trip planning into one place. The application combines scraped park information with search, filtering, and tools that help visitors plan around transportation and weather.",
    contribution: [
      "Co-developed the application with a React frontend, Python services, and SQL-backed data.",
      "Built search and sorting, pagination, and REST API functionality.",
      "Contributed nearby transportation suggestions, weather checks, user profiles, and saved events.",
      "Supported the project with CI, unit tests, and documentation."
    ],
    technologies: ["React", "Python", "SQL", "REST API"],
    learning: "This project brought together data collection, API design, and user-facing workflows. It gave me experience connecting several parts of a full-stack application into a coherent discovery experience.",
    links: []
  },
  "omnidirectional-robot": {
    title: "Omnidirectional transport robot",
    category: "Robotics · Team of three",
    image: "../assets/project-2.png",
    alt: "Omnidirectional transport robot",
    demo: { caption: "Visual preview of the omnidirectional transport robot prototype." },
    summary: "A mobile robot proof of concept for moving loads in warehouses and hospitals.",
    overview: "Our team designed and built an omnidirectional robot intended to maneuver loads through constrained indoor spaces. The prototype focused on a load-bearing chassis, a two-speed transmission, and manual control.",
    contribution: [
      "Led a three-person team through design, construction, and programming.",
      "Worked on a chassis designed to carry loads up to approximately 200 lb.",
      "Developed manual driving software in C and integrated it with the robot hardware.",
      "Helped develop the two-speed transmission as part of the proof of concept."
    ],
    technologies: ["C", "Robotics", "Mechanical design", "Embedded systems"],
    learning: "The project required coordinating software and mechanical decisions as one system. Testing a physical prototype made reliability, load handling, and clear team ownership central to the work.",
    links: []
  },
  pintos: {
    title: "Pintos",
    category: "Operating systems",
    image: "../assets/project-3.png",
    alt: "Pintos operating system project",
    demo: { caption: "Visual preview of the Pintos operating system project." },
    summary: "Extensions to an educational operating system, from threads to virtual memory and file systems.",
    overview: "Pintos is an educational operating system used to explore core OS concepts by implementing them. My work extended the system across kernel and user-program features, with synchronization used to coordinate concurrent operations.",
    contribution: [
      "Implemented a shell and support for user programs and system calls.",
      "Worked on threads, synchronization primitives, and coordination with semaphores and locks.",
      "Extended virtual memory and file system functionality."
    ],
    technologies: ["C", "Operating systems", "Virtual memory", "Synchronization"],
    learning: "Pintos helped me understand how operating system abstractions connect to implementation details. Debugging across threads, memory, and file operations reinforced the importance of invariants and careful testing.",
    links: [{ label: "Pintos course information", href: "https://www.cs.utexas.edu/~ans/classes/cs439/projects/pintos/WWW/pintos.html" }]
  }
};
