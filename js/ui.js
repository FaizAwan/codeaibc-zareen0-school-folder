/* ui.js — tiny DOM helpers, modal forms, toasts, generic table renderer. */
"use strict";

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v; // only trusted, app-built strings
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null) el.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(c));
  }
  return el;
}

function money(n) { return "₦" + Number(n || 0).toLocaleString(); }

function toast(msg, type = "ok") {
  const t = h("div", { class: "toast" + (type === "error" ? " error" : ""), role: "status" }, msg);
  document.getElementById("toastRoot").append(t);
  setTimeout(() => t.remove(), 3200);
}

/* ---- modal ---- */
function openModal(title, bodyEl) {
  const root = document.getElementById("modalRoot");
  const scrim = document.getElementById("scrim");
  root.innerHTML = "";
  const close = () => { root.hidden = true; scrim.hidden = true; root.innerHTML = ""; };
  const modal = h("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-label": title },
    h("div", { class: "modal-head" }, h("h2", {}, title),
      h("button", { class: "icon-btn", "aria-label": "Close dialog", onclick: close },
        h("svg", { viewBox: "0 0 24 24" }, h("path", { d: "M6 6l12 12M18 6L6 18" })))), bodyEl);
  root.append(modal);
  root.hidden = false; scrim.hidden = false;
  scrim.onclick = close;
  const first = modal.querySelector("input, select, textarea, button");
  if (first) first.focus();
  return close;
}

/* form modal: fields = [{name,label,type,options?,required?}], values = existing record.
   Select and number values are coerced to numbers so IDs and scores compare consistently. */
function formModal({ title, fields, values = {}, onSave }) {
  const form = h("form", { class: "form-grid" });
  const inputs = {};
  for (const f of fields) {
    const id = "f_" + f.name;
    let input;
    if (f.type === "select") {
      input = h("select", { id, name: f.name });
      for (const opt of (typeof f.options === "function" ? f.options() : f.options)) {
        input.append(h("option", { value: opt.value }, opt.label));
      }
    } else if (f.type === "textarea") {
      input = h("textarea", { id, name: f.name });
    } else {
      input = h("input", { id, name: f.name, type: f.type || "text" });
    }
    if (values[f.name] !== undefined && values[f.name] !== null) input.value = values[f.name];
    inputs[f.name] = input;
    form.append(h("div", { class: "field" }, h("label", { for: id }, f.label), input));
  }
  const err = h("p", { class: "err", role: "alert" });
  const close = openModal(title, h("div", {},
    form, err,
    h("div", { class: "modal-actions" },
      h("button", { type: "button", class: "btn btn-ghost", onclick: () => close() }, "Cancel"),
      h("button", { type: "submit", class: "btn" }, "Save"))));
  form.addEventListener("submit", e => {
    e.preventDefault();
    const rec = {};
    for (const f of fields) {
      let v = inputs[f.name].value.trim();
      if (f.type === "select" || f.type === "number") v = Number(v);
      rec[f.name] = v;
    }
    if (fields.some(f => f.required && (rec[f.name] === "" || rec[f.name] === null || (f.type === "number" && isNaN(rec[f.name]))))) {
      err.textContent = "Please fill the required fields.";
      return;
    }
    onSave(rec);
    close();
  });
}

function confirmDialog(message, onYes) {
  const close = openModal("Please confirm", h("div", {},
    h("p", {}, message),
    h("div", { class: "modal-actions" },
      h("button", { type: "button", class: "btn btn-ghost", onclick: () => close() }, "Cancel"),
      h("button", { type: "button", class: "btn btn-danger", onclick: () => { close(); onYes(); } }, "Delete"))));
}

/* ---- generic table ----
   getRows(): function returning the current rows (called on every draw so the
   table stays fresh after inserts/updates/deletes). */
function renderTable({ columns, getRows, searchPlaceholder, onAdd, onEdit, onDelete, addLabel }) {
  const term = h("input", { type: "search", placeholder: searchPlaceholder || "Search…", "aria-label": "Search records" });
  const tbody = h("tbody");
  const count = h("p", { class: "panel-sub" });

  function draw() {
    const rows = getRows();
    const q = term.value.trim().toLowerCase();
    const list = q ? rows.filter(r => columns.some(c => String(r[c.key] ?? "").toLowerCase().includes(q))) : rows;
    tbody.innerHTML = "";
    count.textContent = list.length + (list.length === 1 ? " record" : " records");
    if (!list.length) {
      tbody.append(h("tr", {}, h("td", { colspan: String(columns.length + 1) }, h("div", { class: "empty" }, "No records found."))));
      return;
    }
    for (const r of list) {
      const tds = columns.map(c => h("td", {}, c.format ? c.format(r) : (r[c.key] ?? "—")));
      const actions = h("td", {}, h("div", { class: "cell-actions" },
        onEdit && h("button", { class: "icon-btn", "aria-label": "Edit record", onclick: () => onEdit(r) },
          h("svg", { viewBox: "0 0 24 24" }, h("path", { d: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" }))),
        onDelete && h("button", { class: "icon-btn", "aria-label": "Delete record", onclick: () =>
          confirmDialog("Delete this record? This cannot be undone.", () => { onDelete(r); draw(); toast("Record deleted"); }) },
          h("svg", { viewBox: "0 0 24 24" }, h("path", { d: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" })))));
      tbody.append(h("tr", {}, ...tds, actions));
    }
  }
  term.addEventListener("input", draw);

  const panel = h("div", { class: "panel" },
    h("div", { class: "toolbar" },
      h("div", { class: "search-box" },
        h("svg", { viewBox: "0 0 24 24" }, h("circle", { cx: "11", cy: "11", r: "7" }), h("path", { d: "M21 21l-4.3-4.3" })),
        term),
      onAdd && h("button", { class: "btn", onclick: onAdd }, addLabel || "Add record")),
    h("div", { class: "table-wrap" },
      h("table", {},
        h("thead", {}, h("tr", {},
          ...columns.map(c => h("th", { scope: "col" }, c.label)),
          h("th", { scope: "col" }, "Actions"))),
        tbody)),
    count);
  draw();
  return panel;
}