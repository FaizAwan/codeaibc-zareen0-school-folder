/* data.js — localStorage-backed store with realistic seed data (demo data, clearly labelled). */
"use strict";

const STORE_KEY = "cloudischool.v1";

const SEED = {
  students: [
    { id: 1, name: "Amina Yusuf", roll: "S-101", classId: 1, section: "A", parentId: 1, phone: "0801-111-2233", status: "active" },
    { id: 2, name: "Daniel Okafor", roll: "S-102", classId: 1, section: "B", parentId: 2, phone: "0802-222-3344", status: "active" },
    { id: 3, name: "Fatima Bello", roll: "S-201", classId: 2, section: "A", parentId: 3, phone: "0803-333-4455", status: "active" },
    { id: 4, name: "Grace Adeyemi", roll: "S-202", classId: 2, section: "B", parentId: 4, phone: "0804-444-5566", status: "active" },
    { id: 5, name: "Hassan Idris", roll: "S-301", classId: 3, section: "A", parentId: 5, phone: "0805-555-6677", status: "inactive" }
  ],
  parents: [
    { id: 1, name: "Bilkisu Yusuf", phone: "0801-111-0000", email: "bilkisu@example.com", occupation: "Trader" },
    { id: 2, name: "Peter Okafor", phone: "0802-222-0000", email: "peter@example.com", occupation: "Engineer" },
    { id: 3, name: "Sadiya Bello", phone: "0803-333-0000", email: "sadiya@example.com", occupation: "Teacher" },
    { id: 4, name: "Tunde Adeyemi", phone: "0804-444-0000", email: "tunde@example.com", occupation: "Doctor" },
    { id: 5, name: "Musa Idris", phone: "0805-555-0000", email: "musa@example.com", occupation: "Farmer" }
  ],
  admissions: [
    { id: 1, applicant: "Zainab Sule", classApplied: 1, date: "2025-01-10", status: "pending" },
    { id: 2, applicant: "Emeka Nwosu", classApplied: 2, date: "2025-01-12", status: "approved" },
    { id: 3, applicant: "Aisha Garba", classApplied: 3, date: "2025-01-15", status: "pending" }
  ],
  classes: [
    { id: 1, name: "Grade 4", sections: "A, B", teacherId: 1 },
    { id: 2, name: "Grade 5", sections: "A, B", teacherId: 2 },
    { id: 3, name: "Grade 6", sections: "A", teacherId: 3 }
  ],
  subjects: [
    { id: 1, name: "Mathematics", code: "MTH", classId: 1 },
    { id: 2, name: "English", code: "ENG", classId: 1 },
    { id: 3, name: "Science", code: "SCI", classId: 2 },
    { id: 4, name: "Social Studies", code: "SST", classId: 2 },
    { id: 5, name: "Mathematics", code: "MTH", classId: 3 }
  ],
  teachers: [
    { id: 1, name: "Mr. Kabiru Lawal", subject: "Mathematics", phone: "0701-000-1122", email: "kabiru@example.com" },
    { id: 2, name: "Mrs. Ngozi Eze", subject: "English", phone: "0702-000-2233", email: "ngozi@example.com" },
    { id: 3, name: "Mr. Sadiq Bala", subject: "Science", phone: "0703-000-3344", email: "sadiq@example.com" }
  ],
  timetable: [
    { id: 1, classId: 1, day: "Monday", period: "1", subject: "Mathematics", teacherId: 1 },
    { id: 2, classId: 1, day: "Monday", period: "2", subject: "English", teacherId: 2 },
    { id: 3, classId: 1, day: "Tuesday", period: "1", subject: "English", teacherId: 2 },
    { id: 4, classId: 2, day: "Monday", period: "1", subject: "Science", teacherId: 3 },
    { id: 5, classId: 2, day: "Tuesday", period: "2", subject: "Social Studies", teacherId: 3 }
  ],
  attendance: [
    { id: 1, date: "2025-02-03", classId: 1, studentId: 1, status: "present" },
    { id: 2, date: "2025-02-03", classId: 1, studentId: 2, status: "absent" },
    { id: 3, date: "2025-02-03", classId: 2, studentId: 3, status: "present" },
    { id: 4, date: "2025-02-04", classId: 2, studentId: 4, status: "late" }
  ],
  staffAttendance: [
    { id: 1, date: "2025-02-03", teacherId: 1, status: "present" },
    { id: 2, date: "2025-02-03", teacherId: 2, status: "present" },
    { id: 3, date: "2025-02-04", teacherId: 3, status: "leave" }
  ],
  homework: [
    { id: 1, classId: 1, subject: "Mathematics", title: "Fractions worksheet 4", due: "2025-02-07" },
    { id: 2, classId: 2, subject: "Science", title: "Plant cell diagram", due: "2025-02-06" }
  ],
  exams: [
    { id: 1, name: "First Term", classId: 1, date: "2024-12-10" },
    { id: 2, name: "Mid Term", classId: 1, date: "2025-02-20" },
    { id: 3, name: "First Term", classId: 2, date: "2024-12-10" }
  ],
  marks: [
    { id: 1, examId: 1, studentId: 1, subject: "Mathematics", score: 82, max: 100 },
    { id: 2, examId: 1, studentId: 1, subject: "English", score: 74, max: 100 },
    { id: 3, examId: 1, studentId: 2, subject: "Mathematics", score: 61, max: 100 },
    { id: 4, examId: 1, studentId: 2, subject: "English", score: 88, max: 100 },
    { id: 5, examId: 3, studentId: 3, subject: "Science", score: 91, max: 100 }
  ],
  feeStructures: [
    { id: 1, classId: 1, term: "First Term", amount: 45000 },
    { id: 2, classId: 2, term: "First Term", amount: 52000 },
    { id: 3, classId: 3, term: "First Term", amount: 60000 }
  ],
  challans: [
    { id: 1, studentId: 1, term: "First Term", amount: 45000, status: "paid" },
    { id: 2, studentId: 2, term: "First Term", amount: 45000, status: "unpaid" },
    { id: 3, studentId: 3, term: "First Term", amount: 52000, status: "partial" }
  ],
  /* payments spread across the last six months so the dashboard chart has real data */
  payments: [
    { id: 1, challanId: 1, amount: 45000, date: "2025-01-20", method: "bank transfer" },
    { id: 2, challanId: 3, amount: 20000, date: "2025-01-22", method: "cash" },
    { id: 3, challanId: 2, amount: 15000, date: "2025-02-10", method: "cash" },
    { id: 4, challanId: 3, amount: 12000, date: "2025-02-18", method: "card" },
    { id: 5, challanId: 1, amount: 30000, date: "2025-03-05", method: "bank transfer" },
    { id: 6, challanId: 2, amount: 8000, date: "2025-03-14", method: "cash" },
    { id: 7, challanId: 3, amount: 20000, date: "2025-04-02", method: "bank transfer" },
    { id: 8, challanId: 1, amount: 25000, date: "2025-04-21", method: "card" },
    { id: 9, challanId: 2, amount: 18000, date: "2025-05-09", method: "cash" },
    { id: 10, challanId: 3, amount: 22000, date: "2025-05-19", method: "bank transfer" },
    { id: 11, challanId: 1, amount: 35000, date: "2025-06-11", method: "bank transfer" },
    { id: 12, challanId: 2, amount: 27000, date: "2025-06-24", method: "card" }
  ],
  scholarships: [
    { id: 1, studentId: 3, type: "Merit scholarship", percent: 25 },
    { id: 2, studentId: 4, type: "Sibling discount", percent: 10 }
  ],
  books: [
    { id: 1, title: "New Primary Mathematics 4", author: "A. Ola", isbn: "978-978-001", copies: 12 },
    { id: 2, title: "Effective English 5", author: "N. Eze", isbn: "978-978-002", copies: 8 },
    { id: 3, title: "Basic Science 6", author: "S. Bala", isbn: "978-978-003", copies: 0 }
  ],
  routes: [
    { id: 1, name: "Route A — North", stops: "Gate, Market, Hilltop", vehicle: "Bus 01", driver: "Ibrahim Sani" },
    { id: 2, name: "Route B — South", stops: "Bridge, Estate, Park", vehicle: "Bus 02", driver: "Chidi Obi" }
  ]
};

let db;

function loadDb() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { db = JSON.parse(raw); return; }
  } catch (e) { /* corrupted store: reseed */ }
  db = JSON.parse(JSON.stringify(SEED));
  saveDb();
}

function saveDb() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); }
  catch (e) { toast("Could not save — storage unavailable", "error"); }
}

function all(key) { return db[key] || []; }
function find(key, id) { return all(key).find(r => r.id === Number(id)); }
function nextId(key) { return all(key).reduce((m, r) => Math.max(m, r.id), 0) + 1; }
function insert(key, rec) { rec.id = nextId(key); db[key].push(rec); saveDb(); return rec; }
function update(key, id, patch) {
  const rec = find(key, id);
  if (rec) { Object.assign(rec, patch); saveDb(); }
  return rec;
}
function remove(key, id) {
  db[key] = all(key).filter(r => r.id !== Number(id));
  saveDb();
}
function resetDb() { localStorage.removeItem(STORE_KEY); loadDb(); }

loadDb();