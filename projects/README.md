# Adding a project

1. Add a project object to `../js/projects/data.js`. Use a URL-safe slug as its key and fill in the title, category, image, demo caption, summary, overview, contributions, technologies, learning, and links.
2. Duplicate one of the small project HTML files and set `data-project` to the new slug. Keep the `../js/projects/data.js` and `../js/projects/project-page.js` script references in place.
3. Add a card to the Projects section in `index.html` that links to the new HTML page.

The shared `../js/projects/project-page.js` template renders the demo preview, overview, contributions, technology tags, learning notes, and optional project links from `../js/projects/data.js`. For the demo, set `demo.liveUrl` for a live site, `demo.videoUrl` for a video recording, or `demo.embedUrl` for an embeddable demo. When none is set, the project image is shown as a preview.
