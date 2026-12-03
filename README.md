# US Immigration Law Training (Legal Support Help)

A static, five-day training portal in the Legal Support Help course dashboard design, the same system as the Case Management Training. It uses League Spartan type, LSH navy and orange, gold buttons, white day cards in the navy-to-gold frame and a stats band. The top bar follows the LSH course pattern: the logo and course name, then 📊 Dashboard, 📘 Lessons, 🧪 Practice Lab, ✅ Knowledge Checks, 📜 Revision Log, 🗺 Roadmap and 🏅 Scorecards. Practice Lab and Knowledge Checks open section pages of day cards. Each day has these parts:

1. **Lesson Deck** (the day's landing page): one deck in the LSH lesson-deck pattern. Slide 0 is the Lesson Card, which scales its type to fill the deck and centres itself, with the Activity & Task Sequence, Today's Focus, the Objective and the Key Takeaways. It is followed by the original slides (with the legal updates), each under its section band. A bottom bar holds Previous, 🗺 Roadmap, a progress row, Next up and Next.

**One screen fits all:** on laptops and desktops (1001×480 and up) the window never scrolls. The top bar and footer stay in place. The dashboard and the lesson deck fit the screen exactly, with each slide sized to the room left. Longer pages (Practice Lab, Knowledge Check, Scorecards) scroll inside the area between the bar and the footer. **The 🗺 Roadmap is a pop-up** that lists every day's sections, labs and checks; it opens from the dashboard and from the deck.
2. **Key Points**: a summary of each section, plus the glossary.
3. **Practice Lab**: five graded Skill Activities on one running client file at the fictional Alvarez Immigration Law firm. Each takes about 10 minutes and uses single-choice, select-all and ordering tasks. The latest attempt counts.
4. **Knowledge Check**: 20 questions, shown one at a time on a question ladder. **70% passes and opens the next day**; the best score counts. Two written **Takeaways** follow. They are AI-graded against a rubric, with a self-assessment fallback when AI grading is unavailable.

The **Final Assessment** draws 25 random questions from all five Knowledge Checks.

## Scorecards (same model as the Case Management training)
There are four grading systems, each weighted the same: Knowledge Checks, Takeaways, Skill Activities and the Final Assessment. The overall score is the average of the systems that have a score. Tints are green at 85% and above, amber at 70–84%, and red under 70%.
- **Trainees** see their own scorecard and can enter a Batch ID.
- **Trainers** (the artifact owner or editors) see every trainee in one sheet. The sheet is sortable and can be filtered by batch, each row opens that trainee's detail, and a Download .csv button exports it.

Scores are saved in the browser. When the course is opened as a published artifact, they also sync to its shared `scorecards` database: each trainee writes only their own record, and only trainers can read the whole collection. Trainees must be shared as **Contributors** for their scores to save there.

## Run
Open `index.html` in a browser. To serve it instead, run `python3 -m http.server` and visit http://localhost:8000. No build step is needed to view.

## Edit content
Each day's content is stored in `content/dayN.json`. That covers slide text, sections, glossary, `practiceLab`, `knowledgeCheck` (20) and `takeaways` (2). After editing, rebuild the bundle the page loads:

    python3 scripts/build_course.py

The script validates slide counts, question and activity counts, slide references and answer indexes, then writes `data/course.js`.

## Legal review and slide revisions (as of December 2, 2026)
Slides with outdated rules or errors were corrected **in the original deck design**. Only the wording changed; layout, fonts, colours and photos are kept.
- Originals: `assets/slides/original/dayN/K.webp` (never edited).
- Corrections: `content/slide_revisions/dayN.json`. Each entry is a set of text patches drawn over the original slide.
- Rebuild: `python3 tools/revise_slides.py [N:K ...]` (needs Node with Playwright, plus Pillow). It renders the patches over each original and writes `assets/slides/dayN/K.webp`.
- Revision log: each `content/dayN.json` has an `updates` list giving the reason and sources for each revision. The portal shows the list, with before and after images, at `#updates`.

Re-check the sources before each new cohort. Several items are in active litigation (H-1B $100,000 payment, annual asylum fee, Diversity Visa program), and EB-5 amounts adjust on January 1, 2027.
