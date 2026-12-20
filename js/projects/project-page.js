const slug = document.body.dataset.project;
const project = window.projects[slug];
const root = document.querySelector("#project-content");

if (!project) {
  root.innerHTML = '<p>Project not found. <a href="../index.html#projects">Return to projects</a>.</p>';
} else {
  document.title = `${project.title} | William Wu`;
  const list = (items) => items.map((item) => `<li>${item}</li>`).join("");
  const links = project.links.map((link) => `<a class="btn btn-color-2" href="${link.href}" target="_blank" rel="noreferrer">${link.label}</a>`).join("");
  const demo = project.demo || {};
  const demoMedia = demo.embedUrl
    ? `<div class="project-demo-frame"><iframe src="${demo.embedUrl}" title="${project.title} demo" loading="lazy" allowfullscreen></iframe></div>`
    : demo.videoUrl
      ? `<video class="project-demo-video" controls preload="metadata" poster="${project.image}"><source src="${demo.videoUrl}">Your browser does not support embedded video.</video>`
      : `<img class="project-demo-image" src="${project.image}" alt="${project.alt}">`;
  const demoLink = demo.liveUrl
    ? `<a class="btn btn-color-1" href="${demo.liveUrl}" target="_blank" rel="noreferrer">Open live demo</a>`
    : "";
  root.innerHTML = `
    <a class="project-detail-back" href="../index.html#projects">← All projects</a>
    <header class="project-detail-header">
      <p class="section__text__p1">${project.category}</p>
      <h1 class="title">${project.title}</h1>
      <p class="project-detail-lede">${project.summary}</p>
      <ul class="project-tags">${list(project.technologies)}</ul>
    </header>
    <section class="project-demo">
      <div class="project-demo-heading"><div><p class="section__text__p1">See it in action</p><h2>Demo &amp; preview</h2><p>${demo.caption || "Project visual preview."}</p></div>${demoLink}</div>
      ${demoMedia}
    </section>
    <div class="project-detail-grid">
      <div>
        <section class="project-detail-section"><h2>Project overview</h2><ul>${list(project.overview)}</ul></section>
        <section class="project-detail-section"><h2>My contributions</h2><ul>${list(project.contribution)}</ul></section>
        <section class="project-detail-section"><h2>What I learned</h2><ul>${list(project.learning)}</ul></section>
      </div>
      ${project.links.length ? `<aside class="project-detail-aside"><h2>Project links</h2><div class="btn-container project-detail-links">${links}</div></aside>` : ""}
    </div>`;
}
