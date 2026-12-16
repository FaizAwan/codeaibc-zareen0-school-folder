/* app.js — hash router, sidebar navigation, role filter, mobile drawer. */
"use strict";

const NAV_ICONS = {
  dashboard: "M3 12h4l3 8 4-16 3 8h4",
  students: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 4-6 8-6s8 2 8 6",
  parents: "M8 21v-5a4 4 0 0 1 8 0v5M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 21c0-3 3-5 6-5",
  admissions: "M12 5v14M5 12h14",
  teachers: "M12 3 2 8l10 5 10-5-10-5ZM6 10.5V15c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5",
  classes: "M4 5h16v14H4zM4 10h16M9 5v14",
  subjects: "M5 4h11l3 3v13H5zM8 9h8M8 13h8",
  homework: "M8 3h9l4 4v14H8zM12 9l-2 4h3l-2 4",
  exams: "M6 3h9l4 4v14H6zM9 12h7M9 16h5",
  marks: "M5 20V9M10 20V4M15 20v-7M20 20v-11",
  results: "M7 3h7l5 5v13H7zM14 3v5h5",
  attendance: "M9 12l2 2 4-4M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7Z",
  staffAttendance: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 11l2 2 4-4",
  feeStructures: "M12 2v20M17 6H9.5a2.5 2.5 0 0 0 0 5h5a2.5 2.5 0 0 1 0 5H6",
  challans: "M6 3h9l4 4v14H6zM9 13h7M9 17h5",
  payments: "M3 7h18v12H3zM3 11h18M7 15h4",
  scholarships: "M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8Z",
  books: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4ZM5 4v14",
  routes: "M4 16c3 0 3-8 8-8s5 8 8 8M4 16a2 2 0 1 0 0 .01M20 16a2 2 0 1 0 0 .01"
};

let currentRole = "admin";

function buildNav() {
  const nav = document.getElementById("nav");
  nav.innerHTML = "";
  for (const [group, ids] of NAV_GROUPS) {
    const visible = ids.filter(id => MODULES[id].roles.includes(currentRole));
    if (!visible.length) continue;
    nav.append(h("p", { class: "nav-group" }, group));
    for (const id of visible) {
      const m = MODULES[id];
      nav.append(h("a", { class: "nav-link", href: "#/" + id, "data-route": id },
        h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, h("path", { d: NAV_ICONS[id] || NAV_ICONS.dashboard })),
        m.title));
    }
  }
  markActive();
}

function markActive() {
  const route = (location.hash.replace(/^#\//, "") || "dashboard");
  document.querySelectorAll(".nav-link").forEach(a => {
    if (a.dataset.route === route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function route() {
  const id = (location.hash.replace(/^#\//, "") || "dashboard");
  const mod = MODULES[id] || MODULES.dashboard;
  if (!mod.roles.includes(currentRole)) { location.hash = "#/dashboard"; return; }
  document.getElementById("pageTitle").textContent = mod.title;
  const view = document.getElementById("view");
  view.innerHTML = "";
  mod.render(view);
  view.focus();
  markActive();
  closeSidebar();
}

function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("scrim").hidden = true;
  document.getElementById("menuBtn").setAttribute("aria-expanded", "false");
}

document.getElementById("menuBtn").addEventListener("click", () => {
  const sb = document.getElementById("sidebar");
  const open = sb.classList.toggle("open");
  document.getElementById("scrim").hidden = !open;
  document.getElementById("menuBtn").setAttribute("aria-expanded", String(open));
});
document.getElementById("scrim").addEventListener("click", closeSidebar);
document.getElementById("roleSelect").addEventListener("change", e => {
  currentRole = e.target.value;
  buildNav();
  route();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeSidebar();
});

buildNav();
window.addEventListener("hashchange", route);
route();