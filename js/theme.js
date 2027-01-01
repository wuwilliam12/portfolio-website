const themeButtons = document.querySelectorAll(".theme-toggle");
let savedTheme = null;

try {
  savedTheme = localStorage.getItem("portfolio-theme");
} catch {
  savedTheme = null;
}
const initialTheme = savedTheme === "light" || savedTheme === "dark"
  ? savedTheme
  : document.documentElement.dataset.theme || "dark";

function setTheme(theme, emitChange = true) {
  const previousTheme = document.documentElement.dataset.theme || null;
  document.documentElement.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";

  themeButtons.forEach((button) => {
    button.textContent = `${nextTheme === "dark" ? "Dark" : "Light"} mode`;
    button.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  });

  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {}

  if (emitChange && previousTheme && previousTheme !== theme) {
    window.dispatchEvent(new CustomEvent("portfolio:themechange", {
      detail: { theme, previousTheme, duration: 900 }
    }));
  }
}

setTheme(initialTheme, false);

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  });
});
