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

## Known deck issues (flagged during content extraction)
- Day 1, slides 23-24: the heading says "Family-Based" but the slides show employment preferences.
- Day 1 slides 37-38 and Day 4 slide 45: the heading says "Types of Permanent Visas" but the slides list temporary work visas.
- Day 2, slide 15: says "Form I-140" where I-485 is meant.
- Day 3, slide 26: says "I-130" where I-140 seems meant.
- Day 3, slides 47-49: asylum content appears under a "PERM" header.
- Day 3, slide 73: mostly blank.
- Day 3, slide 8: the EB-5 amounts may be outdated.
- Day 4, slide 60: the screenshot shows unrelated software (Ultimaker Cura).
- Fees and form editions should be checked against the current USCIS fee schedule.
