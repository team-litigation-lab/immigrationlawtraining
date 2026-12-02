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

## Legal review and updates (as of December 2, 2026)
The slide images are kept as delivered. Each `content/dayN.json` has an `updates` list. Each entry names the slides it affects and its type (Outdated, Slide error, Clarification), gives the corrected rule, and links official sources. The portal uses these entries in three places:
- a notice under each affected slide, plus an update count in the section index;
- an "Updates to this deck" panel on each day's Key points tab;
- a course-wide page at `#updates`, linked from the overview.

Summaries, lab answers and quiz questions follow the current rule, not the outdated slide. Major items:
- Asylum fees under H.R. 1.
- Form I-693 must be filed with the I-485.
- The 09/18/26 edition of Form I-485 and the public charge rescission.
- Electronic-only fee payment.
- The 2025 civics test.
- 2026 poverty guidelines.
- EB-5 amounts, with an adjustment due January 1, 2027.
- H-1B weighted selection and the $100,000 payment litigation.
- Refugee ceilings, the Diversity Visa freeze and DACA.
- PERM processing times.
- Slide errors: wrong headings, wrong form numbers, and EB-2 spillover.

Re-check the linked sources before each new cohort. Several items are in active litigation, and EB-5 amounts change on January 1, 2027.
