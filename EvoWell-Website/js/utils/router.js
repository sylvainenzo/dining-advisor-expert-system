// Minimal hash-based router — works from a plain static file server, no build step.
const routes = [];
let appEl = null;
let notFoundRender = () => document.createElement("div");
let onNavigate = () => {};

export function registerRoute(pattern, render) {
  const paramNames = [];
  const regexStr = pattern
    .replace(/\/:([^/]+)/g, (_, name) => {
      paramNames.push(name);
      return "/([^/]+)";
    })
    .replace(/\//g, "\\/");
  routes.push({ pattern, regex: new RegExp(`^${regexStr}$`), paramNames, render });
}

export function setNotFound(render) {
  notFoundRender = render;
}
export function setOnNavigate(fn) {
  onNavigate = fn;
}

export function navigate(path) {
  if (location.hash.slice(1) === path) {
    renderCurrent();
  } else {
    location.hash = path;
  }
}

export function currentPath() {
  const raw = location.hash.slice(1) || "/";
  return raw.split("?")[0];
}

export function currentQuery() {
  const q = location.hash.split("?")[1];
  return new URLSearchParams(q || "");
}

function matchRoute(path) {
  for (const r of routes) {
    const m = path.match(r.regex);
    if (m) {
      const params = {};
      r.paramNames.forEach((name, i) => (params[name] = decodeURIComponent(m[i + 1])));
      return { render: r.render, params };
    }
  }
  return null;
}

async function renderCurrent() {
  const path = currentPath();
  const match = matchRoute(path);
  appEl.innerHTML = "";
  window.scrollTo(0, 0);
  try {
    if (match) {
      await match.render(appEl, match.params, currentQuery());
    } else {
      await notFoundRender(appEl);
    }
  } catch (err) {
    console.error("Render error:", err);
    appEl.innerHTML = `<div class="container section"><div class="empty-state"><div class="es-icon">⚠️</div><h3>Something went wrong</h3><p>${err.message}</p></div></div>`;
  }
  onNavigate(path);
}

export function initRouter(mountEl) {
  appEl = mountEl;
  window.addEventListener("hashchange", renderCurrent);
  if (!location.hash) location.hash = "#/";
  renderCurrent();
}
