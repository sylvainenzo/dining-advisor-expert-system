# Restaurant Recommendation Expert System — Full Project Plan

DSA 2020 AI Capstone Project

---

## PHASE 0: Administrative Setup

**Goal:** Lock in thec project before anyone else takes it.

- [ ] Confirm group members (4, or 5 if you're the extra group)
- [ ] Check the shared Google Sheet to confirm "Restaurant Recommendation Expert System" isn't already taken by another group
- [ ] Write a 2–4 sentence project description covering: the problem, the proposed solution, and the AI technique(s) used
- [ ] Enter project title + description + full names of all group members into the Google Sheet
- [ ] Confirm with instructor/TA once entered (per brief: "once approved, it is reserved for that group")

**Required output:** Entry in the Google Sheet.

---

## PHASE 1: Problem Definition & Scoping

**Goal:** Nail down exactly what the system does before writing any code.

Steps:
1. Define the real-world problem in one paragraph (who has this problem, why existing options — Google/TripAdvisor — fall short for this use case)
2. Decide the scope of the "world" you're modeling:
   - Which city/region? (e.g. Nairobi, or a fictional set of restaurants if data collection is hard)
   - How many restaurants in your knowledge base? (aim for 15–30 — enough to show meaningful filtering/ranking, not so many it's unmanageable)
3. Decide which user preferences the system will ask about, e.g.:
   - Cuisine type
   - Budget (low/medium/high)
   - Location/area
   - Dietary restrictions (vegetarian, halal, vegan, allergies)
   - Occasion (date, business, family, casual)
   - Group size
4. Write down the AI technique justification explicitly (this goes straight into your report):
   - Rule-Based Expert System (core recommendation logic)
   - Inference Engine — Forward Chaining (facts → conclusions)
   - Optional: Backward Chaining for "why was this recommended?" explanations

**Required output:** Problem statement + scope document (1 page). This becomes Section 1 of your final report.

---

## PHASE 2: Knowledge Acquisition & Representation

**Goal:** Build the actual knowledge the system reasons over.

Steps:
1. **Collect restaurant data** — either:
   - Real data (search a handful of real Nairobi restaurants and note cuisine, price range, location, dietary options, ratings), or
   - Invented realistic data (fine for a capstone, just note this as an assumption in the report)
2. **Structure the data** as a list of dictionaries or a CSV/JSON file, one record per restaurant:
   - name, cuisine, price_range, location, vegetarian_friendly, halal, good_for[], group_seating, rating
3. **Design your production rules** (IF-THEN format). Split them into two categories:
   - **Elimination rules** (hard constraints) — e.g. dietary mismatch, no group seating for large groups
   - **Scoring rules** (soft preferences) — e.g. cuisine match, occasion match, high rating boosts score
4. Write out every rule in plain English in a table before coding — this table goes directly into your report and makes coding much faster
5. Decide the conflict resolution strategy (what happens if multiple rules fire — e.g. simple additive scoring, then sort descending)

**Required output:**
- `restaurants.json` or `.csv` (knowledge base)
- Rules table (Rule ID, Condition, Action) — Section 2 of report

---

## PHASE 3: System Architecture & Design

**Goal:** Document how the pieces fit together before building.

Steps:
1. Draw the architecture diagram (UI → Fact Base → Inference Engine → Knowledge Base → Output)
2. Decide module breakdown:
   ```
   knowledge_base.py    → loads restaurant facts
   rules.py             → defines rule objects/functions
   inference_engine.py  → forward-chaining loop
   app.py               → Flask/Streamlit UI + routes
   tests/               → test scenarios
   ```
3. Decide the inference algorithm structure (match–resolve–act cycle, forward chaining loop pseudocode)
4. Decide the explanation mechanism — how will the system show *why* a restaurant was recommended? (e.g. log which rules fired and store as a trace list per restaurant)

**Required output:** Architecture diagram + module design doc — Section 3 of report.

---

## PHASE 4: Implementation

**Goal:** Build the working system in Python.

Steps, in build order:
1. **Knowledge base loader** — read restaurant data into memory as Python objects/dicts
2. **Fact base** — a simple structure to hold user's session answers (dict is fine)
3. **Rule engine** — write rules as small functions or objects with a `condition(facts, restaurant)` and `action(...)`; loop through all rules against all restaurants
4. **Elimination pass** — filter out restaurants failing hard-constraint rules
5. **Scoring pass** — apply soft-preference rules, accumulate scores
6. **Ranking** — sort remaining restaurants by score, return top N
7. **Explanation trace** — for each recommended restaurant, store which rules contributed to its score
8. **GUI/Web interface** — build the form (Flask or Streamlit) to collect: cuisine, budget, location, dietary needs, occasion, group size
9. **Wire it together** — form submit → build fact base → run inference engine → display ranked results + explanations

**Required output:** Working source code, version-controlled (GitHub recommended so all 4 members can contribute and you have commit history to show individual contributions).

---

## PHASE 5: Testing

**Goal:** Prove the system behaves correctly on realistic scenarios.

Steps:
1. Design at least 4–5 test scenarios covering different user profiles, e.g.:
   - Budget student, vegetarian, casual, Nairobi CBD
   - Business dinner, no dietary restriction, high budget
   - Large group (10+), halal requirement
   - Edge case: no restaurant satisfies all hard constraints → does the system relax gracefully or say "no match"?
2. Run each scenario, record expected vs. actual output
3. Document any bugs found and fixes made
4. If time allows, get a group member unfamiliar with the code to test it (usability check for the GUI)

**Required output:** Test scenario table (Input → Expected → Actual → Pass/Fail) — Section 6 of report.

---

## PHASE 6: Report Writing

**Goal:** Assemble everything into the final deliverable document.

Structure (maps directly onto the brief's requirements):
1. Problem definition (Phase 1)
2. AI technique(s) used & justification (Phase 1)
3. System architecture & design (Phase 3)
4. Knowledge base & rules (Phase 2)
5. Implementation details (Phase 4) — include key code snippets, not full listings
6. Testing results (Phase 5)
7. Limitations & future work
8. Group member contributions

**Required output:** Final report document (Word doc recommended given course convention).

---

## PHASE 7: Presentation & Demo Prep

**Goal:** Prepare for the live demonstration.

Steps:
1. Build slide deck: problem → architecture → knowledge base sample → live demo → results → lessons learned
2. Rehearse the live demo using 2–3 of your test scenarios so it runs smoothly
3. Assign speaking roles — every group member should be able to explain the inference engine, since that's the core technical content likely to be questioned
4. Prepare for likely questions:
   - "Why forward chaining and not backward chaining?"
   - "How do you resolve conflicting rules?"
   - "Why not just use ML for this?"
   - "What happens when no restaurant matches?"

**Required output:** Slides + rehearsed demo.

---

## Master Deliverables Checklist (per the brief)

- [ ] Google Sheet entry (title, description, members)
- [ ] Final report
- [ ] Source code (with README explaining how to run it)
- [ ] Presentation slides
- [ ] Live system demonstration

---

## Suggested Timeline (adjust to your actual deadline)

| Week | Focus |
|------|-------|
| 1 | Phase 0 (registration) + Phase 1 (scoping) |
| 2 | Phase 2 (knowledge base + rules table) + Phase 3 (architecture) |
| 3–4 | Phase 4 (implementation) |
| 5 | Phase 5 (testing) |
| 6 | Phase 6 (report) + Phase 7 (slides/demo prep) |
