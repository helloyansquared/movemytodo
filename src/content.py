# All MoveMyTodo page copy. FAQ text feeds both the visible FAQ and the FAQPage JSON-LD.
# Facts about the Microsoft To Do retirement checked against Microsoft's transition notice as reported on
# 18–25 November 2026 (Planner blog post of 18 Nov; coverage by 9to5Mac, MakeUseOf, Office Watch, LazyAdmin).
# Re-checked on 6 December 2026 against Microsoft's support page, the Planner blog, the Microsoft 365 roadmap, and
# Todoist's, TickTick's, Cultured Code's, Superlist's and Apple's own pages.
PUBLISHED = "2026-11-26"
LAST_UPDATED = "2026-11-26"   # about; a guide with its own "updated" uses that
HOME_UPDATED = "2026-12-14"   # 12-14: Google OAuth verified; free 25-task move restored for Google Tasks. 12-13: Pro works on up to 10 browsers, smart default tab, free-limit notices.
PRIVACY_UPDATED = "2026-12-15"   # privacy text last changed (12-15: full list of what is stored in the browser; 11-29: how Google data is protected, and deletion)
TERMS_UPDATED = "2026-12-14"   # terms text last changed (12-14: license works on up to 10 browsers)
CHECKED = "6 December 2026"   # Microsoft retirement facts, Microsoft export status, Planner table, Todoist importer table
# What each destination app can take through an import (compare table note, alternatives table): not re-checked on
# 6 December 2026 (Google Tasks having no import is a claim of absence), so it keeps its own date.
APPS_CHECKED = "26 November 2026"
# Notion Help (CSV import) and TickTick Help (Microsoft To Do import) facts on the Notion and TickTick guides.
GUIDES_CHECKED = "14 December 2026"
GOOGLE_PAGES_CHECKED = "19 December 2026"   # Google Tasks help (add or edit a task, repeating tasks, shared tasks), Zapier and Power Automate To Do pages
APPLE_PAGES_CHECKED = "19 December 2026"   # Apple help: Use Reminders on iPhone (102484), add accounts in Reminders, share lists, Reminders on iCloud.com
BATCH3_CHECKED = "19 December 2026"   # Microsoft "Moving from Microsoft To Do to Microsoft Planner" (Outlook Tasks, Planner My tasks), Todoist and TickTick download pages
INTEGRATIONS_CHECKED = "18 December 2026"   # Zapier and Power Automate To Do connector pages, Google Tasks help, Microsoft retirement guidance
TICKTICK_HELP_BACKUP = "https://help.ticktick.com/articles/7055781405648748544"   # "Data Backup and Import"
TICKTICK_HELP_IMPORT = "https://help.ticktick.com/articles/7055781474263367680"   # "Import from Other Apps"
MS_STORE = "https://apps.microsoft.com/detail/9n08h3r2q7pk"
EMAIL = "hello@yansquared.com"
GITHUB = "https://github.com/helloyansquared/movemytodo"
PRICE = "6.99"
FREE_N = 25
# Google approved the Tasks scope on 2026-12-14. Flip together with GOOGLE_REVIEW in src/index.html.
GOOGLE_REVIEW = False
# Same sentence everywhere it's needed (page, FAQ, llms.txt), so AI answers quote one version.
GOOGLE_NOTE = "Google Tasks is part of MoveMyTodo Pro while Google reviews the app, because Google limits unverified apps to 100 users."
MAKER = "Yan"
MS_SOURCE = "https://support.microsoft.com/en-us/planner/to-do-to-planner"
TODOIST_IMPORTER = "https://www.todoist.com/importer/microsoft-todo"
# Dated log of what changed in Microsoft's guidance or on this site (newest first). Shown on the shutdown page.
CHANGELOG = [
    ("2026-12-06", "Checked Microsoft's support page again: Microsoft's export tool is still not available, and Planner's updated My tasks is still due to start rolling out in December 2026. Corrected the Todoist importer's launch date to November 20, 2026."),
    ("2026-11-26", "Checked Microsoft's support page again: Microsoft's export tool is still not available. Added guides for Planner and Todoist."),
    ("2026-11-20", "Todoist launched a free Microsoft To Do importer that works on every Todoist plan."),
    ("2026-11-18", "Microsoft announced that the To Do apps retire on June 30, 2027."),
]

DEFINITION = ("Microsoft is retiring the Microsoft To Do apps on June 30, 2027, on the web, Windows, Mac, iPhone and Android. "
              "Your lists don't move anywhere by themselves: personal accounts get no replacement app, and work or school accounts "
              "are pointed to Planner, but existing To Do tasks are not copied into it.")

FACTS_ROWS = [
    ("Announced", "November 18, 2026, in a Microsoft Planner blog post and the To Do transition guide."),
    ("Shutdown date", "June 30, 2027. The To Do apps stop working on web, Windows, Mac, iOS and Android."),
    ("Personal accounts", "Outlook.com, Hotmail, Live and Microsoft 365 Personal or Family get no replacement. Microsoft says to choose another task app."),
    ("Work or school accounts", "Moved to Planner (“My tasks” is being redesigned from December 2026). Existing To Do tasks and lists are <b>not</b> migrated into it; they stay visible in Planner until June 30, 2027."),
    ("Microsoft's export", f"Promised before the shutdown, but not available as of {CHECKED}. Microsoft hasn't said what format it will use, and says an export doesn't mean another app can import it."),
    ("Your data", "Retiring the apps doesn't by itself schedule your task data for deletion, but there will be no app to see it in."),
    ("What reads To Do today", "Microsoft Graph, the official API that apps like MoveMyTodo use with your permission. Microsoft says the To Do service, APIs and sync retire later, on dates it hasn't announced."),
]

def facts_table():
    rows = "".join(f'<tr><th scope="row">{a}</th><td>{b}</td></tr>' for a, b in FACTS_ROWS)
    return (f'<table class="facts"><caption>Microsoft To Do retirement: key facts (checked {CHECKED})</caption>{rows}</table>'
            f'<p class="src">Source: <a href="{MS_SOURCE}">Microsoft Support, “Moving from Microsoft To Do to Microsoft Planner”</a>, and Microsoft\'s Planner blog post of November 18, 2026.</p>')

# What each destination keeps. y = kept, n = not kept, text = how it's handled.
COMPARE_HEAD = ["", "Google Tasks", "Apple Reminders (Mac)", "Things 3", "Free CSV / Markdown"]
COMPARE_ROWS = [
    ("Lists", "y:New list each", "y:New list each", "y:Project each", "y:Column / heading"),
    ("Steps", "y:Subtasks", "Checklist in notes", "y:Checklist items", "y:Kept"),
    ("Notes and links", "y:Kept", "y:Kept", "y:Kept", "y:Kept"),
    ("Due dates", "y:Kept (date only)", "y:Kept", "y:Deadline", "y:Kept"),
    ("Reminder times", "Written into notes", "y:Kept", "y:“When” + time", "y:Kept"),
    ("Repeating tasks", "Written into notes", "Written into notes", "Written into notes", "y:Kept as text + rule"),
    ("Important / flagged", "Noted with ★", "y:Flag + priority", "Noted with ★ (+ tag if it exists in Things)", "y:Kept"),
    ("Completed tasks", "y:Marked done", "y:Marked done", "y:Logged", "y:Kept with date"),
    ("File attachments", "n:Not moved", "n:Not moved", "n:Not moved", "n:Marked in the CSV (Has attachments)"),
]

def compare_table():
    def cell(v):
        if v.startswith("y:"): return f'<td class="y">✓ {v[2:]}</td>'
        if v.startswith("n:"): return f'<td class="n">{v[2:]}</td>'
        return f"<td>{v}</td>"
    head = "".join(f'<th scope="col">{h}</th>' for h in COMPARE_HEAD)
    body = "".join(f'<tr><th scope="row">{r[0]}</th>{"".join(cell(v) for v in r[1:])}</tr>' for r in COMPARE_ROWS)
    return f'<div style="overflow-x:auto"><table class="cmp"><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div><p style="font-size:14.5px;color:#5b6478">Google Tasks, Apple Reminders and Things can’t take a repeat rule through an import, so MoveMyTodo writes it into the task’s notes (for example “Repeats: Every 2 weeks on Mon”) and you set it again in two taps. Checked {APPS_CHECKED}.</p>'

QA = {
    "when": ("When is Microsoft To Do shutting down?",
             "Microsoft To Do stops working on June 30, 2027, on the web, Windows, Mac, iPhone and Android. Microsoft announced it on November 18, 2026. Personal accounts get no replacement; work and school accounts are pointed to Planner."),
    "migrate": ("Will my To Do tasks move to Planner or another app automatically?",
                "No. Microsoft says existing To Do tasks and lists will not migrate to Planner, and personal accounts can't use Planner at all. You have to export or move them yourself before June 30, 2027."),
    "export": ("How do I export Microsoft To Do?",
               f"Sign in to MoveMyTodo with your Microsoft account and download a free backup as CSV (opens in Excel and Google Sheets), Markdown, JSON or a printable page. Microsoft's own export isn't available yet as of {CHECKED}."),
    "official": ("Does Microsoft have an official way to export To Do?",
                 f"Not one made for To Do yet. Microsoft says it will provide a way to export To Do data before the apps retire and will add instructions when the details are finalized; as of {CHECKED} there are none. Its support link titled “Exporting your Microsoft To Do account” now opens the guide “Export your Outlook.com mailbox”, which uses desktop Outlook (new or classic Outlook for Windows, or legacy Outlook for Mac) to save an Outlook.com mailbox as a .pst file, or .olm on a Mac. Microsoft says that file holds a copy of your email, contacts and calendar; the guide doesn't mention tasks."),
    "excel": ("Can you export a Microsoft To Do list to Excel?",
              "Yes. MoveMyTodo downloads every Microsoft To Do list as a free CSV file that opens in Excel or Google Sheets, with one row per task and columns for list, title, status, due date, reminder, repeats, steps and notes."),
    "account": ("Can I move Microsoft To Do lists to another Microsoft account?",
                "It wouldn't help for long: Microsoft To Do retires on June 30, 2027 for every account, so a second Microsoft account loses it on the same day. Download a free CSV backup of your lists and take them to the app you'll use next."),
    "google": ("Can I move Microsoft To Do to Google Tasks?",
               "Yes. MoveMyTodo signs in to Google Tasks with your permission and creates a list for each To Do list, with steps as subtasks, notes, due dates and completed tasks. Google Tasks has no import button of its own." + (f" {GOOGLE_NOTE} Until Google finishes reviewing MoveMyTodo, Google shows an extra “Google hasn't verified this app” screen first; choose Advanced there to continue." if GOOGLE_REVIEW else "")),
    "apple": ("Can I move Microsoft To Do to Apple Reminders?",
              "Yes, on a Mac: MoveMyTodo makes an import file that adds a Reminders list for each To Do list, with notes, due dates, reminder times and flags, and iCloud syncs it to your iPhone. Without a Mac, see the free iPhone method in our Apple Reminders guide."),
    "safe": ("Is it safe to sign in? What can MoveMyTodo see?",
             "MoveMyTodo asks Microsoft for read-only access to your tasks, so it cannot change or delete anything in To Do. Your tasks are read straight into your browser tab and are never sent to or stored on our servers. Close the tab and they're gone."),
    "cost": ("Is MoveMyTodo free?",
             (f"Scanning, the full backup (CSV, Markdown, JSON, printable) and Todoist files are free with no limits. Moving to Apple Reminders or Things is free for up to {FREE_N} tasks from one list; MoveMyTodo Pro moves everything, including to Google Tasks, for ${PRICE} once. {GOOGLE_NOTE}" if GOOGLE_REVIEW else
              f"Scanning and the full backup (CSV, Markdown, JSON, printable) are free with no limits. Moving to Google Tasks, Apple Reminders or Things is free for up to {FREE_N} tasks from one list; MoveMyTodo Pro moves everything for ${PRICE} once.")),
    "work": ("Does it work with a work or school account?",
             "Often, but not always. Some organisations only let you sign in to apps an admin has approved; if you see an admin-approval message, ask your IT team or use the free backup another way. Personal Microsoft accounts work straight away."),
    "repeat": ("What happens to repeating tasks and reminders?",
               "Due dates move everywhere. Google Tasks, Apple Reminders and Things can't receive a repeat rule through an import, so MoveMyTodo writes it into the task's notes, for example “Repeats: Every month on day 1”, and you set it again in the new app."),
    "todoist": ("What about Todoist or TickTick?",
                "Both have their own free Microsoft To Do importers, so you don't need MoveMyTodo to get there. Todoist's importer (launched November 20, 2026, free on every plan) copies the lists you choose with due dates, reminders and steps; TickTick's is in its web app under Settings → Integrations & Import. MoveMyTodo is for the apps without an importer: Google Tasks, Apple Reminders and Things 3. Either way, download the free backup first so you keep a copy you control."),
    "things": ("Can I move Microsoft To Do to Things 3?",
               "Yes. Things 3 has no Microsoft To Do importer, but MoveMyTodo turns each To Do list into a Things project through Things' own link feature: steps become checklist items and due dates become deadlines. Important and categories are written into each to-do's notes, and also added as tags when tags with those names already exist in Things (Things skips tags it doesn't have). Open MoveMyTodo on the Mac, iPhone or iPad where Things is installed and tap the buttons it makes."),
    "zapier": ("Can Zapier or IFTTT move my existing Microsoft To Do lists to Google Tasks?",
               "Not as a one-time move. Automation services such as Zapier and IFTTT run when a trigger fires, for example when a new task is created after you switch the automation on. That suits keeping two apps in step from then on, but it doesn't copy the lists, steps and notes you already have. To bring existing lists across once, use a tool that reads every list, such as MoveMyTodo, and keep the free backup either way."),
    "duplicates": ("What happens if I run MoveMyTodo twice?",
                   "Nothing is overwritten. For Google Tasks, if a move stops partway, pressing the button again on the same open page continues where it left off and doesn't write anything twice. A fresh move (after a reload or a new scan) adds new lists: in Google Tasks a list whose name is already taken is called “… (from To Do)”, and in Apple Reminders “… (To Do)”. Things 3 adds a new project each time, even with the same name. Nothing already in the new app is changed or deleted, so delete any extra copy you don't want."),
    "best": ("What's the best Microsoft To Do alternative?",
             "It depends on what you need and how much moving you want to do. Todoist and TickTick have their own free importers; Superlist keeps a live sync with To Do; Google Tasks, Apple Reminders and Things 3 are simpler or Apple-only apps without an importer, which is where MoveMyTodo helps. Work and school accounts are pointed to Planner, but tasks aren't copied into it."),
    "deleted": ("Will moving delete anything from To Do?",
                "No. MoveMyTodo only reads To Do, and in the new app it only adds new lists, never changing or deleting the lists you already have there."),
    "planner": ("Can I import Microsoft To Do into Planner?",
                "No. Microsoft says existing To Do tasks and lists will not migrate to Planner, and it hasn't published an import. Work and school accounts can still see old To Do tasks in Planner until June 30, 2027. To keep them after that, download a backup (CSV, Markdown or JSON) and recreate the tasks you still need in Planner. MoveMyTodo can't write to Planner."),
    "planner_see": ("Can I still see my To Do tasks in Planner?",
                    "Yes, until June 30, 2027, for work and school accounts. Microsoft says you can view and manage existing To Do tasks in Planner until then, but not after. Personal Microsoft accounts can't use Planner at all."),
    "todoist_free": ("Does Todoist's Microsoft To Do importer work on the free plan?",
                     "Yes. Todoist says its importer works on every plan, including the free Beginner plan. Each To Do list becomes a Todoist project, and the Beginner plan allows 5 active personal projects, so pick up to 5 lists, merge small ones first, or upgrade. Every Todoist plan allows 300 active tasks per project."),
    "todoist_repeat": ("Do repeating tasks and reminders move to Todoist?",
                       "Mostly. Todoist's importer copies due dates, reminders and steps; a repeating task whose schedule Todoist can't match arrives as a one-time task, and reminders or files over your plan's limits are skipped. Todoist emails a summary of what changed."),
    "notion": ("Can I import Microsoft To Do into Notion?",
               "Yes, through a CSV file. Download MoveMyTodo's free CSV backup, then in Notion on desktop or the web choose Settings → Import in the sidebar, or type /import on a page, and pick the file. Each task becomes a page in a Notion database and each column becomes a property. Notion's CSV import isn't available in its mobile apps."),
    "csv_cols": ("What columns are in MoveMyTodo's CSV backup?",
                 "Sixteen: List, Title, Status, Due date, Reminder, Repeats, Important, Start date, Steps, Steps done, Notes, Categories, Links, Has attachments, Created and Completed. There's one row per task, and the file opens in Excel, Google Sheets, Notion or any app that reads CSV."),
    "notion_again": ("If I import the CSV into Notion again, does it update my tasks?",
                     "No. A standard CSV import adds new rows and doesn't update the ones already there, so importing the same file twice gives you two copies of each task. Import once when you're ready, or delete the first database before importing a newer file."),
    "obsidian": ("Can I export Microsoft To Do to Obsidian?",
                 "Yes. MoveMyTodo's free Markdown backup is one .md file with a heading for each To Do list and every task as a Markdown checkbox, with steps as indented checkboxes and notes as quotes. Put it in your vault folder and Obsidian opens it like any other note, with no plugin needed."),
    "obsidian_sync": ("Will Obsidian stay in sync with Microsoft To Do?",
                      "No. The Markdown file is a one-time copy. Ticking a box in Obsidian doesn't change To Do, and tasks you add to To Do later aren't in the file. Download a fresh file if you need a newer copy."),
    "ticktick": ("Can TickTick import Microsoft To Do?",
                 "Yes. TickTick has its own Microsoft To Do importer. On the web, click your avatar in the top left, then Settings → Integrations & Import, and choose Microsoft To Do; in TickTick's iPhone and Android apps it's under Settings → Import & Integration. Download a backup of your lists first, so you keep a copy outside both apps."),
    "ticktick_sync": ("Does TickTick keep syncing with Microsoft To Do after the import?",
                      "No. It's a one-time import, not a live sync: tasks you add or change in To Do afterwards don't show up in TickTick. Import when you're ready to switch, and add new tasks in TickTick from then on."),
    "ticktick_limits": ("Will all my lists fit on TickTick's free plan?",
                        "It depends on how many lists and tasks you have. TickTick's free and Premium plans have different limits on lists and tasks, and plans change, so check TickTick's current limits before importing a big account. Merging small lists in To Do first, or importing only the lists you still use, helps you stay under them."),
    "int_google": ("Does Microsoft To Do integrate with Google Tasks, Gmail or Google Calendar?",
                   "Not natively. Microsoft To Do has no built-in connection to Google Tasks, Gmail or Google Calendar. Automation services can link them: Zapier has Microsoft To Do triggers and actions, and Power Automate has To Do connectors. They copy tasks as they're created or changed, not the lists you already have. If you move to Google Tasks, Gmail and Google Calendar show your tasks in their side panel without any setup."),
    "int_after": ("Will my Microsoft To Do integrations keep working after June 30, 2027?",
                  "Not for long, and Microsoft hasn't given a date. The To Do apps retire on June 30, 2027. Microsoft says the To Do service, its Graph API and sync retire later, on dates it hasn't announced, and integrations such as Zapier and Power Automate run on that API. Flagged Outlook emails appear in To Do today; Microsoft hasn't said what replaces that. Plan to rebuild each integration in your new app."),
    "gt_sync": ("Can Microsoft To Do sync with Google Tasks?",
                "Not by itself. Neither app has a built-in sync or an import for the other. Zapier and Power Automate can copy each new To Do task into Google Tasks from the day you switch them on, but not the lists you already have, and they depend on Microsoft's To Do API. To bring everything across, move your lists once with MoveMyTodo."),
    "gt_gmail": ("Can I turn a Gmail email into a Microsoft To Do task?",
                 "Only with an automation service such as Zapier or Power Automate; Gmail has no button for Microsoft To Do. Gmail's own button is Add to Tasks, which creates a Google Tasks task linked to the email. In Outlook, flagging an email adds it to To Do's Flagged email list."),
    "gcal": ("Can I see Microsoft To Do tasks in Google Calendar?",
             "Not natively. Microsoft To Do has no Google Calendar integration, so its due dates don't appear there. An automation can create a calendar event for each new task, but an event isn't a task you can tick off. If you move your lists to Google Tasks, every task with a date shows in Google Calendar on that day."),
    "gt_vs": ("Is Google Tasks a good replacement for Microsoft To Do?",
              "For simple personal lists, yes: it's free, has subtasks, dates, repeating tasks and stars, and it's built into Gmail and Google Calendar. It's a weaker fit if you share lists, attach files, rely on My Day or want a Windows or Mac app."),
    "gt_missing": ("What does Google Tasks lack compared with Microsoft To Do?",
                   "My Day, file attachments, shared lists, groups of lists, a separate reminder time and desktop apps for Windows and Mac. A Google Tasks task with subtasks also can't repeat."),
    "ar_sync": ("Can Microsoft To Do sync with Apple Reminders?",
                "Yes, while To Do's service is running. Add your Outlook.com or Exchange account to Reminders on an iPhone, iPad or Mac and your To Do lists appear in the Reminders app. They stay in your Microsoft account, To Do's steps don't show, and the lists go away when Microsoft switches the service off."),
    "ar_keep": ("Will my To Do lists stay in Apple Reminders after Microsoft To Do shuts down?",
                "Only the ones you copied to iCloud. Lists shown through an Outlook or Exchange account live in your Microsoft account and disappear from Reminders when the To Do service ends. Move them to an iCloud list, by hand on an iPhone or with MoveMyTodo's import file on a Mac, and keep a free backup."),
    "ar_vs": ("Is Apple Reminders a good replacement for Microsoft To Do?",
              "On Apple devices, yes: it's free and built in, with subtasks, alerts by time or place, repeats, flags, tags and shared lists. It's a poor fit if you also use Android or a Windows PC, because there it only works through iCloud.com in a browser."),
    "ar_android": ("Does Apple Reminders work on Android or Windows?",
                   "There's no Reminders app for Android or Windows. You can open your reminders at iCloud.com in a web browser, which covers the basics. If you switch between Apple and non-Apple devices every day, Google Tasks, Todoist or TickTick fit better."),
    "xl_back": ("Can I import the Excel file back into Microsoft To Do or another app?",
                "Not into Microsoft To Do, which has no import. Notion imports the CSV as a database, and MoveMyTodo makes Todoist CSV files in Todoist's own format. Google Tasks and Apple Reminders can't import a spreadsheet; MoveMyTodo moves lists to them directly."),
    "ol_tasks": ("Is Outlook Tasks being discontinued with Microsoft To Do?",
                 "No. Microsoft says classic Outlook's native Tasks is separate from the To Do experience hosted in Outlook and will continue working and syncing with Exchange. The Microsoft To Do apps retire on June 30, 2027."),
    "ol_flag": ("What happens to flagged emails and the To Do button in Outlook?",
                "Microsoft hasn't said. Its retirement guidance says existing To Do entry points across Microsoft 365 will be updated, without details, and doesn't mention flagged emails. Keep a backup of your lists so nothing depends on that answer."),
    "pl_personal": ("Can I use Planner with a personal Microsoft account?",
                    "No. Microsoft says Planner is not available for personal Microsoft accounts, including Microsoft 365 Personal and Family, and suggests choosing another task-management app."),
    "dk_win": ("Is there a Microsoft replacement for the To Do app on Windows?",
               "Not a desktop app. Microsoft points work and school accounts to Planner on the web and in Teams, and says native Planner apps for Windows and Mac are not planned as replacements. Classic Outlook's Tasks keeps working. Personal accounts get no replacement app."),
    "dk_keep": ("Will the Microsoft To Do desktop app keep working after June 30, 2027 if I don't update it?",
                "Don't plan on it. Microsoft says the To Do apps retire on June 30, 2027 on every platform, and that the service and sync behind them retire later on dates it hasn't announced. An installed app can't sync once that service is gone, so back up your lists and move before then."),
    "after": ("What if I wait until after June 30, 2027?",
              "The apps will be gone, and Microsoft hasn't promised how long the export or API will keep working after that. Back up now; it takes a minute and costs nothing."),
}
HOME_FAQ = ["when", "migrate", "export", "google", "apple", "safe", "cost", "work", "repeat", "todoist", "deleted", "after"]

PAGES = [
  {
    "slug": "microsoft-to-do-to-google-tasks",
    "updated": "2026-12-18",
    "crumb": "To Do → Google Tasks",
    "title": "Move Microsoft To Do to Google Tasks (Lists, Steps, Dates)",
    "description": "Google Tasks has no import button. Move every Microsoft To Do list to Google Tasks with steps as subtasks, notes and due dates, in about two minutes.",
    "h1": "How to move Microsoft To Do to Google Tasks",
    "answer": "Yes, in 5 steps: Google Tasks has no import button, so MoveMyTodo copies your lists through Google's Tasks API. You sign in to Microsoft (read-only), pick your lists, then connect Google Tasks: each To Do list becomes a Google Tasks list, steps become subtasks, and notes, due dates and completed tasks come along.",
    "faq": ["google", "zapier", "duplicates", "repeat", "safe", "cost"],
    "links": ["microsoft-to-do-integrations", "microsoft-to-do-to-apple-reminders", "export-microsoft-to-do", "microsoft-to-do-shutting-down"],
    "body": """
<h2>Steps</h2>
<ol>
<li>On <a href="/#app">MoveMyTodo</a>, click <b>Sign in with Microsoft</b> and use the account you use for To Do. Microsoft asks you to allow <i>read</i> access to your tasks.</li>
<li>Check the numbers (lists, tasks, steps) and untick any lists you don't want. Download the free CSV backup while you're there.</li>
<li>In <b>Move to your new app</b>, choose <b>Google Tasks</b> and click <b>Connect Google Tasks &amp; move</b>.""" + (f""" {GOOGLE_NOTE} Until you unlock Pro, the button reads <b>Move to Google Tasks with Pro</b>; after you unlock it, it reads <b>Connect Google Tasks &amp; move</b>.""" if GOOGLE_REVIEW else "") + """</li>
<li>Pick your Google account and allow access to Google Tasks. """ + ("""While Google's review of MoveMyTodo isn't finished, Google first shows an extra screen saying “Google hasn't verified this app”; choose <b>Advanced</b> there to continue. """ if GOOGLE_REVIEW else "") + """The lists appear in Google Tasks as they're written; a big account takes a few minutes.</li>
<li>Open <a href="https://tasks.google.com/">tasks.google.com</a>, Gmail's side panel or the Google Tasks app on Android or iPhone to check them. Tasks with a due date also show in Google Calendar on that day.</li>
</ol>
""" + ("" if GOOGLE_REVIEW else """<p style="overflow-wrap:anywhere">Google has verified MoveMyTodo for one permission only: Google Tasks (<code>https://www.googleapis.com/auth/tasks</code>). It doesn't ask for Gmail, Drive or Calendar. It reads the names of your existing task lists, so a new list never takes the name of one you already have, and it only adds lists and tasks: nothing already in Google Tasks is changed or deleted.</p>
<p>You can move up to """ + str(FREE_N) + """ tasks from one list for free to see how they arrive. Moving every list is part of MoveMyTodo Pro, $""" + PRICE + """ once.</p>
""") + """<p>On Windows you can also open MoveMyTodo from the <a href=\"""" + MS_STORE + """\">Microsoft Store</a>; it's the same tool as this website. Any current web browser works too.</p>
<h2>What carries over</h2>
<table class="facts"><caption>Microsoft To Do → Google Tasks</caption>
<tr><th scope="row">Lists</th><td>A new Google Tasks list for each To Do list. If you already have a list with the same name, the new one is called “… (from To Do)”.</td></tr>
<tr><th scope="row">Steps</th><td>Become subtasks (Google Tasks allows one level), ticked if they were done.</td></tr>
<tr><th scope="row">Notes and links</th><td>Copied into the task's details. Google allows about 8,000 characters per note.</td></tr>
<tr><th scope="row">Due dates</th><td>Copied. Google Tasks stores a date, not a time.</td></tr>
<tr><th scope="row">Reminders and repeats</th><td>Written into the notes (“Reminder: 2026-12-03 09:00”, “Repeats: Every month on day 1”). Google's Tasks API can't set them, so add them again for the tasks that need them.</td></tr>
<tr><th scope="row">Completed tasks</th><td>Optional. Moved as completed, under “Completed” in each list.</td></tr>
<tr><th scope="row">Order</th><td>Open tasks first (oldest first), then completed tasks. Microsoft's API doesn't share the order you dragged tasks into in To Do, so that custom order isn't kept.</td></tr>
</table>
<h2>Without a tool</h2>
<p>For a few tasks, retyping is fine. For more, there's no file you can upload to Google Tasks: it has no import menu, and Google Calendar's import creates events, not tasks. Automation services such as Zapier only copy <i>new</i> tasks as they're created, not the ones you already have.</p>
"""
  },
  {
    "slug": "microsoft-to-do-to-apple-reminders",
    "updated": "2026-12-18",
    "crumb": "To Do → Apple Reminders",
    "title": "Move Microsoft To Do to Apple Reminders (Mac & iPhone)",
    "description": "Move Microsoft To Do lists into Apple Reminders with notes, due dates and reminder times. A one-command Mac import, plus a free method for iPhone.",
    "h1": "How to move Microsoft To Do to Apple Reminders",
    "answer": "Yes, in 4 steps on a Mac (or 3 free steps on an iPhone): Apple Reminders has no import button, but a Mac can add reminders from a script. MoveMyTodo reads your To Do lists (read-only) and gives you an import file; one Terminal command adds a Reminders list for each To Do list, with notes, due dates, reminder times and flags, and iCloud syncs them to your iPhone and iPad.",
    "faq": ["apple", "repeat", "deleted", "cost"],
    "links": ["microsoft-to-do-to-google-tasks", "export-microsoft-to-do", "microsoft-to-do-shutting-down"],
    "body": """
<h2>On a Mac</h2>
<ol>
<li>On <a href="/#app">MoveMyTodo</a>, sign in with Microsoft and pick your lists.</li>
<li>Open the <b>Apple Reminders</b> tab and click <b>Download the Reminders import file</b>. It saves <code>import-to-reminders.js</code> to Downloads.</li>
<li>Open Terminal (⌘ Space, type “Terminal”) and run:<pre><code>osascript -l JavaScript ~/Downloads/import-to-reminders.js</code></pre></li>
<li>Allow Terminal to control Reminders when macOS asks. When it prints “Done: added … reminders”, open Reminders.</li>
</ol>
<p>The script only adds new lists. If you already have a Reminders list with the same name, the new one is called “… (To Do)”. Make sure iCloud is turned on for Reminders (System Settings → your name → iCloud) so the lists reach your iPhone.</p>
<h2>What carries over</h2>
<table class="facts"><caption>Microsoft To Do → Apple Reminders</caption>
<tr><th scope="row">Lists</th><td>A new Reminders list for each To Do list.</td></tr>
<tr><th scope="row">Notes, links</th><td>Copied into the reminder's notes.</td></tr>
<tr><th scope="row">Due dates and reminders</th><td>Due dates become all-day due dates; reminder times become alerts.</td></tr>
<tr><th scope="row">Important</th><td>Flagged, with high priority.</td></tr>
<tr><th scope="row">Steps</th><td>Listed in the notes as a checklist (“◻︎ Passport”). Apple's scripting interface can't create subtasks.</td></tr>
<tr><th scope="row">Repeats</th><td>Written into the notes; set them again in Reminders.</td></tr>
<tr><th scope="row">Completed tasks</th><td>Optional; added and marked completed.</td></tr>
</table>
<h2 id="iphone">On an iPhone or iPad, without a Mac</h2>
<p>There's a free route that uses Apple's own Exchange support, while To Do still works:</p>
<ol>
<li>On the iPhone, open <b>Settings → Apps → Reminders → Reminders Accounts → Add Account</b> (on older iOS: Settings → Mail → Accounts → Add Account) and choose <b>Outlook.com</b>. Sign in with your To Do account and turn on <b>Reminders</b>.</li>
<li>Open Reminders. Your To Do lists appear under the Outlook account.</li>
<li>Open each list, tap <b>⋯ → Select Reminders</b>, select all, tap the folder icon and move them to an <b>iCloud</b> list.</li>
</ol>
<p>Limits: To Do's steps, file attachments and some repeat rules don't come through this way, and anything left in the Outlook account disappears when To Do's service is switched off. Download the <a href="/#backup">free backup</a> first so you keep a full copy.</p>
"""
  },
  {
    "slug": "export-microsoft-to-do",
    "updated": "2026-12-10",
    "crumb": "Export To Do",
    "title": "How to Export Microsoft To Do to Excel, CSV or PDF (Free)",
    "description": "Microsoft To Do has no export button and Microsoft's promised export isn't out yet. Download every list, step and due date as CSV, Markdown, JSON or a printable page.",
    "h1": "How to export Microsoft To Do (free)",
    "answer": f"Microsoft To Do has no export button, and the export Microsoft promised before the June 30, 2027 shutdown isn't available yet (checked {CHECKED}). MoveMyTodo reads your lists through Microsoft's official API, read-only, and downloads them for free as CSV for Excel or Google Sheets, Markdown, JSON or a printable page, including steps, notes, due dates, reminders and repeat rules.",
    "faq": ["export", "official", "excel", "account", "safe", "after", "work"],
    "links": ["microsoft-to-do-shutting-down", "microsoft-to-do-to-google-tasks", "microsoft-to-do-to-apple-reminders", "microsoft-to-do-to-notion", "microsoft-to-do-to-obsidian"],
    "body": """
<h2>Steps</h2>
<ol>
<li>Go to <a href="/#app">MoveMyTodo</a> and click <b>Sign in with Microsoft</b>.</li>
<li>Allow read access to your tasks. Your lists load into the page.</li>
<li>Untick lists you don't need and choose whether to include completed tasks.</li>
<li>Click <b>CSV for Excel / Sheets</b>, <b>Markdown</b>, <b>JSON</b> or <b>Printable page</b>. For a PDF, open the printable page and print it to PDF.</li>
</ol>
<h2>What's in the export</h2>
<table class="facts"><caption>Columns in the CSV</caption>
<tr><th scope="row">List, Title, Status</th><td>One row per task, open or completed.</td></tr>
<tr><th scope="row">Due date, Reminder, Repeats</th><td>Due day, reminder time with your time zone, and the repeat rule in words (the JSON also has it as an iCalendar RRULE).</td></tr>
<tr><th scope="row">Steps</th><td>All steps in one cell, ticked or not, plus a “2 of 5” count (formatted so Excel doesn't turn it into a date).</td></tr>
<tr><th scope="row">Notes, Categories, Links</th><td>As in To Do. Formatting is turned into plain text.</td></tr>
<tr><th scope="row">Created, Completed</th><td>Dates for your own records.</td></tr>
</table>
<p>File attachments aren't downloaded; the export marks which tasks have them so you can save those files from To Do.</p>
<h2>Other ways to export</h2>
<table class="cmp"><thead><tr><th scope="col">Method</th><th scope="col">Gets</th><th scope="col">Good for</th></tr></thead><tbody>
<tr><th scope="row">MoveMyTodo (this site)</th><td>Every list, step, note, date and repeat rule</td><td>Anyone; runs in the browser</td></tr>
<tr><th scope="row">Desktop Outlook → export the mailbox to .pst</th><td>An Outlook data file of the whole mailbox; <a href="https://support.microsoft.com/en-us/outlook/export-your-outlook-com-mailbox">Microsoft's guide</a> lists email, contacts and calendar and doesn't mention tasks</td><td>Outlook.com accounts with desktop Outlook; not a spreadsheet</td></tr>
<tr><th scope="row">Open-source command-line exporters</th><td>JSON or CSV</td><td>People comfortable registering an app and running scripts</td></tr>
<tr><th scope="row">Microsoft's own export</th><td>Not available yet</td><td>Waiting; format unknown</td></tr>
<tr><th scope="row">Copy or print each list</th><td>Titles only</td><td>A handful of tasks</td></tr>
</tbody></table>
<h2 id="official-export">When Microsoft's own export arrives</h2>
<p>Microsoft says it will offer a way to export To Do data before June 30, 2027, but it hasn't said when, what format it will use or what it includes (checked """ + CHECKED + """). It has also said an export doesn't mean another app can import it. When it ships, we'll test it and update this page with what it contains, and add a way to move that file to Google Tasks, Apple Reminders or Things 3. Until then, a backup you make today is the safe option.</p>
"""
  },
  {
    "slug": "microsoft-to-do-shutting-down",
    "updated": "2026-12-06",
    "crumb": "To Do shutdown",
    "title": "Microsoft To Do Shutting Down June 30, 2027: What to Do",
    "description": "Microsoft To Do retires June 30, 2027 and nothing migrates automatically. Key dates, what happens to your tasks, and how to back up and move them.",
    "h1": "Microsoft To Do is shutting down: what to do now",
    "answer": "Microsoft To Do retires on June 30, 2027, on every platform. Personal accounts get no replacement and work or school accounts are pointed to Planner, but existing To Do tasks aren't moved anywhere. Back up your lists now, pick a new app, and move them while To Do still works.",
    "faq": ["when", "migrate", "after", "todoist"],
    "links": ["export-microsoft-to-do", "microsoft-to-do-to-planner", "microsoft-to-do-to-google-tasks", "microsoft-to-do-to-apple-reminders"],
    "body": """
<h2>Key facts</h2>
{FACTS}
<h2>What to do, in order</h2>
<ol>
<li><b>Back up today.</b> A <a href="/export-microsoft-to-do/">free export</a> takes a minute and protects you whatever happens to Microsoft's own export.</li>
<li><b>Pick your new app.</b> Google Tasks if you live in Gmail or Android; Apple Reminders if you're on iPhone and Mac; Todoist or TickTick for more power. See <a href="/#compare">what moves to each</a>.</li>
<li><b>Move your lists.</b> <a href="/microsoft-to-do-to-google-tasks/">To Google Tasks</a>, <a href="/microsoft-to-do-to-apple-reminders/">to Apple Reminders</a> or <a href="/microsoft-to-do-to-things-3/">to Things 3</a> with MoveMyTodo. Todoist and TickTick have their own free importers; see <a href="/microsoft-to-do-alternatives/">where each app stands</a>.</li>
<li><b>Set repeats and shared lists again.</b> Repeating tasks keep their rule in the notes; shared lists need re-sharing in the new app.</li>
<li><b>Keep To Do until you're happy.</b> Nothing is deleted when you move; check the new app for a week, then stop using To Do.</li>
</ol>
<h2>Work and school accounts</h2>
<p>Planner's new “My tasks” page starts rolling out in December 2026 and will hold new private tasks. Your old To Do tasks stay visible in Planner until June 30, 2027 but are not copied into it, so export anything you want to keep. If your organisation requires admin approval for apps, ask IT before using any third-party tool. More detail: <a href="/microsoft-to-do-to-planner/">what moves from To Do to Planner</a>.</p>
<h2 id="updates">Updates</h2>
{CHANGELOG}
"""
  },
  {
    "slug": "microsoft-to-do-to-things-3",
    "updated": "2026-12-18",
    "crumb": "To Do → Things 3",
    "title": "How to Move Microsoft To Do to Things 3 (Lists, Steps, Due Dates)",
    "description": "Things 3 can't import Microsoft To Do. Move each To Do list into a Things project with steps as checklist items, due dates as deadlines and notes intact, on Mac, iPhone or iPad.",
    "h1": "How to move Microsoft To Do to Things 3",
    "answer": "Yes, in 5 steps: Things 3 has no Microsoft To Do importer, so MoveMyTodo reads your To Do lists (read-only) and hands them to Things through Things' own link feature. Each list becomes a Things project with its tasks, steps as checklist items, notes, due dates as deadlines and reminder times. Important and categories go into the notes, and become tags too when those tags already exist in Things. It works on the Mac, iPhone or iPad where Things is installed.",
    "faq": ["things", "repeat", "safe", "cost"],
    "links": ["microsoft-to-do-alternatives", "microsoft-to-do-to-apple-reminders", "export-microsoft-to-do"],
    "body": """
<h2>Steps</h2>
<ol>
<li>On the device where Things is installed, open <a href="/#app">MoveMyTodo</a> and click <b>Sign in with Microsoft</b>. Allow read access to your tasks.</li>
<li>Untick any lists you don't want and download the free backup while you're there.</li>
<li>In <b>Move to your new app</b>, choose <b>Things 3</b> and click <b>Make my Things buttons</b>. You get one button per list (big lists are split into parts of 40 tasks).</li>
<li>Tap the first button. Things opens and asks whether to enable Things URLs; choose <b>Enable</b>. The list arrives as a new project.</li>
<li>Go back to the page and tap the next button. Wait for Things to finish each one before tapping the next.</li>
</ol>
<p>If nothing happens when you tap a button, check the setting in Things: on a Mac, <b>Things → Settings → General → Enable Things URLs</b>; on iPhone or iPad, <b>Settings → General → Things URLs</b>.</p>
<h2>What moves</h2>
<table class="facts"><caption>Microsoft To Do → Things 3</caption>
<tr><th scope="row">Lists</th><td>A new Things project for each list. Nothing already in Things is changed.</td></tr>
<tr><th scope="row">Steps</th><td>Checklist items inside the to-do, ticked or not.</td></tr>
<tr><th scope="row">Due dates and reminders</th><td>Due date becomes the deadline; a reminder becomes “When” with the same time.</td></tr>
<tr><th scope="row">Notes, links, categories</th><td>Notes and links are kept. Important (“★ Important”) and categories (“Categories: …”) are written into the notes, and also added as tags if tags with those names already exist in Things; Things skips tags it doesn't have.</td></tr>
<tr><th scope="row">Completed tasks</th><td>Added as completed, so they go to the Logbook.</td></tr>
<tr><th scope="row">Repeating tasks</th><td>The rule is written into the notes (for example “Repeats: Every week on Thu”); set it again in Things.</td></tr>
<tr><th scope="row">File attachments</th><td>Not moved. Save them from To Do first.</td></tr>
</table>
<h2>The other route: through Apple Reminders</h2>
<p>Things can import from Apple Reminders (on a Mac: <b>File → Import → Import From Reminders</b>), so another way is To Do → Reminders → Things. It works, but it's two hops, and Things doesn't import lists that sit inside Reminders groups, so drag those out first. Things' own help page explains the import. Moving straight from To Do keeps steps as checklists, which the Reminders route loses.</p>
<h2>Before you start</h2>
<ul>
<li>Things is a paid app for Mac, iPhone and iPad and syncs through its own Things Cloud. You need it installed on the device you use for the move.</li>
<li>You can try one list of up to 25 tasks for free. Moving all your lists is part of MoveMyTodo Pro.</li>
<li>To Do keeps your tasks until you stop using it, so you can compare both apps for a while.</li>
</ul>
"""
  },
  {
    "slug": "microsoft-to-do-alternatives",
    "updated": "2026-12-18",
    "crumb": "To Do alternatives",
    "title": "Microsoft To Do Alternatives: Where to Go and How Your Tasks Get There",
    "description": "Microsoft To Do retires June 30, 2027. Compare Todoist, TickTick, Superlist, Google Tasks, Apple Reminders, Things 3 and Planner by how your existing lists get there.",
    "h1": "Microsoft To Do alternatives, compared by how your tasks get there",
    "answer": "Every to-do app can replace Microsoft To Do; the hard part is bringing years of lists with you. Todoist and TickTick have free To Do importers and Superlist can sync with To Do, while Google Tasks, Apple Reminders and Things 3 have no importer, which is the gap MoveMyTodo fills. Work and school accounts are pointed to Planner, but existing tasks aren't copied into it.",
    "faq": ["best", "migrate", "todoist", "after"],
    "links": ["microsoft-to-do-integrations", "microsoft-to-do-shutting-down", "microsoft-to-do-to-todoist", "microsoft-to-do-to-ticktick", "microsoft-to-do-to-planner", "microsoft-to-do-to-google-tasks", "microsoft-to-do-to-things-3", "microsoft-to-do-to-notion", "microsoft-to-do-to-obsidian"],
    "body": """
<h2>How your lists get to each app</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col">App</th><th scope="col">How To Do lists get there</th><th scope="col">Good fit if you</th></tr></thead><tbody>
<tr><th scope="row">Todoist</th><td>Its own free importer (since November 20, 2026): pick lists, and due dates, reminders and steps come along. <a href="/microsoft-to-do-to-todoist/">Step by step</a>.</td><td>Want natural-language dates, filters and apps everywhere.</td></tr>
<tr><th scope="row">TickTick</th><td>Its own importer in the web app: Settings → Integrations &amp; Import → Microsoft To Do. <a href="/microsoft-to-do-to-ticktick/">Step by step</a>.</td><td>Want a calendar view, habits and a timer in one app.</td></tr>
<tr><th scope="row">Superlist</th><td>A live two-way sync with To Do for the lists you choose (titles, completion and due dates).</td><td>Liked Wunderlist; it's made by Wunderlist's original team.</td></tr>
<tr><th scope="row">Google Tasks</th><td>No importer. <a href="/microsoft-to-do-to-google-tasks/">MoveMyTodo</a> writes your lists through Google's Tasks API.</td><td>Live in Gmail, Google Calendar or Android and want it free and simple.</td></tr>
<tr><th scope="row">Apple Reminders</th><td>No importer. <a href="/microsoft-to-do-to-apple-reminders/">MoveMyTodo</a> makes a Mac import file; on iPhone there's a free route through an Outlook account.</td><td>Use iPhone, iPad and Mac and want it free and built in.</td></tr>
<tr><th scope="row">Things 3</th><td>No To Do importer. <a href="/microsoft-to-do-to-things-3/">MoveMyTodo</a> sends lists to Things as projects; or go through Reminders.</td><td>Are on Apple devices and want a carefully designed paid app.</td></tr>
<tr><th scope="row">Microsoft Planner</th><td>Work and school accounts only. Existing To Do tasks are not copied in; they stay visible in Planner until June 30, 2027. <a href="/microsoft-to-do-to-planner/">What moves</a>.</td><td>Have a work account and your organisation uses Planner.</td></tr>
<tr><th scope="row">Notion, Excel, Obsidian</th><td>Import the free CSV or Markdown <a href="/export-microsoft-to-do/">backup</a>: <a href="/microsoft-to-do-to-notion/">CSV into Notion</a>, <a href="/microsoft-to-do-to-obsidian/">Markdown into Obsidian</a>.</td><td>Want tasks inside notes or a spreadsheet.</td></tr>
</tbody></table></div>
<p>Checked """ + APPS_CHECKED + """. Apps change their import options; check the app's own help pages before you rely on one.</p>
<p>Need Gmail, Google Calendar or Zapier to keep working? See <a href="/microsoft-to-do-integrations/">Microsoft To Do integrations and what replaces them</a>.</p>
<h2>Three questions to decide</h2>
<ol>
<li><b>Which devices do you use?</b> Only Apple devices: Reminders or Things. Android or Windows too: Google Tasks, Todoist or TickTick.</li>
<li><b>Do you share lists?</b> Shared lists don't move as shared with any method; you re-share them in the new app. Check that it supports sharing the way your family or team needs before you move.</li>
<li><b>Free or paid?</b> Google Tasks and Reminders are free. Todoist and TickTick have free plans with limits. Things is a one-time purchase per device.</li>
</ol>
<h2>Whichever you choose</h2>
<p>Download a <a href="/export-microsoft-to-do/">free backup</a> first, so you keep a copy that doesn't depend on Microsoft or the new app. Then move, and keep To Do for a week or two until you're sure everything arrived.</p>
"""
  },
  {
    "slug": "microsoft-to-do-integrations",
    "updated": "2026-12-19",
    "crumb": "To Do integrations",
    "title": "Microsoft To Do Integrations: Google Tasks, Gmail, Calendar, Todoist & After June 2027",
    "description": "Which apps Microsoft To Do connects to today (Outlook, Zapier, Power Automate), why there's no Google Tasks, Gmail or Calendar integration, and what replaces each one when To Do retires.",
    "h1": "Microsoft To Do integrations: what connects today, and what to use after June 2027",
    "answer": "Microsoft To Do connects natively only to Microsoft's own apps, such as flagged Outlook emails. It has no built-in integration with Google Tasks, Gmail, Google Calendar or Todoist; those links go through automation services like Zapier or Power Automate, which copy new or changed tasks, not your existing lists. The To Do apps retire on June 30, 2027, so the lasting fix is to move your lists once to an app that integrates with the tools you use.",
    "faq": ["int_google", "int_after", "zapier", "todoist"],
    "links": ["microsoft-to-do-alternatives", "microsoft-to-do-to-google-tasks", "microsoft-to-do-to-todoist", "microsoft-to-do-shutting-down"],
    "body": """
<h2>Microsoft To Do integrations, one by one</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col">Integration people search for</th><th scope="col">What exists today</th><th scope="col">After To Do retires</th></tr></thead><tbody>
<tr><th scope="row">Google Tasks</th><td>No built-in integration. Zapier can copy new To Do tasks into Google Tasks from the moment you turn it on.</td><td>Move your lists to Google Tasks once (<a href="/microsoft-to-do-to-google-tasks/">how</a>); Google Tasks then works inside Gmail and Google Calendar by itself.</td></tr>
<tr><th scope="row">Gmail</th><td>No built-in integration. Power Automate and Zapier can create a To Do task from an email.</td><td>Google Tasks sits in Gmail's side panel, and you can turn an email into a task there. <a href="https://support.google.com/tasks/answer/7675772" rel="noopener">Google's help</a>.</td></tr>
<tr><th scope="row">Google Calendar</th><td>No built-in integration. To Do due dates don't appear in Google Calendar.</td><td>Google Tasks opens in Google Calendar, and tasks with a due date show on that day.</td></tr>
<tr><th scope="row">Todoist</th><td>No live sync. Todoist's free importer copies your To Do lists once (since November 20, 2026).</td><td><a href="/microsoft-to-do-to-todoist/">Import once</a>, then use Todoist's own integrations.</td></tr>
<tr><th scope="row">TickTick</th><td>No live sync. TickTick's importer copies your lists once.</td><td><a href="/microsoft-to-do-to-ticktick/">Import once</a>.</td></tr>
<tr><th scope="row">Notion, Obsidian</th><td>No built-in integration.</td><td>Import the free backup: <a href="/microsoft-to-do-to-notion/">CSV into Notion</a>, <a href="/microsoft-to-do-to-obsidian/">Markdown into Obsidian</a>.</td></tr>
<tr><th scope="row">Outlook (flagged email)</th><td>Built in: flagging an email puts it in To Do's Flagged email list.</td><td>Microsoft says To Do entry points across Microsoft 365 will be updated, without details yet; it hasn't said what happens to flagged emails. <a href="/is-outlook-tasks-going-away/">What stays in Outlook</a>.</td></tr>
<tr><th scope="row">Zapier</th><td>Microsoft To Do app with triggers (new task, updated task, completed task, new list) and actions (create task or list, complete task). <a href="https://zapier.com/apps/microsoft-todo/integrations" rel="noopener">Zapier's page</a>.</td><td>Runs on Microsoft's To Do API, which Microsoft says retires later on an unannounced date.</td></tr>
<tr><th scope="row">Power Automate</th><td>Microsoft's own To Do connectors, for work or school accounts and a <a href="https://learn.microsoft.com/en-us/connectors/todoconsumer/" rel="noopener">Consumer connector</a>. <a href="https://support.microsoft.com/en-us/todo/using-microsoft-to-do-with-power-automate" rel="noopener">Microsoft's help</a>.</td><td>Same: depends on the To Do API. Work accounts can move flows to Planner.</td></tr>
<tr><th scope="row">Superlist</th><td>A live two-way sync with the To Do lists you choose.</td><td>Ends when To Do's sync ends; Superlist then holds the lists.</td></tr>
</tbody></table></div>
<p>Checked """ + INTEGRATIONS_CHECKED + """ against each service's own page and Microsoft's retirement guidance. Services change their connectors; check the service's own page before you rely on one.</p>
<h2>Why an integration isn't a migration</h2>
<p>Zapier, Power Automate and similar services run when something happens, such as a new task being added after you switch the automation on. That's good for keeping two apps in step, but it doesn't copy the lists, steps and notes you already have, and it stops when To Do's API stops. To bring everything across once, <a href="/export-microsoft-to-do/">download a free backup</a> and move your lists with an importer or <a href="/#app">MoveMyTodo</a>.</p>
<h2>Pick the new app by the integrations you need</h2>
<ul>
<li><b>Gmail and Google Calendar:</b> Google Tasks is built into both. <a href="/microsoft-to-do-to-google-tasks/">Move To Do to Google Tasks</a>.</li>
<li><b>iPhone, Mac and Siri:</b> Apple Reminders. <a href="/microsoft-to-do-to-apple-reminders/">Move To Do to Apple Reminders</a>.</li>
<li><b>Lots of third-party apps:</b> Todoist or TickTick. Compare them on <a href="/microsoft-to-do-alternatives/">Microsoft To Do alternatives</a>.</li>
<li><b>Microsoft 365 at work:</b> Planner. <a href="/microsoft-to-do-to-planner/">What moves to Planner</a>.</li>
</ul>
<h2>Keep in mind</h2>
<p>The To Do apps retire on June 30, 2027. Microsoft says the To Do service, Graph API and sync continue after that, on retirement dates it will announce later. Any integration that depends on them could stop with little notice, so rebuild them in your new app before you need them.</p>
"""
  },
  {
    "slug": "microsoft-to-do-google-tasks-sync",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "To Do ↔ Google Tasks sync",
    "title": "Sync Microsoft To Do with Google Tasks or Gmail: What Works",
    "description": "Microsoft To Do has no built-in sync with Google Tasks or Gmail. What Zapier and Power Automate can and can't copy, and how to move every list to Google Tasks once.",
    "h1": "Can you sync Microsoft To Do with Google Tasks or Gmail?",
    "answer": "Not directly: Microsoft To Do has no built-in sync with Google Tasks or Gmail, and neither app can import the other's lists. Automation services such as Zapier and Power Automate can copy each new task across from the day you switch them on, but they don't bring over the lists you already have. Because the To Do apps retire on June 30, 2027, most people are better served by moving every list to Google Tasks once.",
    "faq": ["gt_sync", "gt_gmail", "zapier", "google", "int_after"],
    "links": ["microsoft-to-do-to-google-tasks", "google-tasks-vs-microsoft-to-do", "microsoft-to-do-google-calendar", "microsoft-to-do-integrations"],
    "body": """
<h2>Three ways to connect them, compared</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col">Method</th><th scope="col">What it copies</th><th scope="col">What it leaves out</th></tr></thead><tbody>
<tr><th scope="row">Zapier</th><td>A new, updated or completed To Do task can create a task in Google Tasks, from the moment the automation is on. <a href="https://zapier.com/apps/microsoft-todo/integrations" rel="noopener">Zapier's page</a>.</td><td>Lists, steps and notes you already have. It runs on Microsoft's To Do API, which Microsoft says retires later on a date it hasn't announced.</td></tr>
<tr><th scope="row">Power Automate</th><td>Microsoft's own To Do connectors can start a flow from a task or create a task, for example from an email. <a href="https://support.microsoft.com/en-us/todo/using-microsoft-to-do-with-power-automate" rel="noopener">Microsoft's help</a>.</td><td>The same: only what happens after the flow is switched on, and only while the To Do API works.</td></tr>
<tr><th scope="row">A one-time move</th><td><a href="/microsoft-to-do-to-google-tasks/">MoveMyTodo</a> writes every To Do list into Google Tasks: lists, steps as subtasks, notes, due dates and completed tasks.</td><td>It isn't a sync. Tasks you add to To Do afterwards stay in To Do, and reminder times and repeat rules are written into the notes for you to set again.</td></tr>
</tbody></table></div>
<p>Checked """ + GOOGLE_PAGES_CHECKED + """ against each service's own page. Services change their connectors; check the service's own page before you rely on one.</p>
<h2>What about Gmail?</h2>
<p>Gmail and Microsoft To Do don't talk to each other. Only Outlook email reaches To Do by itself: flagging an Outlook message puts it in To Do's Flagged email list. To turn a Gmail message into a To Do task you need an automation, and it has the limits in the table above.</p>
<p>Google Tasks is the list that lives inside Gmail. Open the side panel and choose <b>Add to Tasks</b> on an email, and the task keeps a link back to that message. <a href="https://support.google.com/tasks/answer/7675838" rel="noopener">Google's help</a>.</p>
<h2>If you want both apps for a while</h2>
<ol>
<li>Download a <a href="/export-microsoft-to-do/">free backup</a> of every To Do list first.</li>
<li><a href="/microsoft-to-do-to-google-tasks/">Move your lists to Google Tasks</a>. You can try one list of up to """ + str(FREE_N) + """ tasks for free.</li>
<li>From that day, add new tasks in Google Tasks only. Nothing copies them back to To Do, so one place stays complete.</li>
<li>Keep To Do for a week or two to compare, then stop opening it.</li>
</ol>
<h2>Why a one-time move fits better than a sync</h2>
<p>A sync is worth setting up when both apps will be around for years. The To Do apps stop on June 30, 2027, on the web, Windows, Mac, iPhone and Android, so anything that keeps To Do in step with Google Tasks has an end date. Moving once takes a few minutes, and Gmail and Google Calendar then show your tasks without any setup.</p>
"""
  },
  {
    "slug": "microsoft-to-do-google-calendar",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "To Do + Google Calendar",
    "title": "Microsoft To Do and Google Calendar: How to See Tasks on Your Calendar",
    "description": "Microsoft To Do due dates don't show in Google Calendar and there's no built-in integration. The options today, and how tasks appear on your calendar after a move to Google Tasks.",
    "h1": "Microsoft To Do and Google Calendar: how to get tasks onto your calendar",
    "answer": "Microsoft To Do has no Google Calendar integration, so To Do due dates don't appear in Google Calendar. An automation service can create a calendar event for each new task, but it doesn't cover the tasks you already have. The lasting way is to move your lists to Google Tasks: Google Calendar shows every task that has a date on that day, with nothing to set up.",
    "faq": ["gcal", "int_google", "repeat", "int_after"],
    "links": ["microsoft-to-do-to-google-tasks", "microsoft-to-do-google-tasks-sync", "google-tasks-vs-microsoft-to-do", "microsoft-to-do-integrations"],
    "body": """
<h2>Your options today</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col">Option</th><th scope="col">What you get</th><th scope="col">Limits</th></tr></thead><tbody>
<tr><th scope="row">Nothing extra</th><td>To Do tasks stay in To Do. Google Calendar shows none of them.</td><td>You check two apps.</td></tr>
<tr><th scope="row">Zapier or Power Automate</th><td>A new To Do task can create a Google Calendar event.</td><td>It's an event, not a task: ticking it off in one place doesn't tick it off in the other. Existing tasks aren't copied, and it depends on the To Do API, which Microsoft says retires later.</td></tr>
<tr><th scope="row">Move to Google Tasks</th><td>Tasks with a date appear in Google Calendar on that day, and you can tick them off from the calendar.</td><td>A one-time move, not a sync with To Do.</td></tr>
</tbody></table></div>
<p>Checked """ + GOOGLE_PAGES_CHECKED + """.</p>
<h2>How tasks show in Google Calendar after a move</h2>
<ul>
<li>Google says tasks with a date also appear on your calendar. A task with a time sits at that time; a task with only a date, or a deadline, sits in the all-day row. <a href="https://support.google.com/tasks/answer/7675838" rel="noopener">Google's help</a>.</li>
<li>In Google Calendar on a computer, tick <b>Tasks</b> under My calendars to show or hide them.</li>
<li>Tasks moved by MoveMyTodo arrive with their due <i>date</i>. Google's Tasks API stores a date and not a time, so the reminder time is written into the task's notes (“Reminder: 2026-12-03 09:00”). Add a time in Google Calendar or Google Tasks for the tasks that need one.</li>
<li>Repeating tasks arrive once, with the rule in the notes (“Repeats: Every month on day 1”). Set <b>Repeat</b> again in Google Tasks; Google notes that a task with subtasks can't repeat.</li>
</ul>
<h2>Steps</h2>
<ol>
<li>Download a <a href="/export-microsoft-to-do/">free backup</a> of your To Do lists.</li>
<li>Follow <a href="/microsoft-to-do-to-google-tasks/">Move Microsoft To Do to Google Tasks</a>, with the same Google account you use for Calendar.</li>
<li>Open <a href="https://calendar.google.com/">Google Calendar</a> and check a day where you know a task is due.</li>
<li>Add times and repeats back to the few tasks that need them.</li>
</ol>
<h2>Do you use Outlook's calendar instead?</h2>
<p>Then Google Calendar isn't the question. Microsoft points work and school accounts to Planner, and existing To Do tasks aren't copied there: see <a href="/microsoft-to-do-to-planner/">what moves to Planner</a>.</p>
"""
  },
  {
    "slug": "google-tasks-vs-microsoft-to-do",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "Google Tasks vs To Do",
    "title": "Google Tasks vs Microsoft To Do: What You Keep and Lose",
    "description": "A feature-by-feature comparison of Google Tasks and Microsoft To Do for people leaving To Do before June 30, 2027: steps, reminders, repeats, sharing, files, Gmail and Calendar.",
    "h1": "Google Tasks vs Microsoft To Do: what you keep and what you lose",
    "answer": "Google Tasks covers the basics of Microsoft To Do for free: lists, subtasks, notes, dates with times, repeating tasks and stars, and it's built into Gmail and Google Calendar. It doesn't have My Day, file attachments, shared lists or desktop apps. Microsoft To Do retires on June 30, 2027, so the comparison matters mainly for choosing where your lists go next.",
    "faq": ["gt_vs", "gt_missing", "google", "repeat", "best"],
    "links": ["microsoft-to-do-to-google-tasks", "microsoft-to-do-alternatives", "microsoft-to-do-google-tasks-sync", "microsoft-to-do-google-calendar"],
    "body": """
<h2>Feature by feature</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col"></th><th scope="col">Microsoft To Do</th><th scope="col">Google Tasks</th></tr></thead><tbody>
<tr><th scope="row">Future</th><td>Apps retire June 30, 2027.</td><td>No retirement announced.</td></tr>
<tr><th scope="row">Price</th><td>Free.</td><td>Free.</td></tr>
<tr><th scope="row">Lists</th><td>Lists, and groups of lists.</td><td>Lists. No groups.</td></tr>
<tr><th scope="row">Steps / subtasks</th><td>Steps inside a task.</td><td>Subtasks, one level.</td></tr>
<tr><th scope="row">Notes</th><td>A note on each task.</td><td>Details on each task.</td></tr>
<tr><th scope="row">Dates</th><td>A due date, plus a separate reminder date and time.</td><td>A date and time, and a deadline. No separate reminder.</td></tr>
<tr><th scope="row">Repeating tasks</th><td>Yes.</td><td>Yes, but a task with subtasks can't repeat.</td></tr>
<tr><th scope="row">Marking what matters</th><td>Important (a star), and My Day for today's plan.</td><td>Starred tasks. No My Day.</td></tr>
<tr><th scope="row">Files</th><td>File attachments on tasks.</td><td>No file attachments.</td></tr>
<tr><th scope="row">Sharing</th><td>Shared lists by invitation link.</td><td>No shared lists. Individual tasks can be assigned in a Google Chat space, or in Google Docs on eligible Workspace plans.</td></tr>
<tr><th scope="row">Email</th><td>Flagged Outlook emails become tasks.</td><td><b>Add to Tasks</b> on a Gmail message, with a link back to it.</td></tr>
<tr><th scope="row">Calendar</th><td>No Google Calendar integration.</td><td>Tasks with a date show in Google Calendar.</td></tr>
<tr><th scope="row">Where it runs</th><td>Web, Windows, Mac, iPhone, Android.</td><td>Web (tasks.google.com, and the side panel of Gmail, Calendar and Docs), Android, iPhone and iPad. No Windows or Mac app.</td></tr>
<tr><th scope="row">Import from the other</th><td>None.</td><td>None. <a href="/microsoft-to-do-to-google-tasks/">MoveMyTodo</a> writes To Do lists into Google Tasks.</td></tr>
</tbody></table></div>
<p class="src">Google Tasks rows checked """ + GOOGLE_PAGES_CHECKED + """ against Google's help pages: <a href="https://support.google.com/tasks/answer/7675838" rel="noopener">Add or edit a task</a>, <a href="https://support.google.com/tasks/answer/12132599" rel="noopener">repeating tasks</a>, <a href="https://support.google.com/tasks/answer/11549608" rel="noopener">shared tasks</a>. Microsoft's retirement facts: <a href=\"""" + MS_SOURCE + """\">Microsoft Support</a>. Both apps change; check their own help before you rely on a detail.</p>
<h2>Google Tasks fits if you</h2>
<ul>
<li>Already live in Gmail, Google Calendar or Android.</li>
<li>Keep simple lists: shopping, errands, follow-ups, a few dated tasks.</li>
<li>Want something free with nothing to set up.</li>
</ul>
<h2>Look elsewhere if you</h2>
<ul>
<li><b>Share lists</b> with family or a team. Compare Todoist, TickTick and Apple Reminders on <a href="/microsoft-to-do-alternatives/">Microsoft To Do alternatives</a>.</li>
<li><b>Attach files</b> to tasks, or plan your day with My Day.</li>
<li><b>Need a desktop app</b> on Windows or Mac.</li>
<li><b>Use a work Microsoft 365 account</b>: your organisation is pointed to <a href="/microsoft-to-do-to-planner/">Planner</a>.</li>
</ul>
<h2>What arrives if you move</h2>
<p>With <a href="/microsoft-to-do-to-google-tasks/">MoveMyTodo</a>, each To Do list becomes a Google Tasks list, steps become subtasks, and notes, due dates and completed tasks come along. Reminder times and repeat rules are written into each task's notes, because Google's Tasks API can't set them. Files, shared-list members and list groups have no place in Google Tasks, so they stay in the <a href="/export-microsoft-to-do/">free backup</a>. You can try one list of up to """ + str(FREE_N) + """ tasks for free.</p>
"""
  },
  {
    "slug": "microsoft-to-do-apple-reminders-sync",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "To Do ↔ Apple Reminders sync",
    "title": "Sync Microsoft To Do with Apple Reminders on iPhone and Mac: What Works",
    "description": "Add your Outlook account to Apple Reminders and your Microsoft To Do lists show up on iPhone and Mac. What syncs, what doesn't, and why to copy them to iCloud before June 30, 2027.",
    "h1": "Can you sync Microsoft To Do with Apple Reminders?",
    "answer": "Yes, for now: add your Outlook.com or Exchange account to Apple Reminders and your Microsoft To Do lists appear in the Reminders app on iPhone, iPad and Mac. Those lists still live in your Microsoft account, so they aren't a copy: To Do's steps don't show, and the lists disappear from Reminders when Microsoft switches the To Do service off. To keep them, move them into an iCloud list before the To Do apps retire on June 30, 2027.",
    "faq": ["ar_sync", "ar_keep", "apple", "repeat", "int_after"],
    "links": ["microsoft-to-do-to-apple-reminders", "apple-reminders-vs-microsoft-to-do", "export-microsoft-to-do", "microsoft-to-do-shutting-down"],
    "body": """
<h2>Show your To Do lists in Apple Reminders</h2>
<ol>
<li><b>iPhone or iPad:</b> open <b>Settings → Apps → Reminders → Reminders Accounts → Add Account</b> (on older iOS: Settings → Mail → Accounts → Add Account). Choose <b>Outlook.com</b>, or <b>Microsoft Exchange</b> for a work or school account.</li>
<li>Sign in with the account you use for To Do and turn on <b>Reminders</b>.</li>
<li>Open Reminders. Your To Do lists appear under that account's name, below your iCloud lists.</li>
<li><b>Mac:</b> the same in <b>System Settings → Internet Accounts → Add Account</b>, with Reminders switched on for the account.</li>
</ol>
<p>Apple describes this as using several accounts in Reminders, kept up to date on every device that uses the same account. <a href="https://support.apple.com/guide/iphone/add-or-remove-accounts-iph8739025dd/ios" rel="noopener">Apple's guide</a>.</p>
<h2>What this sync does and doesn't do</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col"></th><th scope="col">Outlook account inside Reminders</th><th scope="col">Lists moved to iCloud</th></tr></thead><tbody>
<tr><th scope="row">Where the tasks live</th><td>In your Microsoft account. Reminders is a window onto them.</td><td>In your iCloud account.</td></tr>
<tr><th scope="row">Changes</th><td>Saved to the Microsoft account, so they also show in To Do.</td><td>Stay in Reminders. To Do isn't changed.</td></tr>
<tr><th scope="row">To Do's steps</th><td>Not shown.</td><td>With MoveMyTodo: written into the notes as a checklist.</td></tr>
<tr><th scope="row">Subtasks, tags, shared lists</th><td>Apple ties features such as subtasks to iCloud reminders.</td><td>Available.</td></tr>
<tr><th scope="row">After To Do's service ends</th><td>The lists go away with it.</td><td>Stay.</td></tr>
</tbody></table></div>
<p>Checked """ + APPLE_PAGES_CHECKED + """. Microsoft retires the To Do apps on June 30, 2027 and says the To Do service and sync end later, on dates it hasn't announced.</p>
<h2>Keep the lists: two ways to copy them to iCloud</h2>
<ul>
<li><b>On the iPhone, free:</b> in each Outlook list tap <b>⋯ → Select Reminders</b>, select all, tap the folder icon and move them to an iCloud list. Steps, file attachments and some repeat rules don't come through. <a href="/microsoft-to-do-to-apple-reminders/#iphone">Step by step</a>.</li>
<li><b>On a Mac, with MoveMyTodo:</b> one import file adds an iCloud Reminders list for each To Do list, with notes, due dates, reminder times, flags and steps as a checklist in the notes. <a href="/microsoft-to-do-to-apple-reminders/">Step by step</a>. You can try one list of up to """ + str(FREE_N) + """ tasks for free.</li>
</ul>
<p>Either way, download a <a href="/export-microsoft-to-do/">free backup</a> first, so you keep a full copy that depends on neither Microsoft nor Apple.</p>
<h2>After you've copied them</h2>
<p>Add new tasks in an iCloud list from then on. When you're sure everything arrived, switch Reminders off for the Outlook account in Settings, so you don't see every list twice.</p>
"""
  },
  {
    "slug": "apple-reminders-vs-microsoft-to-do",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "Apple Reminders vs To Do",
    "title": "Apple Reminders vs Microsoft To Do: What You Keep and Lose",
    "description": "A feature-by-feature comparison of Apple Reminders and Microsoft To Do for people leaving To Do before June 30, 2027: steps, reminders, repeats, sharing, files and devices.",
    "h1": "Apple Reminders vs Microsoft To Do: what you keep and what you lose",
    "answer": "Apple Reminders does nearly everything Microsoft To Do does, for free: lists, subtasks, notes, due dates with alert times, repeats, flags, shared lists and photo attachments, plus tags and location alerts that To Do lacks. Its limits are about devices: there's no Android or Windows app, only iCloud.com in a browser. Microsoft To Do retires on June 30, 2027, so the comparison matters mainly for choosing where your lists go next.",
    "faq": ["ar_vs", "ar_android", "apple", "repeat", "best"],
    "links": ["microsoft-to-do-to-apple-reminders", "microsoft-to-do-apple-reminders-sync", "google-tasks-vs-microsoft-to-do", "microsoft-to-do-alternatives"],
    "body": """
<h2>Feature by feature</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col"></th><th scope="col">Microsoft To Do</th><th scope="col">Apple Reminders</th></tr></thead><tbody>
<tr><th scope="row">Future</th><td>Apps retire June 30, 2027.</td><td>No retirement announced. Built into iPhone, iPad and Mac.</td></tr>
<tr><th scope="row">Price</th><td>Free.</td><td>Free.</td></tr>
<tr><th scope="row">Lists</th><td>Lists, and groups of lists.</td><td>Lists, and groups of lists.</td></tr>
<tr><th scope="row">Steps / subtasks</th><td>Steps inside a task.</td><td>Subtasks, with iCloud reminders.</td></tr>
<tr><th scope="row">Notes and links</th><td>A note on each task.</td><td>Notes and a URL on each reminder.</td></tr>
<tr><th scope="row">Dates and alerts</th><td>A due date, plus a reminder date and time.</td><td>A date and time with an alert, and alerts when you arrive at or leave a place.</td></tr>
<tr><th scope="row">Repeating tasks</th><td>Yes.</td><td>Yes.</td></tr>
<tr><th scope="row">Marking what matters</th><td>Important (a star), and My Day for today's plan.</td><td>Flag and priority, and a Today list. No My Day you fill by hand.</td></tr>
<tr><th scope="row">Tags</th><td>Categories.</td><td>Tags.</td></tr>
<tr><th scope="row">Files</th><td>File attachments on tasks.</td><td>Photos and scanned documents.</td></tr>
<tr><th scope="row">Sharing</th><td>Shared lists by invitation link.</td><td>Shared iCloud lists, and reminders can be assigned to people.</td></tr>
<tr><th scope="row">Where it runs</th><td>Web, Windows, Mac, iPhone, Android.</td><td>iPhone, iPad, Mac and Apple Watch, and iCloud.com in a browser. No Android or Windows app.</td></tr>
<tr><th scope="row">Import from the other</th><td>None.</td><td>No import button. <a href="/microsoft-to-do-to-apple-reminders/">MoveMyTodo</a> adds To Do lists on a Mac; on iPhone there's a free route through an Outlook account.</td></tr>
</tbody></table></div>
<p class="src">Apple Reminders rows checked """ + APPLE_PAGES_CHECKED + """ against Apple's help pages: <a href="https://support.apple.com/en-us/102484" rel="noopener">Use Reminders on your iPhone, iPad, or iPod touch</a>, <a href="https://support.apple.com/guide/iphone/share-and-collaborate-iph2a8f9121e/ios" rel="noopener">share lists</a>, <a href="https://support.apple.com/guide/icloud/reminders-on-icloudcom-overview-mmc0cd794a/icloud" rel="noopener">Reminders on iCloud.com</a>. Microsoft's retirement facts: <a href=\"""" + MS_SOURCE + """\">Microsoft Support</a>. Both apps change; check their own help before you rely on a detail.</p>
<h2>Apple Reminders fits if you</h2>
<ul>
<li>Use an iPhone, and maybe an iPad, Mac or Apple Watch.</li>
<li>Share lists with people who also use Apple devices.</li>
<li>Want Siri, location alerts and nothing to install.</li>
</ul>
<h2>Look elsewhere if you</h2>
<ul>
<li><b>Use Android or a Windows PC every day.</b> <a href="/google-tasks-vs-microsoft-to-do/">Google Tasks</a>, Todoist or TickTick run there; compare them on <a href="/microsoft-to-do-alternatives/">Microsoft To Do alternatives</a>.</li>
<li><b>Share lists with Android users.</b></li>
<li><b>Use a work Microsoft 365 account</b>: your organisation is pointed to <a href="/microsoft-to-do-to-planner/">Planner</a>.</li>
</ul>
<h2>What arrives if you move</h2>
<p>With <a href="/microsoft-to-do-to-apple-reminders/">MoveMyTodo</a> on a Mac, each To Do list becomes a Reminders list with notes, due dates, reminder times as alerts and Important as a flag. Steps are written into the notes as a checklist, because Apple's scripting interface can't create subtasks, and repeat rules are written into the notes for you to set again. Files and shared-list members stay in the <a href="/export-microsoft-to-do/">free backup</a>. You can try one list of up to """ + str(FREE_N) + """ tasks for free.</p>
"""
  },
  {
    "slug": "microsoft-to-do-to-excel",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "To Do → Excel",
    "title": "Microsoft To Do to Excel or Google Sheets: Turn Your Lists into a Spreadsheet",
    "description": "Download every Microsoft To Do list as one CSV, open it in Excel or Google Sheets, and filter, sort and count your tasks. The 16 columns explained, with fixes for common problems.",
    "h1": "Microsoft To Do to Excel: turn your lists into a spreadsheet",
    "answer": "Yes, free, in 4 steps: sign in to MoveMyTodo with your Microsoft account (read-only), click CSV for Excel / Sheets, and open the file in Excel or Google Sheets. You get one row per task and 16 columns, including list, status, due date, reminder, repeats, steps and notes. Microsoft To Do itself has no export button.",
    "faq": ["excel", "csv_cols", "xl_back", "official", "safe"],
    "links": ["export-microsoft-to-do", "microsoft-to-do-to-notion", "microsoft-to-do-shutting-down", "microsoft-to-do-alternatives"],
    "body": """
<h2>Steps</h2>
<ol>
<li>Go to <a href="/#app">MoveMyTodo</a> and click <b>Sign in with Microsoft</b>. Allow read access to your tasks.</li>
<li>Untick lists you don't need, and choose whether to include completed tasks.</li>
<li>Click <b>CSV for Excel / Sheets</b>. One file downloads with every list in it.</li>
<li><b>Excel:</b> double-click the file. <b>Google Sheets:</b> File → Import → Upload, and pick the file.</li>
</ol>
<p>The file is made in your browser. Your tasks aren't sent to or stored on MoveMyTodo's servers.</p>
<h2>The 16 columns</h2>
<table class="facts"><caption>One row per task</caption>
<tr><th scope="row">List, Title, Status</th><td>Which list the task is in, its name, and whether it's open or completed.</td></tr>
<tr><th scope="row">Due date, Reminder, Repeats</th><td>The due day, the reminder time with your time zone, and the repeat rule in words.</td></tr>
<tr><th scope="row">Important, Start date</th><td>As set in To Do.</td></tr>
<tr><th scope="row">Steps, Steps done</th><td>All steps in one cell, ticked or not, and a count such as “2 of 5”.</td></tr>
<tr><th scope="row">Notes, Categories, Links</th><td>As in To Do, with formatting turned into plain text.</td></tr>
<tr><th scope="row">Has attachments</th><td>Marks tasks with files, so you know which files to save from To Do. The files themselves aren't in the CSV.</td></tr>
<tr><th scope="row">Created, Completed</th><td>Dates for your own records.</td></tr>
</table>
<h2>Useful things to do in the spreadsheet</h2>
<ul>
<li><b>See only open tasks.</b> Select the header row, turn on <b>Data → Filter</b>, and in the Status column untick completed.</li>
<li><b>Sort by due date.</b> Use the filter arrow on Due date and sort oldest to newest.</li>
<li><b>Count tasks per list.</b> In Excel, <b>Insert → PivotTable</b>, with List as rows and Title as values. In Google Sheets, <b>Insert → Pivot table</b>.</li>
<li><b>Find what repeats.</b> Filter the Repeats column to non-empty cells; these are the tasks to set up again by hand in a new app.</li>
<li><b>Keep it as a workbook.</b> A CSV doesn't store filters or column widths. Use <b>File → Save As</b> and choose Excel Workbook (.xlsx).</li>
</ul>
<h2>If something looks wrong</h2>
<ul>
<li><b>Accents or emoji look garbled.</b> The file is UTF-8 with a marker Excel recognises, so a double-click normally reads it correctly. If you import it through <b>Data → From Text/CSV</b>, pick <b>65001: Unicode (UTF-8)</b> as the file origin.</li>
<li><b>A cell starts with an apostrophe.</b> Titles that begin with =, +, - or @ get one so Excel treats them as text and not as a formula.</li>
<li><b>Everything is in one column.</b> Your Excel expects semicolons. Use <b>Data → From Text/CSV</b> and choose Comma as the delimiter.</li>
</ul>
<h2>Is a spreadsheet your next to-do app?</h2>
<p>It works as an archive and for a clear-out before you move: most people carry over far fewer tasks than they have. For daily use, pick an app with reminders, and see <a href="/microsoft-to-do-alternatives/">Microsoft To Do alternatives</a>. For the other formats (Markdown, JSON, a printable page) and Microsoft's own promised export, see <a href="/export-microsoft-to-do/">How to export Microsoft To Do</a>.</p>
"""
  },
  {
    "slug": "is-outlook-tasks-going-away",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "Outlook Tasks",
    "title": "Is Outlook Tasks Going Away? What the Microsoft To Do Shutdown Changes",
    "description": "Microsoft says Tasks in classic Outlook keeps working after Microsoft To Do retires on June 30, 2027. What is and isn't affected in Outlook, and how to keep a copy of your tasks.",
    "h1": "Is Outlook Tasks going away?",
    "answer": "No: Microsoft says the Tasks feature in classic Outlook is separate from Microsoft To Do and will continue working and syncing with Exchange. What retires on June 30, 2027 is the Microsoft To Do apps, including the To Do experience that opens inside Outlook. Microsoft says the To Do entry points across Microsoft 365 will be updated, and it hasn't published the details yet.",
    "faq": ["ol_tasks", "ol_flag", "when", "migrate", "export"],
    "links": ["microsoft-to-do-shutting-down", "microsoft-to-do-vs-planner", "export-microsoft-to-do", "microsoft-to-do-alternatives"],
    "body": """
<h2>What's affected and what isn't</h2>
<table class="facts"><caption>Outlook and the Microsoft To Do retirement (checked """ + BATCH3_CHECKED + """)</caption>
<tr><th scope="row">Tasks in classic Outlook for Windows</th><td><b>Stays.</b> Microsoft: classic Outlook's native Tasks is “separate from the To Do experience hosted in Outlook” and “will continue working and syncing with Exchange”.</td></tr>
<tr><th scope="row">Microsoft To Do apps</th><td><b>Retire June 30, 2027</b> on the web, Windows, Mac, iPhone and Android.</td></tr>
<tr><th scope="row">To Do inside Outlook and Microsoft 365</th><td>Microsoft says existing To Do entry points across Microsoft 365 “will be updated”. It hasn't said how or when.</td></tr>
<tr><th scope="row">Work and school accounts</th><td>Pointed to Planner. Existing To Do tasks aren't migrated; they can be viewed in Planner until June 30, 2027.</td></tr>
<tr><th scope="row">Personal accounts (Outlook.com, Microsoft 365 Personal and Family)</th><td>Planner isn't available. Microsoft suggests choosing another task app.</td></tr>
<tr><th scope="row">Your task data</th><td>Microsoft says the app retirement doesn't itself schedule existing task data for deletion, and the To Do service, APIs and sync retire later, on dates it will announce.</td></tr>
</table>
<p class="src">Source: <a href=\"""" + MS_SOURCE + """\">Microsoft Support, “Moving from Microsoft To Do to Microsoft Planner”</a>. The page doesn't say what happens to flagged emails or to the task pane in new Outlook.</p>
<h2>Which one do you use?</h2>
<ul>
<li><b>You open Tasks from the navigation bar of classic Outlook for Windows</b> (the desktop program that also has a File menu): that's Outlook Tasks. Microsoft says it keeps working.</li>
<li><b>You click a To Do icon in new Outlook, Outlook on the web or Outlook.com</b> and Microsoft To Do opens: that's the To Do experience, the part being retired.</li>
<li><b>You use the Microsoft To Do app</b> on a phone or computer: that's what retires on June 30, 2027.</li>
</ul>
<p>Outlook Tasks and To Do have long shown the same tasks from your mailbox, which is why it's hard to tell them apart. Microsoft hasn't explained how that shared data behaves once the To Do service is switched off, so don't count on Outlook as your only copy.</p>
<h2>What to do now</h2>
<ol>
<li><b>Make a backup.</b> Sign in to <a href="/#app">MoveMyTodo</a> (read-only) and download every list as a free CSV, Markdown or JSON file. <a href="/export-microsoft-to-do/">How the export works</a>.</li>
<li><b>Work or school account:</b> ask your IT team what the plan is, and read <a href="/microsoft-to-do-vs-planner/">Microsoft To Do vs Planner</a>.</li>
<li><b>Personal account:</b> pick where your lists go. Compare the options on <a href="/microsoft-to-do-alternatives/">Microsoft To Do alternatives</a>.</li>
<li><b>Check back before June 2027.</b> We'll update this page when Microsoft publishes what replaces the To Do entry points in Outlook.</li>
</ol>
"""
  },
  {
    "slug": "microsoft-to-do-vs-planner",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "To Do vs Planner",
    "title": "Microsoft To Do vs Planner: What Changes When To Do Retires",
    "description": "Microsoft points work and school accounts from To Do to Planner. A side-by-side of what Planner's My tasks has and lacks: reminders, list groups, files, shared lists, desktop apps and offline.",
    "h1": "Microsoft To Do vs Planner: what changes for you",
    "answer": "Planner replaces Microsoft To Do for work and school accounts only, and it isn't a like-for-like swap. Microsoft says existing To Do tasks aren't migrated, per-task reminders become due-date notifications, list groups have no equivalent, file attachments aren't supported on private tasks, and there are no native Windows or Mac apps planned. Personal Microsoft accounts can't use Planner at all.",
    "faq": ["planner", "planner_see", "pl_personal", "work", "export"],
    "links": ["microsoft-to-do-to-planner", "is-outlook-tasks-going-away", "microsoft-to-do-alternatives", "microsoft-to-do-shutting-down"],
    "body": """
<h2>Side by side</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col"></th><th scope="col">Microsoft To Do</th><th scope="col">Planner (My tasks)</th></tr></thead><tbody>
<tr><th scope="row">Who can use it</th><td>Personal, work and school accounts.</td><td>Work and school accounts, depending on your organisation's subscription, your license and admin settings. Not personal accounts.</td></tr>
<tr><th scope="row">Future</th><td>Apps retire June 30, 2027.</td><td>Microsoft's destination for personal work tasks. An updated My tasks starts rolling out in December 2026.</td></tr>
<tr><th scope="row">Your existing tasks</th><td>Stay in To Do.</td><td>Not migrated. Viewable in Planner through June 30, 2027.</td></tr>
<tr><th scope="row">Private tasks</th><td>Lists you make yourself.</td><td>A list-first My tasks page for private tasks, with a separate “Assigned to me” view.</td></tr>
<tr><th scope="row">Marking what matters</th><td>Important (a star), My Day.</td><td>Stars.</td></tr>
<tr><th scope="row">Reminders</th><td>A reminder date and time on each task.</td><td>Due-date notifications, not per-task reminders.</td></tr>
<tr><th scope="row">List groups</th><td>Yes.</td><td>No direct equivalent.</td></tr>
<tr><th scope="row">File attachments</th><td>Yes.</td><td>Not currently supported on private-plan tasks.</td></tr>
<tr><th scope="row">Shared lists</th><td>Yes.</td><td>Existing shared-list membership, assignments and permissions don't transfer. Planner has its own shared plans.</td></tr>
<tr><th scope="row">Categories</th><td>Outlook categories.</td><td>Planner labels, which don't synchronise with Outlook categories.</td></tr>
<tr><th scope="row">Printing or emailing a list</th><td>Yes.</td><td>Not currently planned.</td></tr>
<tr><th scope="row">Desktop apps and offline</th><td>Windows and Mac apps that work offline.</td><td>No native Windows or Mac apps planned as replacements; the web and Teams versions don't offer equivalent offline use.</td></tr>
</tbody></table></div>
<p class="src">Planner column: <a href=\"""" + MS_SOURCE + """\">Microsoft Support, “Moving from Microsoft To Do to Microsoft Planner”</a>, checked """ + BATCH3_CHECKED + """. Microsoft's page doesn't say whether My tasks will have steps, repeating tasks or My Day.</p>
<h2>If you have a work or school account</h2>
<ol>
<li><b>Back up your To Do lists</b> while the apps work: a <a href="/export-microsoft-to-do/">free CSV, Markdown or JSON file</a>. If sign-in shows an admin-approval message, your organisation blocks third-party apps; ask IT.</li>
<li><b>Check that Planner is turned on</b> for you. If it isn't, your admin has to enable it.</li>
<li><b>Recreate the tasks you still need</b> in My tasks. Microsoft hasn't published an import, and MoveMyTodo can't write to Planner. <a href="/microsoft-to-do-to-planner/">What moves and what doesn't</a>.</li>
<li><b>Move personal lists out</b> of the work account (groceries, travel) to a personal app, so they don't stay with your employer.</li>
</ol>
<h2>If you have a personal account</h2>
<p>Planner isn't an option. Microsoft suggests choosing another task app; see <a href="/microsoft-to-do-alternatives/">Microsoft To Do alternatives</a>, or go straight to <a href="/microsoft-to-do-to-google-tasks/">Google Tasks</a>, <a href="/microsoft-to-do-to-apple-reminders/">Apple Reminders</a> or <a href="/microsoft-to-do-to-things-3/">Things 3</a> with MoveMyTodo.</p>
"""
  },
  {
    "slug": "microsoft-to-do-desktop-app-alternatives",
    "updated": "2026-12-19",
    "published": "2026-12-19",
    "crumb": "Desktop app alternatives",
    "title": "Microsoft To Do Desktop App Alternatives for Windows and Mac (2027)",
    "description": "The Microsoft To Do apps for Windows and Mac stop on June 30, 2027, and Planner gets no desktop app. Which to-do apps have real Windows and Mac apps, and how your lists get there.",
    "h1": "Microsoft To Do desktop app: what to use on Windows and Mac after June 2027",
    "answer": "The Microsoft To Do apps for Windows and Mac retire on June 30, 2027, and Microsoft says native Planner apps for Windows and Mac are not planned as replacements. Todoist and TickTick have desktop apps for both Windows and Mac and can import your To Do lists themselves. On a Mac, Apple Reminders and Things 3 are native apps that MoveMyTodo can fill with your lists. Google Tasks has no desktop app.",
    "faq": ["dk_win", "dk_keep", "todoist", "apple", "best"],
    "links": ["microsoft-to-do-alternatives", "microsoft-to-do-to-todoist", "microsoft-to-do-to-ticktick", "microsoft-to-do-to-apple-reminders", "microsoft-to-do-to-things-3", "microsoft-to-do-vs-planner"],
    "body": """
<h2>Desktop apps, compared</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col">App</th><th scope="col">Windows app</th><th scope="col">Mac app</th><th scope="col">How To Do lists get there</th></tr></thead><tbody>
<tr><th scope="row">Todoist</th><td>Yes</td><td>Yes</td><td>Todoist's own free importer. <a href="/microsoft-to-do-to-todoist/">Step by step</a>.</td></tr>
<tr><th scope="row">TickTick</th><td>Yes</td><td>Yes</td><td>TickTick's own importer. <a href="/microsoft-to-do-to-ticktick/">Step by step</a>.</td></tr>
<tr><th scope="row">Apple Reminders</th><td>No (iCloud.com in a browser)</td><td>Yes, built in</td><td>No import button. <a href="/microsoft-to-do-to-apple-reminders/">MoveMyTodo</a> adds your lists on a Mac.</td></tr>
<tr><th scope="row">Things 3</th><td>No</td><td>Yes, paid</td><td>No To Do importer. <a href="/microsoft-to-do-to-things-3/">MoveMyTodo</a> sends lists as projects.</td></tr>
<tr><th scope="row">Google Tasks</th><td>No (web only)</td><td>No (web only)</td><td>No importer. <a href="/microsoft-to-do-to-google-tasks/">MoveMyTodo</a> writes your lists through Google's API.</td></tr>
<tr><th scope="row">Microsoft Planner</th><td>No native app planned</td><td>No native app planned</td><td>Work and school accounts only; existing tasks aren't migrated. <a href="/microsoft-to-do-vs-planner/">To Do vs Planner</a>.</td></tr>
<tr><th scope="row">Classic Outlook Tasks</th><td>Yes, inside classic Outlook</td><td>No</td><td>Microsoft says it keeps working. <a href="/is-outlook-tasks-going-away/">What that covers</a>.</td></tr>
</tbody></table></div>
<p class="src">Checked """ + BATCH3_CHECKED + """ against each maker's download page (<a href="https://www.todoist.com/downloads" rel="noopener">Todoist</a>, <a href="https://ticktick.com/download" rel="noopener">TickTick</a>) and <a href=\"""" + MS_SOURCE + """\">Microsoft's retirement guidance</a>. Apps change; check the maker's page before you rely on a detail.</p>
<h2>Pick by what you liked about the To Do desktop app</h2>
<ul>
<li><b>A real window on Windows, with keyboard shortcuts:</b> Todoist or TickTick.</li>
<li><b>Working offline:</b> choose an installed app over a web page. Microsoft says Planner's web and Teams versions don't offer offline use equivalent to To Do's desktop apps.</li>
<li><b>The same lists on your phone:</b> all of the apps above sync to a phone app, but Apple Reminders and Things 3 only to iPhone.</li>
<li><b>Free and built in on a Mac:</b> Apple Reminders.</li>
<li><b>Tasks next to your email in classic Outlook:</b> Outlook Tasks stays.</li>
</ul>
<h2>Before the desktop app stops</h2>
<ol>
<li>Download a <a href="/export-microsoft-to-do/">free backup</a> of every list. It opens in <a href="/microsoft-to-do-to-excel/">Excel</a> on any computer.</li>
<li>Install the app you picked and move one list first to see how it arrives.</li>
<li>Move the rest, then keep To Do for a week or two before you stop using it.</li>
</ol>
<p>On Windows you can also get MoveMyTodo from the <a href=\"""" + MS_STORE + """\">Microsoft Store</a>. It's the moving tool, the same as this website, not a to-do app.</p>
"""
  },
  {
    "slug": "microsoft-to-do-to-planner",
    "updated": "2026-12-18",
    "crumb": "To Do → Planner",
    "title": "Microsoft To Do to Planner: What Moves and What Doesn't (2027)",
    "description": "Microsoft points work and school To Do users to Planner, but existing tasks don't migrate. What Planner shows until June 30, 2027, what's missing, and how to keep your lists.",
    "h1": "Microsoft To Do to Planner: what moves and what doesn't",
    "answer": "No: Microsoft To Do tasks don't migrate to Planner, so keep them in 4 steps by backing up your lists and recreating the tasks you still need. Microsoft says work and school accounts can view existing To Do tasks in Planner until June 30, 2027, and not after. Personal Microsoft accounts can't use Planner.",
    "faq": ["planner", "planner_see", "work", "export"],
    "links": ["microsoft-to-do-shutting-down", "export-microsoft-to-do", "microsoft-to-do-alternatives"],
    "body": """
<h2>What Microsoft says happens</h2>
<table class="facts"><caption>Microsoft To Do → Planner, work and school accounts (checked """ + CHECKED + """)</caption>
<tr><th scope="row">Existing tasks and lists</th><td><b>Not migrated.</b> They stay visible and editable in Planner until June 30, 2027, then you can no longer view or manage them there.</td></tr>
<tr><th scope="row">New private tasks</th><td>Go into a redesigned Planner “My tasks” page (a list view with stars and a separate “Assigned to me” view), rolling out from December 2026.</td></tr>
<tr><th scope="row">Shared lists</th><td>Membership, assignments and permissions don't transfer.</td></tr>
<tr><th scope="row">Reminders</th><td>Planner sends due-date notifications, not To Do's per-task reminder times.</td></tr>
<tr><th scope="row">List groups</th><td>No direct Planner equivalent.</td></tr>
<tr><th scope="row">File attachments</th><td>Not supported on tasks in the new private Planner plan.</td></tr>
<tr><th scope="row">Desktop apps and offline</th><td>Microsoft says native Planner apps for Windows and Mac are not planned as replacements for To Do's desktop apps; the web and Teams versions don't offer equivalent offline use.</td></tr>
<tr><th scope="row">Access</th><td>Depends on your organisation's subscription, your license and admin settings. If Planner is turned off, your admin has to enable it.</td></tr>
<tr><th scope="row">Classic Outlook Tasks</th><td>A separate feature; Microsoft says it keeps working and syncing with Exchange.</td></tr>
</table>
<p class="src">Source: <a href="https://support.microsoft.com/en-us/planner/to-do-to-planner">Microsoft Support, “Moving from Microsoft To Do to Microsoft Planner”</a>. Microsoft hasn't said whether My tasks will have steps, repeating tasks or notes like To Do.</p>
<h2>How to keep your To Do lists</h2>
<ol>
<li><b>Back up everything now.</b> Sign in to <a href="/#app">MoveMyTodo</a> with your work account (read-only) and download the free CSV, Markdown or JSON backup. If you see an admin-approval message, your organisation blocks third-party apps; ask IT, and wait for Microsoft's own export.</li>
<li><b>Sort out what's still live.</b> Open the CSV in Excel and filter to open tasks. Most people carry over far fewer tasks than they have.</li>
<li><b>Recreate those tasks in Planner's My tasks.</b> Microsoft hasn't published a way to import To Do lists into Planner, and MoveMyTodo can't write to Planner.</li>
<li><b>Keep the backup.</b> Completed tasks, notes and old lists stay readable in the file after June 30, 2027.</li>
</ol>
<h2>Personal tasks in a work account?</h2>
<p>If you keep personal lists (groceries, travel) in your work account, consider moving those to a personal app instead, so they don't stay with your employer: <a href="/microsoft-to-do-to-google-tasks/">Google Tasks</a>, <a href="/microsoft-to-do-to-apple-reminders/">Apple Reminders</a>, <a href="/microsoft-to-do-to-things-3/">Things 3</a> or <a href="/microsoft-to-do-to-todoist/">Todoist</a>. If you use both a work and a personal Microsoft account, review each one separately.</p>
"""
  },
  {
    "slug": "microsoft-to-do-to-todoist",
    "updated": "2026-12-18",
    "crumb": "To Do → Todoist",
    "title": "How to Move Microsoft To Do to Todoist (Free Importer, 2026)",
    "description": "Todoist has a free Microsoft To Do importer on every plan. Step by step, what carries over, the 5-project limit on the free plan, and what to do if the importer doesn't fit.",
    "h1": "How to move Microsoft To Do to Todoist",
    "answer": "Yes, free, in 5 steps: Todoist has its own Microsoft To Do importer, launched November 20, 2026, and it works on every Todoist plan, including the free Beginner plan. You sign in to Microsoft with read-only access, choose lists, and each list becomes a Todoist project with its tasks, due dates, reminders and steps. On the free plan you can have 5 active personal projects.",
    "faq": ["todoist_free", "todoist_repeat", "todoist", "export"],
    "links": ["microsoft-to-do-alternatives", "export-microsoft-to-do", "microsoft-to-do-shutting-down"],
    "body": """
<h2>Steps</h2>
<ol>
<li><b>Back up first.</b> Download a free <a href="/export-microsoft-to-do/">backup of all your lists</a> (CSV, Markdown or JSON), so you keep a copy that doesn't depend on either app.</li>
<li>Open <a href="https://www.todoist.com/importer/microsoft-todo">Todoist's Microsoft To Do importer</a> and sign in to Todoist, or create a free account.</li>
<li>Sign in with Microsoft. Todoist gets read-only access to your To Do lists.</li>
<li>Choose one list to test, or several at once. Todoist shows how many new projects it needs before copying starts.</li>
<li>Start the import. It runs in the background, usually takes a few minutes, and Todoist emails you a summary when it's done.</li>
</ol>
<h2>What carries over</h2>
<table class="facts"><caption>Microsoft To Do → Todoist, according to Todoist (checked """ + CHECKED + """)</caption>
<tr><th scope="row">Lists</th><td>A new Todoist project for each list.</td></tr>
<tr><th scope="row">Tasks and steps</th><td>Copied as tasks, with steps.</td></tr>
<tr><th scope="row">Due dates and reminders</th><td>Due dates are copied. Reminders for a future date and time are copied within your plan's limits; past reminders don't come over.</td></tr>
<tr><th scope="row">Repeating tasks</th><td>Copied with their schedule when Todoist can match it; otherwise as a one-time task.</td></tr>
<tr><th scope="row">Files</th><td>Added as comments on the task, within your plan's upload limit. Files on completed tasks don't come over.</td></tr>
<tr><th scope="row">Shared lists</th><td>Copied, but nobody is invited to Todoist; share the project again.</td></tr>
<tr><th scope="row">Your To Do lists</th><td>Not changed. Todoist only reads them and disconnects when the import finishes.</td></tr>
</table>
<p class="src">Source: <a href="https://www.todoist.com/importer/microsoft-todo">Todoist's Microsoft To Do importer page</a> and Todoist's usage-limits help page. If you select a list you already imported again, Todoist makes a new copy of each task.</p>
<h2>Free plan limits to plan around</h2>
<ul>
<li><b>5 active personal projects</b> on the free Beginner plan (300 on Pro). With more than 5 To Do lists, merge small lists in To Do first, import your 5 most important lists, archive old projects, or upgrade.</li>
<li><b>300 active tasks per project</b> on every plan. Completed tasks don't count toward it.</li>
</ul>
<h2>If the importer doesn't fit</h2>
<p>If your organisation blocks the Todoist app on your work account, or you'd rather not connect Todoist to your Microsoft account, <a href="/#app">MoveMyTodo</a> makes a Todoist CSV file for each list, free. In Todoist, open a project, open the project menu (⋯), choose <b>Import &amp; export → Import from CSV</b>, and pick the file.</p>
"""
  },
  {
    "slug": "microsoft-to-do-to-ticktick",
    "published": "2026-12-14",
    "updated": "2026-12-18",
    "crumb": "To Do → TickTick",
    "title": "How to Move Microsoft To Do to TickTick (Built-In Importer)",
    "description": "TickTick has its own Microsoft To Do importer. Where to find it on the web, iPhone and Android, what to check after importing, and why to back up first.",
    "h1": "How to move Microsoft To Do to TickTick",
    "answer": "Yes, in 4 steps: TickTick has its own Microsoft To Do importer, so you don't need MoveMyTodo to get there. On the web, click your avatar in the top left, then Settings → Integrations & Import, and choose Microsoft To Do; in the iPhone and Android apps it's under Settings → Import & Integration. It's a one-time import, not a live sync. Download a free backup of your lists first, so you keep a copy that doesn't depend on either app.",
    "faq": ["ticktick", "ticktick_sync", "ticktick_limits", "todoist", "export"],
    "links": ["microsoft-to-do-alternatives", "microsoft-to-do-to-todoist", "export-microsoft-to-do", "microsoft-to-do-shutting-down"],
    "body": """
<h2>Steps</h2>
<ol>
<li><b>Back up first.</b> Download a free <a href="/export-microsoft-to-do/">backup of all your lists</a> (CSV, Markdown or JSON). It's your reference for checking the import, and a copy you keep whichever app you end up in.</li>
<li><b>On the web:</b> sign in at <a href="https://ticktick.com/">ticktick.com</a>, click your avatar in the top left, then <b>Settings → Integrations &amp; Import</b>. Under <b>Import</b>, choose <b>Microsoft To Do</b> (TickTick labels it “Microsoft Todo”) and follow its prompts. TickTick's help also lists importing under <b>Settings → Account → Backup &amp; Import</b>, depending on the layout you see.</li>
<li><b>On iPhone or Android:</b> open TickTick, then <b>Settings → Import &amp; Integration → Microsoft To Do</b>.</li>
<li><b>Check the result against your backup.</b> Count the tasks in a couple of lists, and open a few tasks that have steps, due dates, repeats and notes.</li>
</ol>
<h2>At a glance</h2>
<table class="facts"><caption>Microsoft To Do → TickTick (checked """ + GUIDES_CHECKED + """)</caption>
<tr><th scope="row">Importer</th><td>TickTick's own, built in. Choose Microsoft To Do and follow its prompts.</td></tr>
<tr><th scope="row">Web</th><td>Avatar (top left) → Settings → Integrations &amp; Import → Microsoft To Do.</td></tr>
<tr><th scope="row">iPhone and Android</th><td>Settings → Import &amp; Integration → Microsoft To Do.</td></tr>
<tr><th scope="row">Sync</th><td>None. It copies your tasks once; anything you change in To Do afterwards stays in To Do.</td></tr>
<tr><th scope="row">What carries over</th><td>The TickTick Help pages we checked don't list which To Do fields come across, so check a few tasks after importing.</td></tr>
<tr><th scope="row">Plan limits</th><td>TickTick's free and Premium plans have different limits on lists and tasks. Check TickTick's current limits before importing a large account.</td></tr>
</table>
<p class="src">Source: TickTick Help, <a href=\"""" + TICKTICK_HELP_BACKUP + """\">“Data Backup and Import”</a> and <a href=\"""" + TICKTICK_HELP_IMPORT + """\">“Import from Other Apps”</a>.</p>
<h2>Before you import</h2>
<ul>
<li><b>Plan limits.</b> With many lists, merge small ones in To Do first, or import only the lists you still use, so you stay inside TickTick's limits for your plan.</li>
<li><b>Shared lists.</b> Sharing doesn't move with any import. Re-share the lists in TickTick with the same people.</li>
<li><b>File attachments.</b> Save the files you need from To Do before June 30, 2027; the backup marks which tasks have them.</li>
<li><b>Work or school accounts.</b> Some organisations only let you sign in to apps an admin has approved, and that applies to outside tools in general, MoveMyTodo included. If you see an admin-approval message, ask your IT team.</li>
</ul>
<h2>Where MoveMyTodo fits</h2>
<p>For TickTick, only as the backup. MoveMyTodo doesn't make a TickTick import file and can't write to TickTick; TickTick's own importer does the move. What MoveMyTodo adds is a free, read-only copy of every list, step, note, due date and repeat rule, as CSV, Markdown or JSON, so you have something to check the import against and a copy that stays yours after June 30, 2027.</p>
"""
  },
  {
    "slug": "microsoft-to-do-to-notion",
    "published": "2026-12-14",
    "updated": "2026-12-18",
    "crumb": "To Do → Notion",
    "title": "How to Move Microsoft To Do to Notion (Free CSV Import)",
    "description": "Move Microsoft To Do into a Notion database with a free CSV: one page per task, 16 columns as properties. Import steps, property types, and an Active view.",
    "h1": "How to move Microsoft To Do to Notion",
    "answer": "Yes, free, in 5 steps: download your To Do lists as a CSV file and import it into Notion. MoveMyTodo downloads every list as a free CSV (read-only sign-in, no task limit), and Notion's CSV import, on desktop or the web, turns it into a database: one page per task, with 16 columns such as List, Status, Due date, Steps and Notes as properties you can sort, filter and turn into Select or Date fields.",
    "faq": ["notion", "csv_cols", "notion_again", "safe", "cost"],
    "links": ["export-microsoft-to-do", "microsoft-to-do-to-obsidian", "microsoft-to-do-alternatives", "microsoft-to-do-shutting-down"],
    "body": """
<h2>Steps</h2>
<ol>
<li>On <a href="/#app">MoveMyTodo</a>, click <b>Sign in with Microsoft</b> and allow read access to your tasks.</li>
<li>Untick any lists you don't want. If you only want open tasks in Notion, untick <b>Include completed tasks</b>.</li>
<li>Click <b>CSV for Excel / Sheets</b>. The CSV backup is free, with no limit on lists or tasks.</li>
<li>Open Notion on your computer or on the web (CSV import isn't available in Notion's mobile apps) and start an import in one of three ways: <b>Settings → Import</b> in the sidebar; <b>•••</b> on a page → <b>More → Import → CSV</b>; or type <b>/import</b> on a page. Choose the CSV file.</li>
<li>Notion creates a database: each row becomes a page (one per task) and each column becomes a property.</li>
</ol>
<h2>What's in the CSV</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col">Column</th><th scope="col">What it holds</th><th scope="col">Good Notion property type</th></tr></thead><tbody>
<tr><th scope="row">List</th><td>The To Do list the task was in</td><td>Select</td></tr>
<tr><th scope="row">Title</th><td>The task</td><td>Name (title)</td></tr>
<tr><th scope="row">Status</th><td>“Open” or “Completed”</td><td>Select</td></tr>
<tr><th scope="row">Due date</th><td>Due day, as 2027-01-15</td><td>Date</td></tr>
<tr><th scope="row">Reminder</th><td>Reminder date and time, with your time zone offset</td><td>Text</td></tr>
<tr><th scope="row">Repeats</th><td>The repeat rule in words, such as “Every 2 weeks on Mon, Wed”</td><td>Text</td></tr>
<tr><th scope="row">Important</th><td>“Yes” for starred tasks, otherwise empty</td><td>Select</td></tr>
<tr><th scope="row">Start date</th><td>Start day, if the task has one</td><td>Date</td></tr>
<tr><th scope="row">Steps</th><td>All steps in one cell, one per line, marked [x] or [ ]</td><td>Text</td></tr>
<tr><th scope="row">Steps done</th><td>A count such as “2 of 5”</td><td>Text</td></tr>
<tr><th scope="row">Notes</th><td>The task's note as plain text</td><td>Text</td></tr>
<tr><th scope="row">Categories</th><td>To Do categories, separated by commas</td><td>Text</td></tr>
<tr><th scope="row">Links</th><td>Linked web addresses, one per line</td><td>Text</td></tr>
<tr><th scope="row">Has attachments</th><td>“Yes” if the task has files in To Do (the files aren't in the CSV)</td><td>Text</td></tr>
<tr><th scope="row">Created</th><td>When the task was created</td><td>Text</td></tr>
<tr><th scope="row">Completed</th><td>When it was completed; empty for open tasks</td><td>Text</td></tr>
</tbody></table></div>
<h2>Set it up in Notion</h2>
<ul>
<li><b>Check the page names.</b> Every Notion database has one Name (title) property. After importing, check that it holds your task titles, not the list names. If it doesn't, open the CSV in Excel or Google Sheets, move the Title column to the front, save it as CSV and import again.</li>
<li><b>Make List and Status Select properties.</b> Click the property's name and change its type to Select. You can then group a board by List, or colour Open and Completed.</li>
<li><b>Make Due date a Date property</b>, so calendar and timeline views can use it.</li>
<li><b>Add an Active view.</b> Add a table or board view with the filter Status is Open, so completed tasks stay in the database but out of your way.</li>
<li><b>Only want open tasks at all?</b> Untick <b>Include completed tasks</b> in MoveMyTodo before downloading, and the CSV won't have them.</li>
</ul>
<h2>Good to know</h2>
<ul>
<li>A standard CSV import adds new rows; it doesn't update rows that are already there. Importing the same file twice gives two copies of each task, and To Do and Notion don't stay in sync.</li>
<li>Reminder times and repeat rules arrive as text. Set up the ones you still need in Notion.</li>
<li>File attachments aren't in the CSV. The Has attachments column shows which tasks had them, so you can save those files from To Do before June 30, 2027.</li>
<li>Keep the CSV file. It's a complete copy that doesn't depend on Microsoft or Notion.</li>
</ul>
<p class="src">Notion facts from Notion's Help Center on importing CSV files, checked """ + GUIDES_CHECKED + """. CSV columns as MoveMyTodo writes them today.</p>
"""
  },
  {
    "slug": "microsoft-to-do-to-obsidian",
    "published": "2026-12-14",
    "updated": "2026-12-18",
    "crumb": "To Do → Obsidian",
    "title": "How to Export Microsoft To Do to Obsidian (Free Markdown)",
    "description": "Export Microsoft To Do as one free Markdown file for Obsidian: a heading per list, tasks as checkboxes, steps and notes indented underneath. No plugin needed.",
    "h1": "How to export Microsoft To Do to Obsidian",
    "answer": "Yes, free, in 5 steps: download your To Do lists as one Markdown file and put it in your vault. MoveMyTodo downloads every Microsoft To Do list as one free .md file: a heading for each list, each task as a Markdown checkbox with its due date and other details, steps as indented checkboxes and notes as indented quotes. Put the file in your vault folder and Obsidian shows it straight away, with no plugin needed.",
    "faq": ["obsidian", "obsidian_sync", "export", "safe", "after"],
    "links": ["export-microsoft-to-do", "microsoft-to-do-to-notion", "microsoft-to-do-alternatives", "microsoft-to-do-shutting-down"],
    "body": """
<h2>Steps</h2>
<ol>
<li>On <a href="/#app">MoveMyTodo</a>, click <b>Sign in with Microsoft</b> and allow read access to your tasks.</li>
<li>Untick any lists you don't want. If you only want open tasks, untick <b>Include completed tasks</b>.</li>
<li>Click <b>Markdown</b>. One <code>.md</code> file downloads, free and with no limit on lists or tasks.</li>
<li>Move the file into your Obsidian vault folder. Obsidian picks it up like any other note.</li>
<li>Open it. The checkboxes work with Obsidian's own Markdown, and each list heading shows in the outline.</li>
</ol>
<h2>What the file looks like</h2>
<pre><code># Microsoft To Do backup

Exported 2026-12-14 · 2 lists · 5 tasks (4 open, 1 completed)

## Trip to Lisbon

- [ ] Book flights — due 2027-01-15 · reminder 2027-01-10 09:00 · important
    - [x] Compare prices
    - [ ] Pick seats
    &gt; Window seat if possible
    - 🔗 &lt;https://example.com/flights&gt;
- [ ] Renew passport — due 2027-02-01
- [x] Buy travel adapter

## Home

- [ ] Pay rent — due 2027-01-01 · every month on day 1 · Bills
- [ ] Water plants
</code></pre>
<table class="facts"><caption>How each part of To Do is written</caption>
<tr><th scope="row">Top of the file</th><td>A <code># Microsoft To Do backup</code> heading, the export date and task counts.</td></tr>
<tr><th scope="row">Lists</th><td>One <code>## List name</code> heading per To Do list. A list with no tasks says <i>No tasks</i>.</td></tr>
<tr><th scope="row">Tasks</th><td>Markdown checkboxes: <code>- [ ]</code> open, <code>- [x]</code> completed.</td></tr>
<tr><th scope="row">Details</th><td>After the dash, in plain text: due date, reminder time, repeat rule, important, categories.</td></tr>
<tr><th scope="row">Steps</th><td>Indented checkboxes under the task, ticked if done.</td></tr>
<tr><th scope="row">Notes</th><td>Indented quote lines (<code>&gt;</code>) under the task.</td></tr>
<tr><th scope="row">Links</th><td>Indented <code>- 🔗</code> lines with the web address.</td></tr>
</table>
<p>Characters that mean something in Markdown, such as <code>#</code> or <code>[</code>, are escaped with a backslash in task titles, so a “#” in a title doesn't turn into an Obsidian tag. Categories are written as plain words, not tags.</p>
<h2>One note per list (optional)</h2>
<p>The backup is one file, which is easy to search. If you'd rather have a note for each list, create a note per list and cut each <code>##</code> section into it.</p>
<h2>Good to know</h2>
<ul>
<li>It's standard Markdown, so no plugin is needed. Community plugins that track tasks use their own date formats, so they won't read “due 2027-01-15” as a due date unless you edit it.</li>
<li>It's a one-time copy, not a sync. Ticking a box in Obsidian doesn't change To Do, and MoveMyTodo doesn't keep the file up to date; download a new one when you need it.</li>
<li>File attachments aren't in the file. Save the ones you need from To Do before June 30, 2027.</li>
<li>The same file works in any Markdown editor, or as plain text.</li>
</ul>
<p class="src">File format as MoveMyTodo writes it, checked """ + GUIDES_CHECKED + """.</p>
"""
  },
  {
    "slug": "new-year",
    "crumb": "New year, new to-do app",
    "title": "New Year, New To-Do App: Start 2027 Without Losing Your Lists",
    "description": "Microsoft To Do retires June 30, 2027. A January reset for your lists: back up first, choose the app you'll keep, and move lists, steps and due dates without retyping.",
    "h1": "New year, new to-do app: start 2027 without losing your lists",
    "answer": "January is the calm month to leave Microsoft To Do: the shutdown is still six months away, you are already setting up 2027, and you can test a new app before a deadline forces you. Back up first (free CSV, Markdown or JSON), pick the app that fits your devices, then move one list and check it before moving the rest.",
    "faq": ["when", "migrate", "best", "export", "after"],
    "links": ["microsoft-to-do-alternatives", "microsoft-to-do-shutting-down", "microsoft-to-do-to-google-tasks", "microsoft-to-do-to-apple-reminders", "microsoft-to-do-to-things-3", "microsoft-to-do-to-todoist", "january-2027"],
    "published": "2026-12-06",
    "updated": "2026-12-10",
    "body": """
<h2>Why January is the right month to switch</h2>
<ul>
<li><b>Six months of buffer.</b> Microsoft To Do stops working on June 30, 2027. Moving in January leaves time to compare apps, test one list and fix anything that did not arrive, without a deadline hanging over it.</li>
<li><b>You are already setting up 2027.</b> New calendars, goals and routines are being decided now. Put them in the app you will still have in July instead of adding them to one that is going away.</li>
<li><b>You can run both for a while.</b> To Do keeps working until June 30, 2027, so you can move a list, use it in the new app for a week, and go back if it does not fit.</li>
<li><b>Waiting is riskier than it looks.</b> Microsoft's own export was not available when we last checked (""" + CHECKED + """), and Microsoft has not said how long the To Do API or export will keep working after the apps retire. A free backup now takes a minute and removes that risk.</li>
</ul>
<h2>The 20-minute New Year reset</h2>
<ol>
<li><b>Back up first (2 minutes).</b> Sign in to <a href="/#app">MoveMyTodo</a> with read-only Microsoft access and download a CSV, Markdown, JSON or printable copy of every list. This is your fallback, whichever app you choose.</li>
<li><b>Prune before you move (5 minutes).</b> Open the CSV and filter to open tasks. Most lists carry years of one-off items. Keep what is still live; completed tasks stay in the backup and do not need to be recreated.</li>
<li><b>Choose by device, sharing and price (5 minutes).</b> The table below is the short version; the <a href="/microsoft-to-do-alternatives/">full alternatives guide</a> compares how each app receives your lists.</li>
<li><b>Move one list and check it (5 minutes).</b> Start with a small list. Use MoveMyTodo for Google Tasks, Apple Reminders or Things 3, or the app's own importer for Todoist or TickTick. Count the tasks and open a few with steps and due dates.</li>
<li><b>Move the rest, then run both for a week (3 minutes plus waiting).</b> When the test list looks right, move the rest. Keep To Do installed until you have used the new app for a week and nothing is missing.</li>
</ol>
<h2>Which app fits your 2027?</h2>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th scope="col">App</th><th scope="col">Best if you</th><th scope="col">How your To Do lists get there</th></tr></thead><tbody>
<tr><th scope="row">Google Tasks</th><td>Use Gmail, Google Calendar or Android and want a free, simple app.</td><td>No importer; <a href="/microsoft-to-do-to-google-tasks/">MoveMyTodo</a> creates a list for each To Do list, with steps as subtasks.</td></tr>
<tr><th scope="row">Apple Reminders</th><td>Use iPhone, iPad and Mac and want a free app built in.</td><td>No importer; <a href="/microsoft-to-do-to-apple-reminders/">MoveMyTodo</a> makes a Mac import file. On iPhone there is also a free route through an Outlook account.</td></tr>
<tr><th scope="row">Things 3</th><td>Are on Apple devices and want a carefully designed paid app.</td><td>No importer; <a href="/microsoft-to-do-to-things-3/">MoveMyTodo</a> turns each list into a project, steps into checklist items and due dates into deadlines.</td></tr>
<tr><th scope="row">Todoist</th><td>Want natural-language dates, filters and apps everywhere.</td><td>Todoist's own free importer works on every plan; see the <a href="/microsoft-to-do-to-todoist/">step-by-step guide</a>.</td></tr>
<tr><th scope="row">Microsoft Planner</th><td>Have a work or school account and your organisation uses Planner.</td><td>Existing To Do tasks are <b>not</b> copied in; they stay visible in Planner until June 30, 2027. Personal accounts cannot use Planner.</td></tr>
</tbody></table></div>
<p>Checked """ + APPS_CHECKED + """. Import options change; check the app's own help before you rely on one.</p>
<h2>What not to do in January</h2>
<ul>
<li>Do not delete To Do after one successful move. Keep it until you have used the new app for a week or two.</li>
<li>Do not move shared lists and assume they stay shared. Sharing does not transfer; re-share in the new app.</li>
<li>Do not wait for a perfect app. The best app is the one you will actually use; you can change again later, and the backup stays yours.</li>
</ul>
"""
  },
  {
    "slug": "january-2027",
    "crumb": "January 2027 switch plan",
    "title": "January 2027: A Four-Week Plan to Move Off Microsoft To Do",
    "description": "A week-by-week January plan to back up, prune and move your Microsoft To Do lists before the June 30, 2027 shutdown, with what to check after each step.",
    "h1": "January 2027: a four-week plan to move off Microsoft To Do",
    "answer": "You do not need to move everything on day one. Give it four short January sessions: back up and audit in week 1, choose and test one list in week 2, move the rest in week 3, and verify in week 4. That leaves months of buffer before Microsoft To Do stops working on June 30, 2027.",
    "faq": ["when", "migrate", "export", "repeat", "deleted", "after"],
    "links": ["new-year", "microsoft-to-do-alternatives", "microsoft-to-do-shutting-down", "export-microsoft-to-do", "microsoft-to-do-to-google-tasks", "microsoft-to-do-to-things-3"],
    "published": "2026-12-06",
    "updated": "2026-12-10",
    "body": """
<h2>The four-week plan at a glance</h2>
<ol>
<li><b>Week 1 — back up and audit (20–30 minutes).</b> You have a CSV or JSON copy and a shortlist of tasks that are still live.</li>
<li><b>Week 2 — choose one destination and test one list (20 minutes).</b> The test list has the right tasks, steps and due dates.</li>
<li><b>Week 3 — move the rest (20–40 minutes).</b> Every list you still use is in the new app.</li>
<li><b>Week 4 — verify and update your routines (20 minutes).</b> You have used the new app for a week and nothing important is missing.</li>
</ol>
<h2>Week 1: back up and audit</h2>
<ol>
<li>Sign in to <a href="/#app">MoveMyTodo</a> with read-only Microsoft access. Download the CSV (best for filtering), plus JSON or Markdown if you want a more complete copy.</li>
<li>Open the CSV in Excel or Google Sheets and filter out completed tasks. Mark each list as <b>keep</b>, <b>merge</b> or <b>archive</b>. Most people carry over far fewer tasks than they have.</li>
<li>Write down the lists you share with other people, and any tasks with file attachments. Neither moves as-is: shared lists need re-sharing in the new app, and attachments have to be saved separately.</li>
<li>Do not delete anything from To Do yet. This week is only about knowing what you have.</li>
</ol>
<h2>Week 2: choose one destination and test one list</h2>
<ol>
<li>Pick the app that fits your devices and how you share lists. The <a href="/microsoft-to-do-alternatives/">alternatives guide</a> compares Google Tasks, Apple Reminders, Things 3, Todoist, TickTick and Planner by how your lists get there.</li>
<li>Move one small list first. For Google Tasks, Apple Reminders or Things 3, use MoveMyTodo; for Todoist or TickTick, use the app's own importer.</li>
<li>Open the new list and check the task count, two or three tasks with steps, the due dates, notes and completed items. If something is wrong, stop and fix it on the test list before moving anything else.</li>
<li>Keep using the test list for a few days. If the app does not fit, choose another; the free backup means you are not starting over.</li>
</ol>
<h2>Week 3: move the rest</h2>
<ol>
<li>Move the lists marked <b>keep</b>, and merge the small lists first if you are using Todoist's free plan (5 active personal projects).</li>
<li>Move in batches and check the counts after each batch. A big account can take a few minutes; do not close the tab while it is writing.</li>
<li>Keep To Do installed and unchanged. You are copying, not deleting; if a list does not arrive, the original is still there.</li>
</ol>
<h2>Week 4: verify and update your routines</h2>
<ol>
<li>Compare the new app with your shortlist: every live list present, open tasks counted, steps and due dates in the right places.</li>
<li>Check the cases that need manual work: repeating tasks (if you used MoveMyTodo, the repeat rule is written into the task notes, so set it again), shared lists (re-share), attachments (save them from To Do) and completed tasks you still want to find.</li>
<li>Update the routines around the app: phone home screen, calendar widgets, shortcuts, and any automation that pointed at To Do.</li>
<li>Keep the backup file somewhere you will find it. Keep To Do until you have used the new app for a week or two; there is no reason to rush the last step before June 30, 2027.</li>
</ol>
<h2>What to check after the move</h2>
<table class="facts"><caption>Quick verification list</caption>
<tr><th>Lists</th><td>Every list you still use exists, with the same name or a clear “(from To Do)” suffix.</td></tr>
<tr><th>Tasks</th><td>Open task counts match the CSV shortlist; completed tasks are either moved or still in the backup.</td></tr>
<tr><th>Steps</th><td>A few tasks with steps show subtasks or checklist items, ticked where they were done.</td></tr>
<tr><th>Dates and reminders</th><td>Due dates are on the right day. Reminder times may be written into notes if the new app cannot take them through an import.</td></tr>
<tr><th>Notes and links</th><td>Open a task with a long note or a link and confirm it arrived.</td></tr>
<tr><th>Repeating tasks</th><td>If you used MoveMyTodo, the rule text is in the notes; recreate the repeat in the new app.</td></tr>
<tr><th>Shared lists</th><td>Re-share with the same people and check their access.</td></tr>
<tr><th>Attachments</th><td>MoveMyTodo doesn't move files, and Todoist's importer adds them only as task comments, within your plan's limits. Save the files you need from To Do before June 30, 2027.</td></tr>
</table>
<h2>If you use a work or school account</h2>
<p>Microsoft points work and school accounts to Planner, but existing To Do tasks are not migrated into it: they stay visible in Planner until June 30, 2027, then disappear. Back up first, then recreate the tasks you still need in Planner or move personal lists to a personal app. Some organisations block third-party sign-in; if you see an admin-approval message, ask your IT team, or use the free backup another way.</p>
<h2>If you fall behind</h2>
<p>Do the backup now even if you do not move anything else. Then move one list a week instead of four sessions. The deadline is June 30, 2027, not January; the January plan is only there to make the last week boring.</p>
"""
  },
]

# Who MoveMyTodo is for, and who should use something else. Plain statements, shown on /about/ and in llms.txt.
BEST_FOR = [
    "People with a personal Microsoft account (Outlook.com, Hotmail, Live, Microsoft 365 Personal or Family) who are moving to Google Tasks, Apple Reminders or Things 3, which have no Microsoft To Do importer of their own.",
    "Anyone who wants a complete, free backup of their To Do lists (CSV, Markdown, JSON or a printable page) before June 30, 2027, whichever app they pick next.",
    "People who want lists, steps, notes, due dates and completed tasks to arrive in the right lists, not retyped by hand.",
]
NOT_FOR = [
    "Moving to Todoist or TickTick: both have free built-in Microsoft To Do importers, so MoveMyTodo isn't needed.",
    "Most work or school accounts right now: many organizations block sign-in to apps from unverified publishers, including MoveMyTodo. Ask your IT admin, or use Planner, which Microsoft provides for those accounts.",
    "Keeping To Do and another app in live two-way sync: MoveMyTodo copies once. File attachments aren't moved either; save them from To Do first.",
]

