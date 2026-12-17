/* pages.js — module definitions (generic CRUD configs) plus bespoke screens: dashboard, timetable, results. */
"use strict";

const classOpts = () => all("classes").map(c => ({ value: c.id, label: c.name }));
const studentOpts = () => all("students").map(s => ({ value: s.id, label: s.name }));
const teacherOpts = () => all("teachers").map(t => ({ value: t.id, label: t.name }));
const parentOpts = () => all("parents").map(p => ({ value: p.id, label: p.name }));
const examOpts = () => all("exams").map(e => ({ value: e.id, label: e.name + " (" + (find("classes", e.classId) || {}).name + ")" }));
const challanOpts = () => all("challans").map(c => ({ value: c.id, label: "#" + c.id + " — " + (find("students", c.studentId) || {}).name }));
const nameOf = (key, id) => (find(key, id) || {}).name || "—";
const statusBadge = v => h("span", { class: "badge " + (v === "present" || v === "paid" || v === "approved" || v === "active" ? "ok" : v === "pending" || v === "partial" || v === "late" ? "warn" : v === "leave" ? "" : "bad") }, v);

/* Generic CRUD module factory */
function crudModule(key, title, columns, fields, roles) {
  return {
    title, roles,
    render(view) {
      const refresh = () => {
        view.innerHTML = "";
        view.append(h("h1", {}, title),
          h("p", { class: "panel-sub", style: "margin-bottom:16px" }, "Demo data — saved in this browser only."),
          renderTable({
            columns,
            getRows: () => all(key),
            onAdd: () => formModal({ title: "Add " + title.replace(/s$/, ""), fields, onSave: rec => { insert(key, rec); refresh(); toast("Record added"); } }),
            onEdit: r => formModal({ title: "Edit record", fields, values: r, onSave: rec => { update(key, r.id, rec); refresh(); toast("Record updated"); } }),
            onDelete: r => remove(key, r.id)
          }));
      };
      refresh();
    }
  };
}

const MODULES = {
  dashboard: {
    title: "Dashboard", roles: ["admin", "teacher", "student", "parent"], icon: "M3 12h4l3 8 4-16 3 8h4",
    render(view) {
      const students = all("students");
      const collected = all("payments").reduce((s, p) => s + Number(p.amount), 0);
      const present = all("attendance").filter(a => a.status === "present").length;
      const attPct = all("attendance").length ? Math.round(present / all("attendance").length * 100) : 0;
      const kpis = [
        ["Students enrolled", students.length, students.filter(s => s.status === "active").length + " active"],
        ["Fee collections", money(collected), all("payments").length + " payments recorded"],
        ["Attendance rate", attPct + "%", present + " of " + all("attendance").length + " marks"],
        ["Library titles", all("books").length, all("books").filter(b => b.copies > 0).length + " available"]
      ];
      const kpiGrid = h("div", { class: "kpi-grid" },
        kpis.map(([l, v, n]) => h("div", { class: "kpi" }, h("p", { class: "kpi-label" }, l), h("p", { class: "kpi-value" }, String(v)), h("p", { class: "kpi-note" }, n))));
      // bar chart of collections per month, computed from real payments
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const now = new Date();
      const labels = [], vals = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(monthNames[d.getMonth()]);
        vals.push(all("payments")
          .filter(p => {
            const pd = new Date(p.date + "T00:00:00");
            return pd.getFullYear() === d.getFullYear() && pd.getMonth() === d.getMonth();
          })
          .reduce((s, p) => s + Number(p.amount), 0));
      }
      const max = Math.max(...vals, 1);
      const chart = h("div", { class: "chart", role: "img", "aria-label": "Bar chart of fee collections per month" },
        vals.map((v, i) => h("div", { class: "chart-col" },
          h("div", { class: "chart-bar", style: "height:" + Math.round(v / max * 100) + "%" }, h("span", {}, money(v))),
          h("span", { class: "chart-label" }, labels[i]))));
      view.append(
        h("h1", {}, "Dashboard"),
        h("p", { class: "panel-sub", style: "margin-bottom:16px" }, "Overview of the school today. Figures come from the demo data in this browser."),
        kpiGrid,
        h("div", { class: "panel" },
          h("div", { class: "panel-head" }, h("h2", {}, "Fee collections by month"), h("p", { class: "panel-sub" }, "Computed from recorded payments")),
          chart));
    }
  },

  students: crudModule("students", "Students",
    [{ key: "name", label: "Name" }, { key: "roll", label: "Roll no" },
     { key: "classId", label: "Class", format: r => nameOf("classes", r.classId) },
     { key: "section", label: "Section" }, { key: "phone", label: "Phone" },
     { key: "status", label: "Status", format: r => statusBadge(r.status) }],
    [{ name: "name", label: "Full name", required: true },
     { name: "roll", label: "Roll number", required: true },
     { name: "classId", label: "Class", type: "select", options: classOpts },
     { name: "section", label: "Section" },
     { name: "parentId", label: "Parent", type: "select", options: parentOpts },
     { name: "phone", label: "Phone" },
     { name: "status", label: "Status", type: "select", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }] }],
    ["admin", "teacher"]),

  parents: crudModule("parents", "Parents",
    [{ key: "name", label: "Name" }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "occupation", label: "Occupation" }],
    [{ name: "name", label: "Full name", required: true }, { name: "phone", label: "Phone" },
     { name: "email", label: "Email", type: "email" }, { name: "occupation", label: "Occupation" }],
    ["admin"]),

  admissions: crudModule("admissions", "Admissions",
    [{ key: "applicant", label: "Applicant" }, { key: "classApplied", label: "Class", format: r => nameOf("classes", r.classApplied) },
     { key: "date", label: "Date" }, { key: "status", label: "Status", format: r => statusBadge(r.status) }],
    [{ name: "applicant", label: "Applicant name", required: true },
     { name: "classApplied", label: "Class applied", type: "select", options: classOpts },
     { name: "date", label: "Application date", type: "date" },
     { name: "status", label: "Status", type: "select", options: [{ value: "pending", label: "Pending" }, { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" }] }],
    ["admin"]),

  classes: crudModule("classes", "Classes and sections",
    [{ key: "name", label: "Class" }, { key: "sections", label: "Sections" }, { key: "teacherId", label: "Class teacher", format: r => nameOf("teachers", r.teacherId) }],
    [{ name: "name", label: "Class name", required: true }, { name: "sections", label: "Sections" },
     { name: "teacherId", label: "Class teacher", type: "select", options: teacherOpts }],
    ["admin", "teacher"]),

  subjects: crudModule("subjects", "Subjects",
    [{ key: "name", label: "Subject" }, { key: "code", label: "Code" }, { key: "classId", label: "Class", format: r => nameOf("classes", r.classId) }],
    [{ name: "name", label: "Subject name", required: true }, { name: "code", label: "Code" },
     { name: "classId", label: "Class", type: "select", options: classOpts }],
    ["admin", "teacher"]),

  teachers: crudModule("teachers", "Teachers",
    [{ key: "name", label: "Name" }, { key: "subject", label: "Subject" }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }],
    [{ name: "name", label: "Full name", required: true }, { name: "subject", label: "Subject" },
     { name: "phone", label: "Phone" }, { name: "email", label: "Email", type: "email" }],
    ["admin"]),

  timetable: {
    title: "Timetable", roles: ["admin", "teacher", "student", "parent"], icon: "M4 5h16M4 5v14M8 5v14M4 9h16M4 14h16",
    render(view) {
      const canEdit = currentRole === "admin" || currentRole === "teacher";
      const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
      const PERIODS = ["1", "2", "3", "4", "5"];
      const ttFields = [
        { name: "classId", label: "Class", type: "select", options: classOpts, required: true },
        { name: "day", label: "Day", type: "select", options: DAYS.map(d => ({ value: d, label: d })), required: true },
        { name: "period", label: "Period", type: "select", options: PERIODS.map(p => ({ value: p, label: "Period " + p })), required: true },
        { name: "subject", label: "Subject", required: true },
        { name: "teacherId", label: "Teacher", type: "select", options: teacherOpts, required: true }
      ];
      const sel = h("select", { "aria-label": "Choose class" });
      const grid = h("div", { class: "table-wrap" });
      let draw;
      const refresh = () => {
        for (const c of all("classes")) { /* keep selection */ }
        draw();
      };
      function editSlot(slot) {
        formModal({
          title: slot ? "Edit timetable slot" : "Add timetable slot",
          fields: ttFields,
          values: slot || { classId: Number(sel.value) },
          onSave: rec => {
            // one entry per class/day/period: replace any existing slot
            const dup = all("timetable").find(t =>
              t.classId === rec.classId && t.day === rec.day && t.period === rec.period && (!slot || t.id !== slot.id));
            if (dup) remove("timetable", dup.id);
            if (slot) { update("timetable", slot.id, rec); toast("Slot updated"); }
            else { insert("timetable", rec); toast("Slot added"); }
            refresh();
          }
        });
      }
      draw = () => {
        const cid = Number(sel.value);
        grid.innerHTML = "";
        const g = h("div", { class: "tt-grid" });
        g.append(h("div", { class: "tt-cell head" }, "Period"));
        for (const d of DAYS) g.append(h("div", { class: "tt-cell head" }, d));
        for (const p of PERIODS) {
          g.append(h("div", { class: "tt-cell head" }, "P" + p));
          for (const d of DAYS) {
            const slot = all("timetable").find(t => t.classId === cid && t.day === d && t.period === p);
            const label = slot ? slot.subject + " — " + nameOf("teachers", slot.teacherId) : "—";
            g.append(h("div", { class: "tt-cell" + (slot ? " filled" : "") },
              canEdit
                ? h("button", { class: "tt-edit", "aria-label": (slot ? "Edit " : "Add ") + d + " period " + p, onclick: () => editSlot(slot) },
                    h("span", {}, label),
                    h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, h("path", { d: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" })))
                : label));
          }
        }
        grid.append(g);
      };
      for (const c of all("classes")) sel.append(h("option", { value: c.id }, c.name));
      sel.addEventListener("change", draw);
      view.append(h("h1", {}, "Timetable"),
        h("p", { class: "panel-sub", style: "margin-bottom:16px" },
          canEdit ? "Weekly period grid per class. Click any cell to add or edit a slot." : "Weekly period grid per class. Read-only for this role."),
        h("div", { class: "panel" },
          h("div", { class: "toolbar" },
            h("div", { class: "search-box", style: "max-width:260px" }, sel),
            canEdit && h("button", { class: "btn", onclick: () => editSlot(null) }, "Add slot")),
          grid));
      draw();
    }
  },

  attendance: crudModule("attendance", "Student attendance",
    [{ key: "date", label: "Date" }, { key: "classId", label: "Class", format: r => nameOf("classes", r.classId) },
     { key: "studentId", label: "Student", format: r => nameOf("students", r.studentId) },
     { key: "status", label: "Status", format: r => statusBadge(r.status) }],
    [{ name: "date", label: "Date", type: "date", required: true },
     { name: "classId", label: "Class", type: "select", options: classOpts },
     { name: "studentId", label: "Student", type: "select", options: studentOpts },
     { name: "status", label: "Status", type: "select", options: [{ value: "present", label: "Present" }, { value: "absent", label: "Absent" }, { value: "late", label: "Late" }] }],
    ["admin", "teacher"]),

  staffAttendance: crudModule("staffAttendance", "Staff attendance",
    [{ key: "date", label: "Date" }, { key: "teacherId", label: "Teacher", format: r => nameOf("teachers", r.teacherId) },
     { key: "status", label: "Status", format: r => statusBadge(r.status) }],
    [{ name: "date", label: "Date", type: "date", required: true },
     { name: "teacherId", label: "Teacher", type: "select", options: teacherOpts },
     { name: "status", label: "Status", type: "select", options: [{ value: "present", label: "Present" }, { value: "absent", label: "Absent" }, { value: "leave", label: "On leave" }] }],
    ["admin"]),

  homework: crudModule("homework", "Homework",
    [{ key: "title", label: "Task" }, { key: "classId", label: "Class", format: r => nameOf("classes", r.classId) },
     { key: "subject", label: "Subject" }, { key: "due", label: "Due date" }],
    [{ name: "title", label: "Task title", required: true },
     { name: "classId", label: "Class", type: "select", options: classOpts },
     { name: "subject", label: "Subject" }, { name: "due", label: "Due date", type: "date" }],
    ["admin", "teacher", "student", "parent"]),

  exams: crudModule("exams", "Exams",
    [{ key: "name", label: "Exam" }, { key: "classId", label: "Class", format: r => nameOf("classes", r.classId) }, { key: "date", label: "Date" }],
    [{ name: "name", label: "Exam name", required: true },
     { name: "classId", label: "Class", type: "select", options: classOpts },
     { name: "date", label: "Date", type: "date" }],
    ["admin", "teacher"]),

  marks: crudModule("marks", "Marks",
    [{ key: "examId", label: "Exam", format: r => nameOf("exams", r.examId) },
     { key: "studentId", label: "Student", format: r => nameOf("students", r.studentId) },
     { key: "subject", label: "Subject" },
     { key: "score", label: "Score", format: r => r.score + " / " + r.max }],
    [{ name: "examId", label: "Exam", type: "select", options: examOpts },
     { name: "studentId", label: "Student", type: "select", options: studentOpts },
     { name: "subject", label: "Subject", required: true },
     { name: "score", label: "Score", type: "number", required: true },
     { name: "max", label: "Maximum score", type: "number", required: true }],
    ["admin", "teacher"]),

  results: {
    title: "Result cards", roles: ["admin", "teacher", "student", "parent"], icon: "M7 3h7l5 5v13H7zM14 3v5h5",
    render(view) {
      const sel = h("select", { "aria-label": "Choose exam" });
      const out = h("div", {});
      function draw() {
        out.innerHTML = "";
        const exam = find("exams", sel.value);
        if (!exam) { out.append(h("p", { class: "empty" }, "No exams yet.")); return; }
        const rows = all("marks").filter(m => m.examId === exam.id);
        const byStudent = {};
        for (const m of rows) (byStudent[m.studentId] = byStudent[m.studentId] || []).push(m);
        const ids = Object.keys(byStudent);
        if (!ids.length) { out.append(h("p", { class: "empty" }, "No marks recorded for this exam yet.")); return; }
        for (const sid of ids) {
          const st = find("students", sid) || {};
          const ms = byStudent[sid];
          const total = ms.reduce((s, m) => s + Number(m.score), 0);
          const max = ms.reduce((s, m) => s + Number(m.max), 0);
          const pct = max ? Math.round(total / max * 100) : 0;
          out.append(h("div", { class: "result-card", style: "margin-bottom:24px" },
            h("div", { class: "rc-head" },
              h("p", { class: "panel-sub" }, "CloudiSchool — result card"),
              h("p", { class: "rc-name" }, st.name + " (" + (st.roll || "") + ")"),
              h("p", { class: "panel-sub" }, exam.name + " — " + nameOf("classes", exam.classId))),
            ...ms.map(m => h("div", { class: "rc-row" }, h("span", {}, m.subject), h("span", {}, m.score + " / " + m.max))),
            h("div", { class: "rc-row", style: "font-weight:600" }, h("span", {}, "Total"), h("span", {}, total + " / " + max + " (" + pct + "%)")),
            h("p", { class: "panel-sub", style: "margin-top:12px" }, pct >= 50 ? "Result: pass" : "Result: needs improvement")));
        }
      }
      sel.addEventListener("change", draw);
      for (const e of all("exams")) sel.append(h("option", { value: e.id }, e.name + " — " + nameOf("classes", e.classId)));
      view.append(h("h1", {}, "Result cards"),
        h("p", { class: "panel-sub", style: "margin-bottom:16px" }, "Choose an exam to generate a result card per student."),
        h("div", { class: "panel" }, h("div", { class: "toolbar" }, h("div", { class: "search-box", style: "max-width:320px" }, sel)), out));
      draw();
    }
  },

  feeStructures: crudModule("feeStructures", "Fee structures",
    [{ key: "classId", label: "Class", format: r => nameOf("classes", r.classId) }, { key: "term", label: "Term" },
     { key: "amount", label: "Amount", format: r => money(r.amount) }],
    [{ name: "classId", label: "Class", type: "select", options: classOpts },
     { name: "term", label: "Term", required: true },
     { name: "amount", label: "Amount", type: "number", required: true }],
    ["admin"]),

  challans: crudModule("challans", "Fee challans",
    [{ key: "id", label: "Challan" }, { key: "studentId", label: "Student", format: r => nameOf("students", r.studentId) },
     { key: "term", label: "Term" }, { key: "amount", label: "Amount", format: r => money(r.amount) },
     { key: "status", label: "Status", format: r => statusBadge(r.status) }],
    [{ name: "studentId", label: "Student", type: "select", options: studentOpts },
     { name: "term", label: "Term", required: true },
     { name: "amount", label: "Amount", type: "number", required: true },
     { name: "status", label: "Status", type: "select", options: [{ value: "paid", label: "Paid" }, { value: "partial", label: "Partial" }, { value: "unpaid", label: "Unpaid" }] }],
    ["admin"]),

  payments: crudModule("payments", "Fee payments",
    [{ key: "challanId", label: "Challan", format: r => "#" + r.challanId },
     { key: "amount", label: "Amount", format: r => money(r.amount) },
     { key: "date", label: "Date" }, { key: "method", label: "Method" }],
    [{ name: "challanId", label: "Challan", type: "select", options: challanOpts },
     { name: "amount", label: "Amount", type: "number", required: true },
     { name: "date", label: "Date", type: "date" },
     { name: "method", label: "Method", type: "select", options: [{ value: "cash", label: "Cash" }, { value: "bank transfer", label: "Bank transfer" }, { value: "card", label: "Card" }] }],
    ["admin"]),

  scholarships: crudModule("scholarships", "Scholarships and discounts",
    [{ key: "studentId", label: "Student", format: r => nameOf("students", r.studentId) },
     { key: "type", label: "Type" }, { key: "percent", label: "Discount", format: r => r.percent + "%" }],
    [{ name: "studentId", label: "Student", type: "select", options: studentOpts },
     { name: "type", label: "Type", required: true },
     { name: "percent", label: "Discount percent", type: "number", required: true }],
    ["admin"]),

  books: crudModule("books", "Library books",
    [{ key: "title", label: "Title" }, { key: "author", label: "Author" }, { key: "isbn", label: "ISBN" },
     { key: "copies", label: "Copies", format: r => h("span", { class: "badge " + (r.copies > 0 ? "ok" : "bad") }, r.copies > 0 ? r.copies + " available" : "out") }],
    [{ name: "title", label: "Title", required: true }, { name: "author", label: "Author" },
     { name: "isbn", label: "ISBN" }, { name: "copies", label: "Copies", type: "number", required: true }],
    ["admin", "teacher"]),

  routes: crudModule("routes", "Transport routes",
    [{ key: "name", label: "Route" }, { key: "stops", label: "Stops" }, { key: "vehicle", label: "Vehicle" }, { key: "driver", label: "Driver" }],
    [{ name: "name", label: "Route name", required: true }, { name: "stops", label: "Stops" },
     { name: "vehicle", label: "Vehicle" }, { name: "driver", label: "Driver" }],
    ["admin", "parent"])
};

const NAV_GROUPS = [
  ["Overview", ["dashboard"]],
  ["People", ["students", "parents", "admissions", "teachers"]],
  ["Academics", ["classes", "subjects", "timetable", "homework", "exams", "marks", "results"]],
  ["Attendance", ["attendance", "staffAttendance"]],
  ["Fees", ["feeStructures", "challans", "payments", "scholarships"]],
  ["Resources", ["books", "routes"]]
];