/* Editable portfolio copy and project summaries.
 * window.portfolioContent is also the stable data source for future interactive scenes.
 * Elements marked with data-interactive-id can be addressed without relying on layout.
 */
window.portfolioContent = {
    site: { brand: "William Wu", documentTitle: "William Wu | Portfolio" },
    nav: { about: "About", projects: "Projects", contact: "Contact" },
    hero: {
        eyebrow: "Hello, I'm",
        name: "William Wu",
        role: "Computer Science @ UT Austin",
        intro: "I build useful software, explore systems, and bring ideas to life across web and hardware.",
        resumeLabel: "Download CV",
        resumeUrl: "./assets/william-wu-resume.pdf",
        projectsLabel: "Explore projects"
    },
    social: {
        linkedinAlt: "LinkedIn profile",
        linkedinUrl: "https://www.linkedin.com/in/william-wu12",
        githubAlt: "GitHub profile",
        githubUrl: "https://github.com/wuwilliam12"
    },
    projects: {
        eyebrow: "Selected work · built with purpose",
        title: "Projects",
        archiveLabel: "Explore the project archive",
        archiveUrl: "./projects/archive.html",
        archiveNote: "More robotics and systems work, with project details.",
        actionLabel: "View project",
        items: [
            {
                id: "fitinnature",
                title: "FitInNature",
                category: "Full-stack web application",
                image: "./assets/project-1.png",
                imageAlt: "FitInNature web application screenshot",
                highlights: [
                    "Co-developed a national parks discovery app using React, Python, and SQL",
                    "Built search, sorting, pagination, and a REST API",
                    "Added trip planning tools, profiles, saved events, CI, and unit tests"
                ],
                url: "./projects/fitinnature.html"
            },
            {
                id: "joy-of-pitching",
                title: "The Joy of Pitching",
                category: "Web application",
                url: "./projects/joy-of-pitching.html"
            },
            {
                id: "openhiot",
                title: "OpenHIoT",
                category: "IoT platform",
                url: "./projects/openhiot.html"
            }
        ]
    },
    about: {
        eyebrow: "A little more about me",
        title: "Beyond the résumé",
        intro: "I’m a Computer Science student at UT Austin who likes making useful things and learning how they work. I’m happiest when I can take an idea from sketch to something people can try, whether that means building a web app, working with hardware, or getting a system feature to behave.",
        cards: {
            interests: {
                title: "Outside of coding",
                items: ["Traditional and digital art", "Music", "Basketball, baseball, American football, and soccer", "Boxing and MMA"]
            },
            curiosity: {
                title: "Curious about",
                text: "Full-stack products, operating systems, robotics, and how software meets the real world."
            },
            current: {
                title: "Right now",
                text: "B.S. Computer Science at UT Austin · graduating May 2027"
            }
        }
    },
    contact: {
        eyebrow: "Get in Touch",
        title: "Contact Me",
        email: "wuwil1216@gmail.com",
        emailUrl: "mailto:wuwil1216@gmail.com",
        emailIconAlt: "Email",
        linkedinLabel: "LinkedIn",
        phone: "832-380-0682",
        phoneUrl: "tel:+18323800682",
        phoneIconAlt: "Phone"
    },
    footer: { copyright: "Copyright © William Wu. All Rights Reserved." }
};

(function renderPortfolioContent(content) {
    const valueAt = (path) => path.split(".").reduce((value, key) => value?.[key], content);

    document.querySelectorAll("[data-content]").forEach((element) => {
        const value = valueAt(element.dataset.content);
        if (value != null) element.textContent = value;
    });

    document.querySelectorAll("[data-href]").forEach((element) => {
        const value = valueAt(element.dataset.href);
        if (value != null) element.setAttribute("href", value);
    });

    document.querySelectorAll("[data-alt]").forEach((element) => {
        const value = valueAt(element.dataset.alt);
        if (value != null) element.setAttribute("alt", value);
    });

    document.title = content.site.documentTitle;

    document.querySelectorAll("[data-list]").forEach((list) => {
        const items = valueAt(list.dataset.list) || [];
        items.forEach((item, index) => {
            const entry = document.createElement("li");
            entry.textContent = item;
            entry.dataset.interactiveId = `${list.dataset.list.replaceAll(".", "-")}-${index + 1}`;
            list.append(entry);
        });
    });

    const grid = document.querySelector("#projects .projects-grid");
    if (!grid) return;
    const cards = document.createElement("div");
    cards.className = "about-containers";

    content.projects.items.forEach((project) => {
        const card = document.createElement("article");
        card.className = "details-container color-container project-card";
        card.dataset.projectId = project.id;
        card.dataset.interactiveId = `project-${project.id}`;

        if (project.image) {
            const media = document.createElement("div");
            media.className = "article-container";
            const image = document.createElement("img");
            image.className = "project-img";
            image.src = project.image;
            image.alt = project.imageAlt || project.title;
            media.append(image);
            card.append(media);
        }

        const title = document.createElement("h2");
        title.className = "project-title";
        title.textContent = project.title;
        title.dataset.interactiveId = `project-${project.id}-title`;
        card.append(title);

        const category = document.createElement("p");
        category.className = "project-desc project-format";
        category.textContent = project.category;
        category.dataset.interactiveId = `project-${project.id}-category`;
        card.append(category);

        if (project.highlights?.length) {
            const highlights = document.createElement("ul");
            highlights.className = "project-desc project-highlights";
            project.highlights.forEach((copy) => {
                const item = document.createElement("li");
                item.textContent = copy;
                highlights.append(item);
            });
            card.append(highlights);
        }

        const actions = document.createElement("div");
        actions.className = "btn-container";
        const link = document.createElement("a");
        link.className = "btn btn-color-2 project-btn";
        link.href = project.url;
        link.textContent = content.projects.actionLabel;
        link.setAttribute("aria-label", `${content.projects.actionLabel}: ${project.title}`);
        actions.append(link);
        card.append(actions);
        cards.append(card);
    });

    grid.replaceChildren(cards);
})(window.portfolioContent);
