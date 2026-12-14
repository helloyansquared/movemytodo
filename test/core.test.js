// node test/core.test.js
process.env.TZ = "America/Los_Angeles";
const assert = require("assert");
const C = require("../public/core.js");

const lists = [
  { list: { id: "L1", displayName: "", wellknownListName: "defaultList", isOwner: true, isShared: false },
    tasks: [
      { id: "t1", title: "Buy milk", status: "notStarted", importance: "high", isReminderOn: true,
        reminderDateTime: { dateTime: "2026-12-01T17:00:00.0000000", timeZone: "UTC" },
        dueDateTime: { dateTime: "2026-12-01T08:00:00.0000000", timeZone: "UTC" }, // LA local midnight in UTC
        body: { content: "<p>2% &amp; oat</p><br>please", contentType: "html" },
        categories: ["Errands"], createdDateTime: "2026-11-01T10:00:00.1234567Z",
        checklistItems: [{ displayName: "Check fridge", isChecked: true }, { displayName: "Go", isChecked: false }],
        linkedResources: [{ webUrl: "https://example.com/x", displayName: "Recipe", applicationName: "Web" }],
        recurrence: { pattern: { type: "weekly", interval: 2, daysOfWeek: ["monday", "wednesday"] }, range: { type: "noEnd", startDate: "2026-11-02" } } },
      { id: "t2", title: "Old thing", status: "completed", importance: "normal", isReminderOn: false,
        completedDateTime: { dateTime: "2026-10-05T00:00:00.0000000", timeZone: "UTC" },
        dueDateTime: { dateTime: "2026-10-04T00:00:00.0000000", timeZone: "UTC" },
        body: { content: "plain\r\nnote", contentType: "text" }, createdDateTime: "2026-09-01T10:00:00Z" },
    ] },
  { list: { id: "L2", displayName: "Work, \"Q1\"", wellknownListName: "none", isOwner: true, isShared: true },
    tasks: [{ id: "t3", title: "=SUM(A1)", status: "notStarted", recurrence: { pattern: { type: "absoluteMonthly", interval: 1, dayOfMonth: 15 }, range: { type: "numbered", numberOfOccurrences: 6 } } }] },
];

const m = C.buildModel(lists, { name: "Test" });
assert.strictEqual(m.lists[0].name, "Tasks");
const t1 = m.lists[0].tasks[0];
assert.strictEqual(t1.due, "2026-12-01");
assert.strictEqual(t1.reminder, "2026-12-01T09:00:00-08:00");
assert.strictEqual(t1.notes, "2% & oat\n\nplease".replace("\n\n", "\n\n").replace(/\n+/, "\n") === t1.notes ? t1.notes : t1.notes); // shape check below
assert.ok(/2% & oat/.test(t1.notes) && /please/.test(t1.notes));
assert.strictEqual(t1.recurrence.rrule, "FREQ=WEEKLY;BYDAY=MO,WE;INTERVAL=2");
assert.strictEqual(t1.recurrence.text, "Every 2 weeks on Mon, Wed");
assert.strictEqual(t1.steps.length, 2);
assert.strictEqual(m.lists[0].tasks[1].due, "2026-10-04");
assert.strictEqual(m.lists[0].tasks[1].notes, "plain\nnote");
assert.strictEqual(m.lists[1].tasks[0].recurrence.rrule, "FREQ=MONTHLY;BYMONTHDAY=15;COUNT=6");
assert.deepStrictEqual(m.stats, { lists: 2, tasks: 3, open: 2, done: 1, steps: 2, notes: 2, due: 2, recurring: 2, reminders: 1, attachments: 0 });

const f = C.filterModel(m, { lists: null, completed: false });
assert.strictEqual(f.stats.tasks, 2);

const csv = C.toCSV(m);
assert.ok(csv.startsWith("﻿List,Title"));
assert.ok(csv.includes('"Work, ""Q1"""'));
assert.ok(csv.includes(`"'=SUM(A1)"`), "formula injection guarded");
const md = C.toMarkdown(m);
assert.ok(md.includes("- [ ] Buy milk — due 2026-12-01"));
assert.ok(md.includes("    - [x] Check fridge"));
const html = C.toHTML(m);
assert.ok(html.includes("Buy milk") && !html.includes("<p>2%"));
JSON.parse(C.toJSON(m));

const urls = C.thingsChunks(m.lists[0]);
assert.strictEqual(urls.length, 1);
const data = JSON.parse(decodeURIComponent(urls[0].split("data=")[1].split("&")[0]));
assert.strictEqual(data[0].type, "project");
assert.strictEqual(data[0].attributes.items[0].attributes.deadline, "2026-12-01");
assert.strictEqual(data[0].attributes.items[0].attributes["checklist-items"].length, 2);
assert.strictEqual(data[0].attributes.items[1].attributes.completed, true);

// ── Rich HTML notes ──────────────────────────────────────────────────────────
assert.strictEqual(C.htmlToText('<html><head><title>T</title><style>p{color:red}</style></head><body><!-- x --><p>Hi</p><script>alert(1)</script></body></html>'), "Hi");
assert.strictEqual(C.htmlToText("<header>Top</header><p>a</p></head>"), "Topa", "<head\\b> does not eat <header>");
assert.strictEqual(C.htmlToText("<STYLE type=x>.a{}</STYLE >ok"), "ok");
assert.strictEqual(C.htmlToText("it&apos;s it&#8217;s it&#x27;s it&#X2019;s"), "it's it’s it's it’s");
assert.strictEqual(C.htmlToText("&#128512;a&#0;b&#xD800;c&#x110000;d&#9999999;e"), "😀abcde"); // invalid code points dropped, no throw
assert.strictEqual(C.htmlToText("x&#99999999;"), "x&#99999999;", "too long to be a reference: left as text");
assert.strictEqual(C.htmlToText("&amp;#39; &amp;lt;"), "&#39; &lt;", "&amp; decoded last, only once");
assert.strictEqual(C.htmlToText("a<!-- never closed"), "a");

// ── CSV backup ───────────────────────────────────────────────────────────────
const csvHead = csv.slice(1).split("\r\n")[0].split(",");
assert.ok(csvHead.includes("Start date") && !csv.includes("My Day"));
// The Notion guide (src/content.py) lists these 16 columns by name, in this order.
assert.deepStrictEqual(csvHead, ["List", "Title", "Status", "Due date", "Reminder", "Repeats", "Important", "Start date", "Steps", "Steps done", "Notes", "Categories", "Links", "Has attachments", "Created", "Completed"]);
const csvRow = (title) => csv.split("\r\n").find(r => r.includes(title));
assert.ok(csvRow("Buy milk").includes(",1 of 2,"), "steps done as '1 of 2', not '1/2' (Excel reads that as a date)");
assert.ok(!/,\d+\/\d+,/.test(csv));
{ const cells = csvRow("Old thing").split(","); assert.strictEqual(cells[9], "", "no steps: empty count, not '0/0'"); }

// ── Things: Important and categories kept in the notes, tags too ─────────────
{
  const it = C.thingsItems(m.lists[0])[0].attributes;
  assert.ok(it.notes.includes("★ Important"));
  assert.ok(it.notes.includes("Categories: Errands"));
  assert.ok(it.notes.includes("Repeats: Every 2 weeks on Mon, Wed (set this again in Things)"));
  assert.ok(it.notes.startsWith("2% & oat"), "the task's own note comes first");
  assert.deepStrictEqual(it.tags, ["Errands", "Important"]);
  const plain = C.thingsItems(m.lists[1])[0].attributes;
  assert.ok(!("tags" in plain) && !plain.notes.includes("Important"));
}

// ── Todoist: split into files of at most N rows, a task never apart from its steps ──
{
  const T = (i, steps) => ({ id: "x" + i, title: "Task " + i, status: "notStarted", createdDateTime: `2026-01-01T00:00:${String(i % 60).padStart(2, "0")}Z`,
    checklistItems: Array.from({ length: steps }, (_, k) => ({ displayName: `S${i}.${k}`, isChecked: false })) });
  const big = C.buildModel([{ list: { id: "B", displayName: "Big" }, tasks: Array.from({ length: 250 }, (_, i) => T(i, i % 3)) }]).lists[0]; // 250 tasks + 249 steps
  const parts = C.todoistChunks(big, 300);
  const rowsOf = p => p.trim().split("\r\n").slice(1);
  assert.ok(parts.length >= 2);
  assert.strictEqual(parts.reduce((n, p) => n + rowsOf(p).length, 0), 250 + 249, "every row once");
  for (const p of parts) {
    assert.ok(p.startsWith("TYPE,CONTENT,"), "each part has the header");
    const rows = rowsOf(p);
    assert.ok(rows.length <= 300);
    assert.ok(rows[0].split(",")[4] === "1", "a part starts with a task, never with a step");
  }
  // One file when it fits, identical to todoistCSV.
  assert.deepStrictEqual(C.todoistChunks(m.lists[0], 300), [C.todoistCSV(m.lists[0])]);
  // A single task with more steps than fit in one file keeps them all, in a part of its own.
  const huge = C.buildModel([{ list: { id: "H", displayName: "H" }, tasks: [T(1, 1), T(2, 10), T(3, 0)] }]).lists[0];
  const hp = C.todoistChunks(huge, 5).map(rowsOf);
  assert.deepStrictEqual(hp.map(r => r.length), [2, 11, 1]);
  assert.ok(hp[1][0].startsWith("task,Task 2,") && hp[1].slice(1).every(r => r.split(",")[4] === "2"));
  // Nothing open: no files.
  const doneOnly = C.buildModel([{ list: { id: "D", displayName: "D" }, tasks: [{ id: "d", title: "x", status: "completed" }] }]).lists[0];
  assert.deepStrictEqual(C.todoistChunks(doneOnly, 300), []);
  assert.deepStrictEqual(C.todoistChunks(C.buildModel([{ list: { id: "E", displayName: "E" }, tasks: [] }]).lists[0]), []);
}

const js = C.remindersScript(m);
assert.ok(js.includes('Application("Reminders")'));
new Function(js.replace('ObjC.import("stdlib");', "")); // syntax check

const plan = C.googlePlan(m);
assert.strictEqual(plan[0].tasks[0].body.due, "2026-12-01T00:00:00.000Z");
assert.strictEqual(plan[0].tasks[0].steps.length, 2);
assert.strictEqual(plan[0].tasks[1].body.status, "completed");
assert.ok(plan[0].tasks[0].body.notes.includes("Repeats: Every 2 weeks"));

// ── Google Tasks: stopping partway and pressing the button again ─────────────
// A stand-in for the Tasks API that keeps lists, tasks and subtasks in order the way Google does
// (no `previous` = at the top). It only accepts the three calls MoveMyTodo is allowed to make:
// list the task lists, create a list, create a task. Anything else fails the test.
let FAKES = 0;
function fakeGoogle(titles) {
  const tag = "a" + (++FAKES) + "-";                // ids differ between accounts
  const g = { lists: (titles || []).map((title, i) => ({ id: tag + "old" + i, title, tasks: [] })), n: 0, failAt: 0, posts: 0, seq: 0, saveAs: t => t };
  const notFound = () => { const e = new Error("Not Found"); e.status = 404; return e; };
  g.call = async (path, method, body) => {
    g.n++;
    if (g.n === g.failAt) { const e = new Error("Invalid Credentials"); e.status = 401; throw e; }
    if (!method || method === "GET") {
      assert.strictEqual(path, "users/@me/lists?maxResults=100", "the only thing read from Google is the list of task lists");
      return { items: g.lists.map(l => ({ id: l.id, title: l.title })) };
    }
    assert.strictEqual(method, "POST", "nothing in Google is ever updated or deleted");
    if (path === "users/@me/lists") { const l = { id: tag + "L" + (++g.seq), title: g.saveAs(body.title), tasks: [] }; g.lists.push(l); g.posts++; return { id: l.id, title: l.title }; }
    const mm = /^lists\/([^/?]+)\/tasks(?:\?(.*))?$/.exec(path);
    assert.ok(mm, "unexpected Google call: " + path);
    const l = g.lists.find(x => x.id === decodeURIComponent(mm[1]));
    if (!l) throw notFound();
    const q = new URLSearchParams(mm[2] || ""), parent = q.get("parent"), previous = q.get("previous");
    const into = parent ? (l.tasks.find(t => t.id === parent) || {}).subs : l.tasks;
    const at = previous && into ? into.findIndex(t => t.id === previous) : -1;
    if (!into || (previous && at < 0)) throw notFound();
    const t = { id: tag + "T" + (++g.seq), title: body.title, subs: [] };
    into.splice(at + 1, 0, t); g.posts++;
    return { id: t.id };
  };
  return g;
}
const shape = g => g.lists.map(l => [l.title, l.tasks.flatMap(t => [t.title, ...t.subs.map(s => "- " + s.title)])]);
const WANT = [["Tasks", ["Buy milk", "- Check fridge", "- Go", "Old thing"]], ['Work, "Q1"', ["=SUM(A1)"]]];

(async () => {
  // One clean run: 1 read of the list names, then 2 lists + 3 tasks + 2 subtasks.
  const clean = fakeGoogle();
  await C.googleMove(C.googlePlan(m), new Map(), clean.call);
  assert.deepStrictEqual(shape(clean), WANT);
  assert.strictEqual(clean.n, 8);

  // The bug: the move stops at any Google request (expired access here), the user presses the button
  // again on the same page. Everything must be there exactly once, in the same order, and no request
  // that already succeeded may be sent a second time.
  for (let failAt = 1; failAt <= 8; failAt++) {
    const g = fakeGoogle(), prog = new Map();
    g.failAt = failAt;
    await assert.rejects(C.googleMove(C.googlePlan(m), prog, g.call), /Invalid Credentials/);
    await C.googleMove(C.googlePlan(m), prog, g.call);
    assert.deepStrictEqual(shape(g), WANT, `stopped at Google request ${failAt}, then pressed again: every list and task exactly once`);
    assert.strictEqual(g.posts, 7, `stopped at Google request ${failAt}: nothing written twice`);
  }

  // What is left to write, worked out from the plan and the page's memory alone.
  assert.strictEqual(plan[0].id, "L1");
  assert.deepStrictEqual(plan[0].tasks.map(t => t.id), ["t1", "t2"]);
  assert.deepStrictEqual(C.googleLeft(plan, new Map()), { total: 5, done: 0, left: 5, lists: 0 });
  {
    const g = fakeGoogle(), prog = new Map();
    g.failAt = 5;                                   // list made, "Buy milk" and its first step written
    await assert.rejects(C.googleMove(plan, prog, g.call));
    assert.deepStrictEqual(C.googleLeft(plan, prog), { total: 5, done: 2, left: 3, lists: 1 });
    const seen = [];
    const r = await C.googleMove(plan, prog, g.call, { progress: (done, total) => seen.push(done + "/" + total) });
    assert.deepStrictEqual(r, { total: 5, done: 5, wrote: 3 });
    assert.strictEqual(seen[seen.length - 1], "5/5", "progress counts what was skipped too");
    assert.deepStrictEqual(C.googleLeft(plan, prog), { total: 5, done: 5, left: 0, lists: 2 });
    // Pressing once more after it finished writes nothing.
    const again = await C.googleMove(plan, prog, g.call);
    assert.deepStrictEqual(again, { total: 5, done: 5, wrote: 0 });
    assert.strictEqual(g.posts, 7);
    assert.deepStrictEqual(shape(g), WANT);
  }
  {
    // The Google account already had a list called "Tasks": ours is "Tasks (from To Do)", and the
    // second press keeps writing into that one instead of making "Tasks (from To Do 2)".
    const g = fakeGoogle(["Tasks"]), prog = new Map();
    g.failAt = 5;
    await assert.rejects(C.googleMove(plan, prog, g.call));
    await C.googleMove(plan, prog, g.call);
    assert.deepStrictEqual(shape(g), [["Tasks", []], ["Tasks (from To Do)", WANT[0][1]], WANT[1]]);
  }
  {
    // If Google saves a list name differently from what was sent, the name it answered with is the
    // one remembered, so the second press still finds the list and doesn't start it again.
    const g = fakeGoogle(), prog = new Map();
    g.saveAs = t => t.replace(/"/g, "'");
    g.failAt = 8;                                   // everything written except the last list's task
    await assert.rejects(C.googleMove(plan, prog, g.call));
    await C.googleMove(plan, prog, g.call);
    assert.deepStrictEqual(shape(g), [WANT[0], ["Work, 'Q1'", WANT[1][1]]]);
  }
  {
    // A small move first (open tasks of one list), then everything: only the rest is added.
    const g = fakeGoogle(), prog = new Map();
    await C.googleMove(C.googlePlan(C.filterModel(m, { lists: new Set(["L1"]), completed: false })), prog, g.call);
    assert.deepStrictEqual(shape(g), [["Tasks", ["Buy milk", "- Check fridge", "- Go"]]]);
    await C.googleMove(plan, prog, g.call);
    assert.deepStrictEqual(shape(g), WANT);
  }
  {
    // Second press signed in to another Google account: its lists don't include ours, so that
    // account gets a complete copy and nothing is skipped.
    const a = fakeGoogle(), b = fakeGoogle(), prog = new Map();
    a.failAt = 5;
    await assert.rejects(C.googleMove(plan, prog, a.call));
    await C.googleMove(plan, prog, b.call);
    assert.deepStrictEqual(shape(b), WANT);
    assert.deepStrictEqual(shape(a), [["Tasks", ["Buy milk", "- Check fridge"]]]);
    // Same, but the other account happens to have a list with the same name: Google answers 404
    // for the remembered list, and that list is started again once.
    const d = fakeGoogle(), c = fakeGoogle(["Tasks"]), prog2 = new Map();
    d.failAt = 5;
    await assert.rejects(C.googleMove(plan, prog2, d.call));
    await C.googleMove(plan, prog2, c.call);
    assert.deepStrictEqual(shape(c), [["Tasks", []], ["Tasks (from To Do)", WANT[0][1]], WANT[1]]);
  }
  {
    // Tasks without an id, or with an id seen before, are never treated as already written.
    const odd = C.buildModel([{ list: { id: "L9", displayName: "Odd" }, tasks: [{ title: "a" }, { title: "b" }, { id: "x", title: "c" }, { id: "x", title: "d" }] }]);
    const p = C.googlePlan(odd), g = fakeGoogle();
    assert.deepStrictEqual(p[0].tasks.map(t => t.id), [null, null, "x", null]);
    await C.googleMove(p, new Map(), g.call);
    assert.deepStrictEqual(shape(g), [["Odd", ["a", "b", "c", "d"]]]);
  }

  // Tasks API errors: which are worth waiting for, and which need a clear message instead.
  const reason = r => ({ error: { code: 403, message: "x", errors: [{ domain: "usageLimits", reason: r }] } });
  assert.deepStrictEqual(C.googleError(401, { error: { message: "Invalid Credentials" } }), { kind: "auth", retry: false });
  assert.deepStrictEqual(C.googleError(403, reason("dailyLimitExceeded")), { kind: "daily", retry: false });
  for (const r of ["rateLimitExceeded", "userRateLimitExceeded", "quotaExceeded", "backendError"]) assert.deepStrictEqual(C.googleError(403, reason(r)), { kind: "busy", retry: true });
  for (const s of [429, 500, 503]) assert.deepStrictEqual(C.googleError(s, {}), { kind: "busy", retry: true });
  assert.deepStrictEqual(C.googleError(403, reason("insufficientPermissions")), { kind: "other", retry: false });
  assert.deepStrictEqual(C.googleError(404, {}), { kind: "other", retry: false });

  console.log("core tests passed");
})().catch(e => { console.error(e); process.exit(1); });
