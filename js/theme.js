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

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";

  themeButtons.forEach((button) => {
    button.textContent = `${nextTheme === "dark" ? "Dark" : "Light"} mode`;
    button.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  });

  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {}
}

setTheme(initialTheme);

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  });
});
