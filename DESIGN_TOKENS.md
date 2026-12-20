# Styling and themes

The shared design tokens live at the top of `css/theme.css` in `:root`. Change those values to update the site palette, font, common spacing, content width, borders, and corner radii. Component styles in `css/style.css` and `css/project.css` use shared tokens; use `var(--token-name)` when adding new styles instead of one-off color values.

The active dark palette is applied with `data-theme="dark"` on the opening `<html>` tag across the homepage and project pages. An alternate light palette can be enabled with `data-theme="light"`. The same shared stylesheet is loaded by the homepage and project detail pages.

Common tokens include:

- `--color-page`, `--color-surface`, `--color-text`, `--color-muted`, and `--color-accent`
- `--font-body`, `--font-size-body`, and `--font-size-heading`
- `--space-1` through `--space-4` and `--space-section`
- `--content-width`, `--radius-card`, `--radius-panel`, and `--border-width`

Styles are split by role: `css/theme.css` contains theme tokens, `css/style.css` contains shared layout and components, `css/project.css` contains project detail components, `css/mediaqueries.css` contains responsive layout rules, and `css/interactions.css` contains motion and hover/focus states.
