# US Immigration Law Training (Legal Support Help)

A static, five-day training portal in the Legal Support Help course dashboard design, the same system as the Case Management Training. It uses League Spartan type, LSH navy and orange, gold buttons, white day cards in the navy-to-gold frame and a stats band. The top bar follows the LSH course pattern: the course name, then 📊 Dashboard, 📘 Lessons, 🧪 Practice Lab, ✅ Knowledge Checks, 🛠 Admin and 🏅 Scorecards. Admin gathers the trainer tools: Trainee Scorecards, the Autograders status, the Revision Log and the Roadmap. Practice Lab and Knowledge Checks open section pages of day cards. Each day has these parts:

1. **Lesson Deck** (the day's landing page): one deck in the LSH lesson-deck pattern. Slide 0 is the Lesson Card, which scales its type to fill the deck and centres itself, with the Activity & Task Sequence, Today's Focus, the Objective and the Key Takeaways. It is followed by the original slides (with the legal updates), each under its section band. A bottom bar holds Previous, 🗺 Roadmap, a progress row, Next up and Next.

**One screen fits all:** on laptops and desktops (1001×480 and up) the window never scrolls. The top bar and footer stay in place. The dashboard and the lesson deck fit the screen exactly, with each slide sized to the room left. Longer pages (Practice Lab, Knowledge Check, Scorecards) scroll inside the area between the bar and the footer. **The 🗺 Roadmap is a pop-up** that lists every day's sections, labs and checks; it opens from the dashboard and from the deck.
2. **Key Points**: a summary of each section, plus the glossary.
3. **Practice Lab**: five graded Skill Activities on one running client file at the fictional Alvarez Immigration Law firm. Each takes about 10 minutes and uses single-choice, select-all and ordering tasks. The latest attempt counts.
   **🌐 Las Vegas Website Simulator** (`#day-N-web`, data in `data/websims.js`): each day's Practice Lab also has one practice copy of a website an immigration legal assistant in Las Vegas uses, laid out like the LSH portal simulations: the case file on the left (papers arrive as you go), the website on the right with its address bar, menu and "Your move" steps. Day 1: USCIS office locator (Las Vegas Field Office). Day 2: Clark County Clerk marriage records. Day 3: EOIR Automated Case Information (Las Vegas Immigration Court). Day 4: Clark County courts public case search. Day 5: ICE Online Detainee Locator (Henderson Detention Center). Each page says it is a practice copy and links to the real site; clients and numbers are fictional. Each simulator is scored like a Skill Activity (saved as `web` on the day): its latest attempt counts in the Skill Activities grading system, and it appears in the Batch Sheet's daily rows, missing-work alerts and daily compliance.
4. **Knowledge Check**: 20 questions, shown one at a time on a question ladder. **70% passes and opens the next day**; the best score counts. Two written **Takeaways** follow. They are AI-graded against a rubric, with a self-assessment fallback when AI grading is unavailable.

The **Final Assessment** draws 25 random questions from all five Knowledge Checks.

## Aligned with the Case Management training (CM)

The course runs the way CM does. Everything below is in `index.html` unless a data file is named.

- **The look:** the LSH standard page style. The office photo shows through a wash at .40 and the panels on top of it are see-through glass (`--surface-glass`, `--surface-blur`), with the navy gradient bar, accent buttons and a lit edge on hover. Muted text is `#2B2F3E` so it keeps WCAG AA against the photo.
- **The top bar:** the LSH mark, then one pill per section: 📚 Dashboard, 📘 Lessons, 📁 Case File, 🧪 Practice, ✅ Knowledge Checks, 🧰 Tools ▾ (Know Your Tools, USCIS Case Status, Website Simulators, Live Roleplay, Immigration Tools Lab), 📚 Guides ▾ (LSH Atlas, My Notes, Attendance, and for trainers the Facilitator Guide and SOP Reference), then 🏅 Scorecard and 🎓 LSH Academy Index.
  - Trainers (the course's owner or editors) get 🔓 Open Lessons, 👁 Switch View and 🛡 Admin in place of 🏅 Scorecard. 👁 Switch View shows the course exactly as a trainee sees it, locks included, and 👁 Trainer View switches back.
  - On a copy with no sign-in (the deployed site), 🛡 Admin, Presenter view and the trainer guides stay on the bar.
- **🔓 Open Lessons** (`#admin-open`, a third tab in Admin): opens a day for every trainee before they pass the day before. It is saved in the shared course data as `settings/open`.
- **The lesson** (`#day-N`, `#day-N-sK`):
  - Slide 0 is the **Training Agenda**.
  - A section's first slide shows **🗺 The Roadmap**: the section's topics, in order, before any of them is taught.
  - A glossary term is explained in a **📖 In plain English** box on the first slide that uses it. On those slides the key takeaway moves to the **💡 Tips** button on the band.
  - The bottom bar adds **⛶ Full screen**, **🖥 Presenter view** and **Step k of N ▾**, a list of every slide by section to jump to.
  - Leaving the deck for the Practice Lab or the Knowledge Check leaves full screen first.
- **🖥 Presenter view:** opens a second window with only the slide (`?share=1`), to share in Google Meet. The trainer's window shows the slide, its **🗒 Talking points**, the check question and the next slide. Next and Previous in either window move both (a `BroadcastChannel`).
  - The talking points are in `content/scripts/dayN.json`, keyed by slide number: `say` is 2–6 points starting "• ", each at most 25 words; `ask` is optional and must be a question.
  - `scripts/build_course.py` checks them and writes `data/scripts.js`. They never appear on the slides trainees see.
- **📋 SOP Reference** (`#sop-N`): each day's run of show, with Time, Segment, Do, Say and Watch for. It is generated from the lessons, the Skill Activities, the simulator, the roleplay calls and the talking points. A detailed slide-by-slide script follows, with a 🎤 Present button for each section.
- **🧑‍🏫 Facilitator Guide** (`#guide`): how to run a live session with the course.
- **📁 Case File** (`#casefile-N`) has three tabs:
  - **📁 Case File:** the client, matter, role, the file and the day's Skill Activities.
  - **📄 Documents:** every exhibit on the file, linked to the activity that uses it.
  - **🗂 Workspace:** the trainee's own notes on the file, saved as they type (`ws` on the day).
- **🕘 Attendance** (`#attendance`): check in and check out of each day's session. It is saved with progress as `att`, and trainers see the batch's check-ins on the same page.
- **📞 Live Roleplay** (`#roleplay-N`): two calls a day on the day's file (`data/roleplay.js`: persona, mood, opening line, goal, checklist, "must never").
  - The trainee types what they would say and the caller answers in character, through Claude inside the published page or the Worker's `POST /api/roleplay`.
  - Ending the call scores it against the checklist, less 15 for each "must never". The best score is saved as `rp` on the day.
  - The prompts are in `grading.js` (`roleplayPrompt`, `roleplayScorePrompt`). With no call partner connected, the trainee ticks the checklist themselves.

## Scorecards (same model as the Case Management training)
There are six grading systems, each weighted the same. The overall score is the average of the systems that have a score. A trainee is **Ready** at 80% or more overall with all five days passed. Tints are green at 85% and above, amber at 70–84%, and red under 70%.

| Grading system | Grader | What it counts |
|---|---|---|
| Knowledge Checks | Automatic | Each day's 20-question check; 70% passes and opens the next day (best score) |
| Takeaways | AI Grader | The two written answers after each check, graded against a rubric |
| Skill Activities | Automatic | Each activity's tasks on the day's case file, and the day's Las Vegas Website Simulator (latest attempt) |
| AI Grader | AI Grader | Each activity's written work note, graded against the case file (latest of 3 attempts) |
| Trainer Review | Trainer | The trainer's 0–100 score and note on each day's work |
| Final Assessment | Automatic | 25 questions across all five days (best attempt) |

**The AI Grader** sits at the end of every Skill Activity. The trainee writes the note they would leave on the file for the attorney. The grader is given the activity's brief, exhibits and every task's correct answer as its answer key, and it scores four dimensions:
- Accuracy (35%);
- Completeness (30%);
- Scope and escalation (20%): stays within a legal assistant's role;
- File-ready writing (15%).

The page computes the total from those four scores. The result shows a coach's note, what went well, each challenge (what happened, why it matters, how to fix it) and one thing to try next time. Trainees get 3 graded attempts. The answer key opens only when no attempt is left or the trainee chooses "I'm done". If the grader can't be reached, no attempt is used. Where AI isn't available at all, the trainee self-assesses against the answer key.

- **Trainees** see their own scorecard, including the Trainer Review notes, and can enter a Batch ID.
- **Trainers** (the artifact owner or editors) see every trainee in one sheet. The sheet is sortable and can be filtered by batch, and a Download .csv button exports it.
  - It has columns for each grading system, the Overall and the Result.
  - Clicking a trainee opens their card: every graded work note and a Trainer Review box per day (score and note).

Scores are saved in the browser. When the course is opened as a published artifact, they also sync to its shared database. In `scorecards`, each trainee writes only their own record, and only trainers can read the whole collection. In `reviews`, only trainers write, and each trainee can read only their own review. Trainees must be shared as **Contributors** for their scores to save there.

## Autograders (Claude)

Every written answer is graded by Claude: each Skill Activity's work note and each Knowledge Check Takeaway. The prompts, rubrics and scoring live in one file, `grading.js`, used by both graders:
- **On the deployed site:** the page sends the answer to the Worker's `POST /api/grade` (`worker/index.js`).
  - The Worker reads the rubric, case file and answer key from `data/course.js`, so the endpoint grades this course's work and nothing else.
  - It calls Claude through the official Anthropic SDK: model `claude-opus-5-5` (the `ANTHROPIC_MODEL` var), effort `medium`, a JSON schema for the answer, and server-side fallbacks if the model declines.
  - The page works out the total from the four dimension scores.
- **In the published Claude page:** Claude grades inside the page itself, with the same prompts.
- **Auto-grade:** if the grader is busy, the work is kept as handed in and sent again automatically while the trainee has the course open. Retries back off at 1 minute, 10 minutes, 1 hour, then every 6 hours, with at most 6 failed tries a day. A retry uses none of the trainee's 3 attempts.
- **No grader available:** the trainee self-assesses against the answer key.

**Setup (one time):** add the Anthropic API key as a Worker secret named `ANTHROPIC_API_KEY`, either in Cloudflare → Workers & Pages → immigrationlawtraining → Settings → Variables and Secrets, or with:

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

`GET /api/grade/status` reports whether the key is set; it never returns the key. Each browser address is limited to 60 gradings an hour.

**Checks:** `npm install`, then `npm run check` (syntax plus `wrangler deploy --dry-run`).

## Deploying

Cloudflare Workers Builds deploys the Worker (`immigrationlawtraining`) from the GitHub repository. Only `main` builds:

| A push to | Cloudflare runs | What it does |
|---|---|---|
| `main` | `npx wrangler deploy` | Updates the live site |
| any other branch | nothing | Branch previews are off, so nothing is built or published |

So a change reaches trainees only once it is on `main`. The crawlers check every pull request before it is merged, and every push to `main` again, live site included. The settings are in Cloudflare → Workers & Pages → immigrationlawtraining → Settings → Build → Branch control: the production branch is `main`, and **Enable Preview Builds** is off.

Keep previews off. A preview would also need the shared course storage (`LSH_KV`), which holds the real staff records, so it could change them. The `previews` block in `wrangler.json` matters only if previews are turned back on: then give previews storage of their own, keep its `vars` in step with the top-level `vars`, and expect the graders to report "not configured" there, since previews don't get the production secret.

## Crawlers (automated checks)

Three crawlers in `tests/crawlers/` check that the course works end to end. GitHub Actions runs them (`.github/workflows/crawlers.yml`) on every pull request, on every merge to `main`, and every night at 10:17 UTC. You can also start a run from the Actions tab with **Run workflow**. If the nightly run fails, the workflow opens an issue labelled `crawler`, or comments on the one already open.

| Crawler | What it checks | When it runs |
|---|---|---|
| 🔗 **Links** (`links.mjs`) | Starts on the dashboard and follows every link to every page (98 pages, about 4,600 links). Every `#` link must go to a page the course has, and slide and activity links must stay inside their day. Every linked file, slide image and Revision Log original must exist. Outside links must open in a new tab; the LSH Academy Index is the one that opens in the same tab on purpose. Every outside website must answer. | Pull requests, merges, nightly |
| 🧭 **Trainee flows** (`flows.mjs`) | Plays a new hire from empty progress. Day 2 starts locked. On every day, every slide image loads and the Step menu and Next work. All five Skill Activities and the Website Simulator score 100% with the right answers. The Case File workspace saves and a Live Roleplay call is saved. Passing the Knowledge Check opens the next day. Then the Final Assessment, Attendance and the Scorecard. Presenter view opens a slides window that follows Next. A simulated trainer uses Open Lessons and Switch View. Finally, every page is checked at 1366×768, 1440×900 and 390×844 for script errors, sideways scroll, and page scroll on laptops. | Pull requests, merges, nightly |
| 🌐 **Live site** (`live.mjs`) | Checks the deployed Worker. The page, the data files and all slide images are served, each as its own file type (the site answers a missing file with its home page, so a status of 200 alone proves nothing), and the live course matches this repository. The main pages render. The graders are configured. The Worker refuses another site's requests and malformed ones. The nightly run also makes one real call to each grader (Live Roleplay reply and score, work note, Takeaway), which costs a few cents. | Merges (after the deploy), nightly |

A failure is a real problem: a broken link, a page that errors, a score that doesn't save, or a layout that scrolls. Websites that refuse automated visits (uscis.gov, state.gov and some court sites answer robots with 403) are listed as warnings to click by hand. A run's summary on GitHub lists every failure and warning, and the full reports are attached to the run.

To run them on your own computer, install Playwright once:

    npm install --no-save playwright@1.63.0 && npx playwright install chromium

Then run all three crawlers, or one of them:

    npm run crawl
    npm run crawl:links
    npm run crawl:flows
    npm run crawl:live

`npm run crawl` runs the links and trainee-flow crawlers; `npm run crawl:live` checks the deployed site. Add `CRAWL_AI=1` to `crawl:live` to make the real grader calls, and set `CRAWL_URL` to check another deployment. Reports land in `tests/crawlers/out/`, which is not committed. When you add a page, add its hash to `VALID_ROUTE` in `tests/crawlers/lib.mjs`, or the link crawler flags every link to it.

## Run
Open `index.html` in a browser. To serve it instead, run `python3 -m http.server` and visit http://localhost:8000. No build step is needed to view.

## Edit content
Each day's content is stored in `content/dayN.json`. That covers slide text, sections, glossary, `practiceLab`, `knowledgeCheck` (20) and `takeaways` (2). After editing, rebuild the bundle the page loads:

    python3 scripts/build_course.py

The script validates slide counts, question and activity counts, slide references and answer indexes, then writes `data/course.js`. It also checks the Presenter view talking points in `content/scripts/dayN.json` and writes `data/scripts.js`.

## Legal review and slide revisions (as of December 2, 2026)
Slides with outdated rules or errors were corrected **in the original deck design**. Only the wording changed; layout, fonts, colours and photos are kept.
- Originals: `assets/slides/original/dayN/K.webp` (never edited).
- Corrections: `content/slide_revisions/dayN.json`. Each entry is a set of text patches drawn over the original slide.
- Rebuild: `python3 tools/revise_slides.py [N:K ...]` (needs Node with Playwright, plus Pillow). It renders the patches over each original and writes `assets/slides/dayN/K.webp`.
- Revision log: each `content/dayN.json` has an `updates` list giving the reason and sources for each revision. The portal shows the list, with before and after images, at `#updates`.

Re-check the sources before each new cohort. Several items are in active litigation (H-1B $100,000 payment, annual asylum fee, Diversity Visa program), and EB-5 amounts adjust on January 1, 2027.

## 🧑‍💼 Staff edition (self-paced)

LSH staff take this same course from its Staff card on the LSH Training Portal: same site, nothing a trainer runs. The Portal's ticket names the topic `STAFF IMMIGRATION LAW`; `js/lsh-staff.js` (loaded before the course's own script) sees it, and then every day is open, the trainer's parts (Presenter view, attendance, facilitator guide, trainer review, rankings) are out, and the wording says staff instead of trainee. For trainees and trainers nothing changes. Checked by `node tests/crawlers/staff.mjs`.

**Progress is kept on the person's record**, so the Portal's Staff CLE completion report and Trainee Monitoring show it and it follows them to another browser:

- `worker/staff.js` checks the Portal's ticket (`PORTAL_SSO_SECRET`, the Portal's own value) and keeps `ilstaff:trainee:<id>` and `ilstaff:progress:<id>` in the shared course KV (`LSH_KV`), as every other staff edition does. A day is done when its Knowledge Check is passed (70%), with the date it was first passed.
- `js/staff-sync.js` signs the page in from the ticket, remembers it for 30 days, and sends progress within 15 seconds (a Knowledge Check at once). `js/staff-record.js` holds the rules both sides share.
- Each person's copy in the browser has its own key, so people sharing a computer don't mix. Progress from before records existed (`lsh-immig-progress-v2-staff`) goes to the first person who opens the course in that browser from their Staff card.
- When progress can't reach the record (opened without the Staff card, a session over 30 days old, access closed in Program Access, no answer), a line at the top of the page says so and it stays in the browser. An admin who opens the Staff card leaves no record.
- Trainees still have no sign-in here: their progress stays in their browser. Checked by `node tests/crawlers/staff-record.mjs`.
