# US Immigration Law Training (Legal Support Help)

A static, five-day training portal. Each day has four parts:

1. **Lesson**: the full slide deck (`assets/slides/dayN/`), with a section index and the text of each slide.
2. **Key points**: the day's objective and learning outcomes, a summary of each section, and a glossary.
3. **Practice Lab**: a fictional client case file with exhibits and 7-8 workflow tasks. Multiple-choice and select-all tasks are graded automatically. Written tasks are self-assessed against a model answer and a rubric.
4. **Knowledge Check**: 12 scenario questions. Passing score is 80%. Each explanation links back to the slide it relies on.

The **Final assessment** draws 25 random questions from all five days.

Learner progress (slides viewed, lab score, quiz score) is saved in the browser's localStorage.

## Run
Open `index.html` in a browser. To serve it instead, run `python3 -m http.server` and visit http://localhost:8000. No build step is needed to view.

## Edit content
Each day's content is stored in `content/dayN.json`. That covers slide text, sections, glossary, lab and quiz. After editing, rebuild the bundle the page loads:

    python3 scripts/build_course.py

The script validates slide counts and answer indexes, then writes `data/course.js`.

## Legal review and slide revisions (as of December 2, 2026)
Slides with outdated rules or errors were corrected **in the original deck design**. Only the wording changed; layout, fonts, colours and photos are kept.
- Originals: `assets/slides/original/dayN/K.webp` (never edited).
- Corrections: `content/slide_revisions/dayN.json`. Each entry is a set of text patches drawn over the original slide.
- Rebuild: `python3 tools/revise_slides.py [N:K ...]` (needs Node with Playwright, plus Pillow). It renders the patches over each original and writes `assets/slides/dayN/K.webp`.
- Revision log: each `content/dayN.json` has an `updates` list giving the reason and sources for each revision. The portal shows the list, with before and after images, at `#updates`.

Re-check the sources before each new cohort. Several items are in active litigation (H-1B $100,000 payment, annual asylum fee, Diversity Visa program), and EB-5 amounts adjust on January 1, 2027.
