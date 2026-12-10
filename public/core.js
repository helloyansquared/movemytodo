// Pure data helpers: turn Microsoft Graph To Do responses into one tidy model, and write it out
// as backup files (JSON, CSV, Markdown, printable HTML) and import files for other apps.
// No network and no DOM here, so it runs the same in the browser and in Node tests
// (googleMove is handed the page's request function instead of calling fetch itself).
(function (root) {
"use strict";

// ── Dates ────────────────────────────────────────────────────────────────────
// Graph returns dateTimeTimeZone objects: {dateTime: "2026-11-27T00:00:00.0000000", timeZone: "UTC"}.
// We always ask for UTC. To Do keeps due dates as a calendar day; depending on the client that set it,
// it comes back as midnight UTC or as the user's local midnight expressed in UTC.
const pad = n => String(n).padStart(2, "0");
function utcDate(dt) {
  if (!dt || !dt.dateTime) return null;
  const s = dt.dateTime.replace(/(\.\d{3})\d*$/, "$1");
  // Graph is asked for UTC (Prefer: outlook.timezone="UTC"), so a value with no offset is UTC.
  // A named non-UTC zone is not parsed as browser-local time: that would silently shift a due day.
  return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : s + "Z");
}
function localDay(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
// A due *day* (YYYY-MM-DD).
function dueDay(dt) {
  if (!dt || !dt.dateTime) return null;
  const m = /^(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)/.exec(dt.dateTime);
  if (!m) return null;
  if (m[2] === "00" && m[3] === "00") return m[1];          // stored as plain midnight: that is the day
  const d = utcDate(dt);                                       // local midnight stored in UTC: convert back
  return d && !isNaN(d) ? localDay(d) : m[1];
}
// A moment (ISO string with offset of the viewer's time zone), for reminders and completion times.
function moment(dt) {
  const d = utcDate(dt);
  if (!d || isNaN(d)) return null;
  const off = -d.getTimezoneOffset(), sign = off >= 0 ? "+" : "-", a = Math.abs(off);
  return `${localDay(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}
function isoOrNull(s) { return typeof s === "string" && s ? s.replace(/(\.\d{3})\d*Z$/, "$1Z") : null; }

// ── Text ─────────────────────────────────────────────────────────────────────
// A numeric character reference (&#8217; or &#x27;) as text. Anything that isn't a real character
// (0, a lone surrogate half, beyond U+10FFFF) is dropped instead of throwing.
function charRef(dec, hex) {
  const n = hex != null ? parseInt(hex, 16) : parseInt(dec, 10);
  if (!(n > 0) || n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return "";
  return String.fromCodePoint(n);
}
function htmlToText(h) {
  if (!h) return "";
  return String(h)
    // Notes pasted from Outlook or a web page carry a <head>, style sheets, scripts and comments: none of it is text.
    .replace(/<!--[\s\S]*?(-->|$)/g, "").replace(/<head\b[\s\S]*?<\/head\s*>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, "").replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<\s*br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d|tr)>/gi, "\n").replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
    .replace(/&#(?:([0-9]{1,7})|[xX]([0-9a-fA-F]{1,6}));/g, (_, d, x) => charRef(d, x))
    .replace(/&amp;/g, "&")
    .replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
function bodyText(body) {
  if (!body || !body.content) return "";
  return (body.contentType || "").toLowerCase() === "html" ? htmlToText(body.content) : String(body.content).replace(/\r\n?/g, "\n").trim();
}
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Links come from Microsoft To Do; only web and mail links are turned into clickable links, so a
// javascript: URL in a task cannot run when the exported HTML file is opened.
const safeUrl = u => (/^(https?:\/\/|mailto:)/i.test(String(u || "")) ? String(u) : "");

// ── Recurrence ───────────────────────────────────────────────────────────────
const DAY = { sunday: "SU", monday: "MO", tuesday: "TU", wednesday: "WE", thursday: "TH", friday: "FR", saturday: "SA" };
const DAYNAME = { sunday: "Sun", monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu", friday: "Fri", saturday: "Sat" };
const IDX = { first: 1, second: 2, third: 3, fourth: 4, last: -1 };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function recurrence(r) {
  if (!r || !r.pattern || !r.pattern.type) return null;
  const p = r.pattern, n = Math.max(1, p.interval || 1), days = (p.daysOfWeek || []).map(d => String(d).toLowerCase());
  let rule, text, freq;
  switch (p.type) {
    case "daily": freq = "daily"; rule = "FREQ=DAILY"; text = n === 1 ? "Every day" : `Every ${n} days`; break;
    case "weekly":
      freq = "weekly"; rule = "FREQ=WEEKLY" + (days.length ? ";BYDAY=" + days.map(d => DAY[d]).join(",") : "");
      text = (n === 1 ? "Every week" : `Every ${n} weeks`) + (days.length ? " on " + days.map(d => DAYNAME[d]).join(", ") : "");
      if (days.length === 5 && !days.includes("saturday") && !days.includes("sunday") && n === 1) text = "Every weekday";
      break;
    case "absoluteMonthly": freq = "monthly"; rule = "FREQ=MONTHLY" + (p.dayOfMonth ? ";BYMONTHDAY=" + p.dayOfMonth : ""); text = (n === 1 ? "Every month" : `Every ${n} months`) + (p.dayOfMonth ? ` on day ${p.dayOfMonth}` : ""); break;
    case "relativeMonthly": freq = "monthly"; rule = "FREQ=MONTHLY" + (days.length ? ";BYDAY=" + days.map(d => (IDX[p.index] || 1) + DAY[d]).join(",") : ""); text = (n === 1 ? "Every month" : `Every ${n} months`) + (days.length ? ` on the ${p.index || "first"} ${days.map(d => DAYNAME[d]).join("/")}` : ""); break;
    case "absoluteYearly": freq = "yearly"; rule = "FREQ=YEARLY" + (p.month ? ";BYMONTH=" + p.month : "") + (p.dayOfMonth ? ";BYMONTHDAY=" + p.dayOfMonth : ""); text = (n === 1 ? "Every year" : `Every ${n} years`) + (p.month ? ` on ${MONTHS[p.month - 1]} ${p.dayOfMonth || ""}`.trimEnd() : ""); break;
    case "relativeYearly": freq = "yearly"; rule = "FREQ=YEARLY" + (p.month ? ";BYMONTH=" + p.month : "") + (days.length ? ";BYDAY=" + days.map(d => (IDX[p.index] || 1) + DAY[d]).join(",") : ""); text = (n === 1 ? "Every year" : `Every ${n} years`); break;
    default: return { freq: null, interval: n, rrule: null, text: "Repeats (" + p.type + ")", raw: r };
  }
  if (n > 1) rule += ";INTERVAL=" + n;
  const rg = r.range || {};
  if (rg.type === "endDate" && rg.endDate) { rule += ";UNTIL=" + rg.endDate.replace(/-/g, "") + "T235959Z"; text += ` until ${rg.endDate}`; }
  if (rg.type === "numbered" && rg.numberOfOccurrences) { rule += ";COUNT=" + rg.numberOfOccurrences; text += `, ${rg.numberOfOccurrences} times`; }
  return { freq, interval: n, days: days.map(d => DAY[d]), rrule: rule, text, raw: r };
}

// ── Normalise ────────────────────────────────────────────────────────────────
const WELLKNOWN = { defaultList: "Tasks", flaggedEmails: "Flagged email" };
function normTask(t) {
  const steps = (t.checklistItems || []).map(c => ({ title: (c.displayName || "").trim(), done: !!c.isChecked, created: isoOrNull(c.createdDateTime), checked: isoOrNull(c.checkedDateTime) }));
  return {
    id: t.id,
    title: (t.title || "").trim() || "(untitled)",
    notes: bodyText(t.body),
    status: t.status || "notStarted",
    completed: t.status === "completed",
    completedAt: moment(t.completedDateTime),
    created: isoOrNull(t.createdDateTime),
    modified: isoOrNull(t.lastModifiedDateTime),
    due: dueDay(t.dueDateTime),
    start: dueDay(t.startDateTime),
    reminder: t.isReminderOn ? moment(t.reminderDateTime) : null,
    importance: t.importance || "normal",
    important: t.importance === "high",
    recurrence: recurrence(t.recurrence),
    categories: Array.isArray(t.categories) ? t.categories.slice() : [],
    steps,
    links: (t.linkedResources || []).filter(l => l && (l.webUrl || l.displayName)).map(l => ({ url: l.webUrl || "", name: l.displayName || "", app: l.applicationName || "" })),
    hasAttachments: !!t.hasAttachments,
    attachments: (t.attachments || []).map(a => ({ name: a.name || "", size: a.size || 0, type: a.contentType || "" })),
  };
}
function normList(l, tasks) {
  const name = (l.displayName || "").trim() || WELLKNOWN[l.wellknownListName] || "Untitled list";
  return { id: l.id, name, wellknown: l.wellknownListName && l.wellknownListName !== "none" ? l.wellknownListName : null, shared: !!l.isShared, owner: l.isOwner !== false, tasks: (tasks || []).map(normTask) };
}
function sortTasks(tasks) {
  // Open tasks first (oldest first, like To Do's default), then completed tasks, newest completion first.
  return tasks.slice().sort((a, b) => (a.completed - b.completed) || (a.completed ? String(b.completedAt || "").localeCompare(String(a.completedAt || "")) : String(a.created || "").localeCompare(String(b.created || ""))));
}
function buildModel(lists, account) {
  const out = { app: "Microsoft To Do", exportedAt: new Date().toISOString(), account: account || null, lists: lists.map(x => { const l = normList(x.list, x.tasks); l.tasks = sortTasks(l.tasks); return l; }) };
  out.stats = stats(out);
  return out;
}
function stats(m) {
  let tasks = 0, open = 0, done = 0, steps = 0, notes = 0, due = 0, recurring = 0, reminders = 0, attachments = 0;
  for (const l of m.lists) for (const t of l.tasks) {
    tasks++; t.completed ? done++ : open++; steps += t.steps.length; if (t.notes) notes++; if (t.due) due++; if (t.recurrence) recurring++; if (t.reminder) reminders++; if (t.hasAttachments) attachments++;
  }
  return { lists: m.lists.length, tasks, open, done, steps, notes, due, recurring, reminders, attachments };
}
function filterModel(m, opt) {
  // opt: {lists: Set of list ids (or null = all), completed: bool}
  const lists = m.lists.filter(l => !opt.lists || opt.lists.has(l.id)).map(l => ({ ...l, tasks: l.tasks.filter(t => opt.completed || !t.completed) }));
  const r = { ...m, lists };
  r.stats = stats(r);
  return r;
}

// ── Free backups ─────────────────────────────────────────────────────────────
function toJSON(m) {
  return JSON.stringify({ ...m, format: "todomove-backup-1", note: "Exported from Microsoft To Do. Dates: due/start are calendar days; reminder and completedAt are local times with offsets." }, null, 2);
}
const csvCell = v => { const s = v == null ? "" : String(v); return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? '"' + (/^[=+\-@]/.test(s) ? "'" : "") + s.replace(/"/g, '""') + '"' : s; };
function toCSV(m) {
  const head = ["List", "Title", "Status", "Due date", "Reminder", "Repeats", "Important", "Start date", "Steps", "Steps done", "Notes", "Categories", "Links", "Has attachments", "Created", "Completed"];
  const rows = [head];
  for (const l of m.lists) for (const t of l.tasks) rows.push([
    l.name, t.title, t.completed ? "Completed" : "Open", t.due || "", t.reminder || "", t.recurrence ? t.recurrence.text : "", t.important ? "Yes" : "",
    t.start || "", t.steps.map(s => (s.done ? "[x] " : "[ ] ") + s.title).join("\n"),
    // "2 of 5", not "2/5": Excel and Sheets turn "2/5" into a date (5 Feb / Feb 2).
    t.steps.length ? `${t.steps.filter(s => s.done).length} of ${t.steps.length}` : "",
    t.notes, t.categories.join(", "), t.links.map(x => x.url || x.name).join("\n"), t.hasAttachments ? "Yes" : "", t.created || "", t.completedAt || ""]);
  return "﻿" + rows.map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
function mdEsc(s) { return String(s).replace(/([\\`*_[\]<>#|])/g, "\\$1"); }
function toMarkdown(m) {
  const out = [`# Microsoft To Do backup`, ``, `Exported ${m.exportedAt.slice(0, 10)} · ${m.stats.lists} lists · ${m.stats.tasks} tasks (${m.stats.open} open, ${m.stats.done} completed)`, ``];
  for (const l of m.lists) {
    out.push(`## ${mdEsc(l.name)}`, ``);
    if (!l.tasks.length) out.push(`_No tasks_`, ``);
    for (const t of l.tasks) {
      const meta = [t.due && `due ${t.due}`, t.reminder && `reminder ${t.reminder.slice(0, 16).replace("T", " ")}`, t.recurrence && t.recurrence.text.toLowerCase(), t.important && "important", t.categories.length && t.categories.join(", ")].filter(Boolean);
      out.push(`- [${t.completed ? "x" : " "}] ${mdEsc(t.title)}${meta.length ? ` — ${meta.join(" · ")}` : ""}`);
      for (const s of t.steps) out.push(`    - [${s.done ? "x" : " "}] ${mdEsc(s.title)}`);
      if (t.notes) out.push(...t.notes.split("\n").map(x => "    > " + x));
      for (const k of t.links) out.push(`    - 🔗 ${safeUrl(k.url) ? `<${k.url}>` : mdEsc(k.name || k.url)}`);
    }
    out.push(``);
  }
  return out.join("\n");
}
function toHTML(m, title) {
  const sec = m.lists.map(l => `<section><h2>${esc(l.name)} <small>${l.tasks.length} task${l.tasks.length === 1 ? "" : "s"}</small></h2><ul>` + l.tasks.map(t => {
    const meta = [t.due && `Due ${esc(t.due)}`, t.reminder && `Reminder ${esc(t.reminder.slice(0, 16).replace("T", " "))}`, t.recurrence && esc(t.recurrence.text), t.important && "★ Important", t.categories.length && esc(t.categories.join(", ")), t.completed && t.completedAt && `Done ${esc(t.completedAt.slice(0, 10))}`].filter(Boolean).join(" · ");
    return `<li class="${t.completed ? "done" : ""}"><span class="box">${t.completed ? "☑" : "☐"}</span><div><b>${esc(t.title)}</b>${meta ? `<div class="m">${meta}</div>` : ""}${t.steps.length ? "<ul class=\"st\">" + t.steps.map(s => `<li class="${s.done ? "done" : ""}">${s.done ? "☑" : "☐"} ${esc(s.title)}</li>`).join("") + "</ul>" : ""}${t.notes ? `<p class="n">${esc(t.notes).replace(/\n/g, "<br>")}</p>` : ""}${t.links.map(k => { const u = safeUrl(k.url); return `<div class="m">🔗 ${u ? `<a href="${esc(u)}">${esc(k.name || u)}</a>` : esc(k.name || k.url)}</div>`; }).join("")}</div></li>`;
  }).join("") + `</ul></section>`).join("");
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title || "Microsoft To Do backup")}</title>
<style>body{font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;max-width:820px;margin:32px auto;padding:0 18px;color:#1d2433}h1{font-size:26px;margin:0 0 4px}h2{font-size:19px;margin:28px 0 8px;border-bottom:2px solid #e3e7ef;padding-bottom:4px}h2 small{color:#7a8396;font-weight:400;font-size:13px}ul{list-style:none;padding:0;margin:0}li{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid #eef1f6;break-inside:avoid}.box{font-size:17px;line-height:1.3}.m{color:#66708a;font-size:13px}.n{white-space:normal;margin:4px 0 0;color:#3b4459;font-size:14px}.st li{border:0;padding:1px 0;font-size:14px}li.done>div>b,.st li.done{color:#8b93a6;text-decoration:line-through}.top{color:#66708a;font-size:13px;margin-bottom:18px}@media print{body{margin:0}a{color:inherit}}</style></head>
<body><h1>${esc(title || "Microsoft To Do backup")}</h1><div class="top">Exported ${esc(m.exportedAt.slice(0, 10))} · ${m.stats.lists} lists · ${m.stats.tasks} tasks (${m.stats.open} open, ${m.stats.done} completed)</div>${sec}</body></html>`;
}

// ── Import files for other apps ──────────────────────────────────────────────
// Things 3: things:///json?data=[...] — one project per list. Things caps an import at 250 items per 10 seconds,
// so callers split big lists with thingsChunks().
function thingsItems(l) {
  return l.tasks.map(t => {
    const a = { title: t.title.slice(0, 4000) };
    // Things only applies tags that already exist in the user's Things, so Important and the categories
    // are also written into the notes (as for Google Tasks) and can't be lost.
    const extra = [t.recurrence && `Repeats: ${t.recurrence.text} (set this again in Things)`,
                   t.important ? "★ Important" : null, t.categories.length ? "Categories: " + t.categories.join(", ") : null,
                   ...t.links.map(k => k.url || k.name)].filter(Boolean);
    const notes = [t.notes, extra.join("\n")].filter(Boolean).join("\n\n");
    if (notes) a.notes = notes.slice(0, 9500);
    if (t.due) a.deadline = t.due;
    if (t.reminder && !t.completed) a.when = t.reminder.slice(0, 16).replace("T", "@").replace(/@(\d\d):(\d\d)$/, "@$1:$2");
    if (t.steps.length) a["checklist-items"] = t.steps.slice(0, 100).map(s => ({ type: "checklist-item", attributes: { title: s.title.slice(0, 1000), completed: s.done } }));
    const tags = [...t.categories, t.important ? "Important" : null].filter(Boolean);
    if (tags.length) a.tags = tags;
    if (t.completed) a.completed = true;
    return { type: "to-do", attributes: a };
  });
}
function thingsChunks(l, size) {
  size = size || 40;
  const items = thingsItems(l), out = [];
  for (let i = 0; i < Math.max(items.length, 1); i += size) {
    const part = items.slice(i, i + size);
    const proj = { type: "project", attributes: { title: l.name + (items.length > size ? ` (${i / size + 1})` : ""), items: part } };
    out.push("things:///json?data=" + encodeURIComponent(JSON.stringify([proj])) + "&reveal=" + (i === 0 ? "true" : "false"));
  }
  return out;
}

// Todoist: its CSV import template, one file per project (Todoist imports up to 300 tasks per file).
// PRIORITY 1 is Todoist's p1 (urgent), 4 is p4 (normal). INDENT 2 makes a sub-task of the task above.
const TODOIST_HEAD = ["TYPE", "CONTENT", "DESCRIPTION", "PRIORITY", "INDENT", "AUTHOR", "RESPONSIBLE", "DATE", "DATE_LANG", "TIMEZONE", "DURATION", "DURATION_UNIT", "DEADLINE", "DEADLINE_LANG"];
// The rows for each open task: the task itself, then its open steps as sub-tasks (they must stay together).
function todoistGroups(l) {
  const clean = s => String(s).replace(/\r?\n/g, " ").replace(/^[*!#]+/, "").trim();
  return l.tasks.filter(x => !x.completed).map(t => {
    const desc = [t.notes, t.recurrence && `Repeats: ${t.recurrence.text}`, t.reminder && `Reminder: ${t.reminder.slice(0, 16).replace("T", " ")}`, ...t.links.map(k => k.url || k.name)].filter(Boolean).join("\n");
    return [["task", clean(t.title), desc, t.important ? 1 : 4, 1, "", "", t.due || "", t.due ? "en" : "", "", "", "", "", ""],
            ...t.steps.filter(x => !x.done).map(s => ["task", clean(s.title) || "(step)", "", 4, 2, "", "", "", "", "", "", "", "", ""])];
  });
}
const todoistFile = rows => [TODOIST_HEAD, ...rows].map(r => r.map(v => { const s = v == null ? "" : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(",")).join("\r\n") + "\r\n";
function todoistCSV(l) { return todoistFile(todoistGroups(l).flat()); }
// One CSV per part of at most maxRows task rows, never separating a task from its steps (a task with more
// steps than that gets a part of its own). No open tasks: no files.
function todoistChunks(l, maxRows) {
  maxRows = maxRows || 300;
  const out = []; let cur = [];
  for (const g of todoistGroups(l)) {
    if (cur.length && cur.length + g.length > maxRows) { out.push(cur); cur = []; }
    cur.push(...g);
  }
  if (cur.length) out.push(cur);
  return out.map(todoistFile);
}

// Apple Reminders on a Mac: a JavaScript for Automation script run with `osascript -l JavaScript`.
// It creates one Reminders list per To Do list (adding " (To Do)" if the name is taken) and adds the
// reminders with notes, due dates, priority and flags. Steps become the reminder's notes as a checklist,
// because the Reminders scripting interface has no subtasks.
function remindersScript(m) {
  const data = m.lists.map(l => ({
    name: l.name,
    items: l.tasks.map(t => {
      const lines = [];
      if (t.notes) lines.push(t.notes);
      if (t.steps.length) lines.push((t.notes ? "\n" : "") + "Steps:\n" + t.steps.map(s => (s.done ? "✓ " : "◻︎ ") + s.title).join("\n"));
      if (t.recurrence) lines.push(`\nRepeats: ${t.recurrence.text} (set this again in Reminders)`);
      for (const k of t.links) lines.push(k.url || k.name);
      return { t: t.title, n: lines.join("\n").trim(), d: t.due || null, r: t.reminder || null, p: t.important ? 1 : 0, c: t.completed, f: t.important };
    }),
  }));
  return `// Microsoft To Do → Apple Reminders import script, made by ${"__SITE_NAME__"}.
// Run it in Terminal with:  osascript -l JavaScript ~/Downloads/import-to-reminders.js
// It only ADDS lists and reminders. It never changes or deletes anything you already have.
ObjC.import("stdlib");
const DATA = ${JSON.stringify(data)};
const app = Application("Reminders");
app.includeStandardAdditions = true;
const existing = app.lists.name();
let made = 0, lists = 0;
function day(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 9, 0, 0); }
for (const L of DATA) {
  let name = L.name;
  if (existing.indexOf(name) !== -1) name = name + " (To Do)";
  let n = 2; while (existing.indexOf(name) !== -1) name = L.name + " (To Do " + (n++) + ")";
  const list = app.List({ name: name });
  app.lists.push(list);
  existing.push(name);
  lists++;
  const target = app.lists.byName(name);
  for (const it of L.items) {
    const props = { name: it.t };
    if (it.n) props.body = it.n;
    if (it.p) props.priority = it.p;
    if (it.f) props.flagged = true;
    if (it.r && !it.c) { props.remindMeDate = new Date(it.r); }
    if (it.d) { props.alldayDueDate = day(it.d); }
    if (it.c) props.completed = true;
    try { target.reminders.push(app.Reminder(props)); }
    catch (e) { delete props.flagged; delete props.alldayDueDate; if (it.d) props.dueDate = day(it.d); target.reminders.push(app.Reminder(props)); }
    made++;
  }
}
"Done: added " + made + " reminders in " + lists + " new lists.";
`;
}

// Google Tasks: the plan the browser executes against the Tasks API.
// Google Tasks has a single level of subtasks, plain-text notes (max 8192 chars) and due *dates* only.
function googlePlan(m) {
  const plan = m.lists.map(l => ({
    id: l.id,
    title: l.name.slice(0, 1024),
    tasks: l.tasks.map(t => {
      const extra = [t.reminder && !t.completed ? `Reminder: ${t.reminder.slice(0, 16).replace("T", " ")}` : null,
                     t.recurrence ? `Repeats: ${t.recurrence.text} (set this again in Google Tasks)` : null,
                     t.important ? "★ Important" : null, t.categories.length ? "Categories: " + t.categories.join(", ") : null,
                     ...t.links.map(k => k.url || k.name)].filter(Boolean);
      const notes = [t.notes, extra.join("\n")].filter(Boolean).join("\n\n").slice(0, 8000);
      const body = { title: t.title.slice(0, 1024), status: t.completed ? "completed" : "needsAction" };
      if (notes) body.notes = notes;
      if (t.due) body.due = t.due + "T00:00:00.000Z";
      if (t.completed && t.completedAt) body.completed = new Date(t.completedAt).toISOString();
      return { id: t.id, body, steps: t.steps.map(s => ({ title: s.title.slice(0, 1024) || "(step)", status: s.done ? "completed" : "needsAction" })) };
    }),
  }));
  // The To Do ids are only for remembering what was already written (googleMove below). One that is
  // missing or repeated becomes null, so that list or task can never be mistaken for one already done.
  const uniq = items => { const seen = new Set(); for (const x of items) x.id = typeof x.id === "string" && x.id && !seen.has(x.id) ? (seen.add(x.id), x.id) : null; };
  uniq(plan); plan.forEach(l => uniq(l.tasks));
  return plan;
}

// Google Tasks progress, so a move that stopped partway (expired access, lost connection, rate limit)
// continues when the button is pressed again instead of writing a second copy of every list.
// `prog` is a Map the page keeps in memory only: To Do list id → { gid, title, tasks }, where tasks is a
// Map of To Do task id → { gid, steps, sprev } (Google ids, steps written so far, last step's Google id).
// Nothing is read back from Google for this: it is only what this page wrote and was told in reply.
//
// What the plan needs in writes (one per task and per step), and how much of it is already in Google.
function googleLeft(plan, prog) {
  let total = 0, done = 0, lists = 0;
  for (const L of plan) {
    const st = L.id == null ? null : prog.get(L.id);
    if (st) lists++;
    for (const t of L.tasks) {
      total += 1 + t.steps.length;
      const rec = st && t.id != null ? st.tasks.get(t.id) : null;
      if (rec) done += 1 + Math.min(rec.steps, t.steps.length);
    }
  }
  return { total, done, left: total - done, lists };
}
// Writes what is left of the plan. `call(path, method, body)` is the page's Tasks API request (a fake in
// the tests) and rejects with an Error carrying `.status`. It is used for three things only: listing the
// task lists (for their names), creating a list, creating a task. Nothing in Google is updated or deleted.
async function googleMove(plan, prog, call, on) {
  on = on || {};
  const enc = encodeURIComponent, total = googleLeft(plan, prog).total;
  let done = 0, wrote = 0;
  const page = await call("users/@me/lists?maxResults=100");
  const existing = new Set((page.items || []).map(x => x.title));
  // A list written earlier whose name this Google account doesn't have (deleted or renamed since, or a
  // different account this time) is started again. Skipped when Google has more list names than one page.
  if (!page.nextPageToken) for (const [id, st] of prog) if (!existing.has(st.title)) prog.delete(id);
  if (on.progress) on.progress(0, total, "");
  for (const L of plan) {
    let st = L.id == null ? null : prog.get(L.id), resumed = !!st, restarted = false;
    const before = done;
    for (;;) {
      if (!st) {
        let title = L.title; if (existing.has(title)) title = (L.title + " (from To Do)").slice(0, 1024);
        let n = 2; while (existing.has(title)) title = `${L.title} (from To Do ${n++})`;
        existing.add(title);
        const made = await call("users/@me/lists", "POST", { title });
        st = { gid: made.id, title: made.title || title, tasks: new Map() };   // the name as Google saved it
        if (L.id != null) prog.set(L.id, st);
      }
      try {
        let prev = null;
        for (const t of L.tasks) {
          let rec = t.id == null ? null : st.tasks.get(t.id);
          if (!rec) {
            const made = await call(`lists/${enc(st.gid)}/tasks${prev ? "?previous=" + enc(prev) : ""}`, "POST", t.body);
            rec = { gid: made.id, steps: 0, sprev: null }; wrote++;
            if (t.id != null) st.tasks.set(t.id, rec);
          }
          prev = rec.gid;
          for (let i = rec.steps; i < t.steps.length; i++) {
            const ms = await call(`lists/${enc(st.gid)}/tasks?parent=${enc(rec.gid)}${rec.sprev ? "&previous=" + enc(rec.sprev) : ""}`, "POST", t.steps[i]);
            rec.sprev = ms.id; rec.steps = i + 1; wrote++;
          }
          done += 1 + t.steps.length;
          if (on.progress) on.progress(done, total, L.title);
        }
        break;
      } catch (e) {
        // 404 for a list remembered from an earlier attempt: it isn't in this Google account (any more).
        // Forget it and write this list from the start, once.
        if (!resumed || e.status !== 404) throw e;
        prog.delete(L.id); st = null; resumed = false; restarted = true; done = before;
      }
    }
    if (on.list) on.list(st.title, L.tasks.length, restarted);
  }
  return { total, done, wrote };
}
// What a Tasks API error response means: `retry` = wait and send the same request again.
function googleError(status, j) {
  const s = JSON.stringify(j || {});
  if (status === 401) return { kind: "auth", retry: false };                 // access expired or withdrawn
  if (/dailyLimitExceeded/.test(s)) return { kind: "daily", retry: false };  // the day's quota is used up; waiting seconds won't help
  if (status === 429 || status >= 500 || (status === 403 && /rateLimitExceeded|userRateLimitExceeded|quotaExceeded|backendError/.test(s))) return { kind: "busy", retry: true };
  return { kind: "other", retry: false };
}

const CORE = { utcDate, dueDay, moment, htmlToText, bodyText, recurrence, normTask, normList, buildModel, filterModel, stats,
               toJSON, toCSV, toMarkdown, toHTML, todoistCSV, todoistChunks, thingsItems, thingsChunks, remindersScript, googlePlan, googleLeft, googleMove, googleError, esc };
if (typeof module !== "undefined" && module.exports) module.exports = CORE; else root.CORE = CORE;
})(typeof window !== "undefined" ? window : globalThis);
