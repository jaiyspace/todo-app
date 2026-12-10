"use client";

export function ThemeToggle() {
  function toggle() {
    const el = document.documentElement;
    const dark = el.dataset.theme
      ? el.dataset.theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    el.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  }
  return (
    <button type="button" className="btn btn-ghost theme-toggle" onClick={toggle} aria-label="Switch between light and dark mode" title="Light / dark mode">
      ◐
    </button>
  );
}
