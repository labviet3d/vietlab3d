# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

**ChemQuest 3D** (tentative name): a Vietnamese web-based 3D chemistry lab for grade 8–12 students, entered in
SV_STARTUP IX. As of 2026-11-29 this is **design only**: no code, no package manifest, no git repo, so there are
no build, lint or test commands yet. Add them here once the project is scaffolded.

The spec is `docs/đề tài .md` (note the space before `.md`; quote the path). It is in Vietnamese. Its diagrams are
Mermaid source in fences with no language tag. `docs/` also holds a `Zone.Identifier` stub for a design doc that
is not there; ignore it.

| Spec section | Content |
|---|---|
| §1 | Problem, users, the five solution pillars |
| §2.1–2.2 | Design principles, system architecture |
| §2.3–2.6 | Flows: user/RPG loop, microscope zoom, hybrid chatbot, report grading |
| §2.7 | Conceptual ERD |
| §3 | MVP checklist (P0/P1), advanced features, KPIs |

`docs/thí nghiệm nguy hiểm 10,11,12.docx` is a bank of 53 hazardous-reaction profiles (grades 10/11/12: 14/23/16)
meant as data for the simulator. Read it with `unzip -p <file> word/document.xml | sed 's/<\/w:p>/\n/g; s/<[^>]*>//g'`.
Each profile has a hazard level (`SAFE_DEMO` < `SUPERVISED` < `VIRTUAL_ONLY` < `HIGH_RISK`). Its limits:
- It says **not to provide quantities, mixing ratios or preparation procedures** for toxic or explosive substances, and
  the site must **not let users freely mix chemicals** or tune conditions to make hazardous ones. This also limits the
  spec's Sandbox (§3.2 C) and Safe-Fail (§3.2 B) features.
- Grade 11–12 chapter/lesson names are unverified against the textbook, and the hazard levels are the author's own
  proposal; both need a teacher's review.
- Only balanced atoms were checked automatically, not charges.

The `Learning-AI-engineer/CLAUDE.md` one level up describes the LaTeX handbook; it does not apply to this project.

## Architecture (planned)

A React/Next.js client (Three.js via React Three Fiber) holds the 3D lab, the microscope and the **chemistry
engine**. The engine feeds the lab visuals, the microscope structure data and the auto-filled lab report. The
backend handles progress, experiment data, chatbot routing and grading. Experiments and substance structures are
data (reaction rules, unit-cell JSON, FAQ keys, rubrics), linked as in the ERD.

**Stack is not decided.** The spec lists alternatives: Node.js or FastAPI, PostgreSQL or Supabase, Redis or a JSON
index, Gemini or OpenAI API. Ask before locking one in. Its hosted LLM API also differs from the workspace's
local-Ollama convention; for this project, do not assume either.

## Design constraints from the spec

- **AI never produces chemistry.** Reaction results (moles, limiting reagent, pH, rate, color, gas) and structure
  data (Z, electron shells, lattice coordinates) come from a deterministic rule/math engine and verified data.
- **Microscope = three separate scenes** (macro → lattice/bonding → electron shells and nucleus), switched by a
  hierarchical zoom controller with camera interpolation and cross-fade. Never one shared coordinate system: the
  range spans 13 orders of magnitude and breaks WebGL float precision. The third scene has two zoom stages
  (shells, then nucleus).
- Lattices use `InstancedMesh`, generated procedurally from unit-cell JSON. No heavy per-element model files;
  other assets are low-poly Draco-compressed `.glb`. Target is weak school computers and school networks.
- The atom/nucleus view needs a **dynamic scale bar** and an on-screen note that it is not drawn to linear scale
  (exact wording below the §2.4 diagram).
- **Chatbot is two-tier.** Tier 1: prepared FAQ keys chosen by context (experiment, or substance plus zoom
  layer), via chips or keyword match (80% threshold), no LLM call. Off-topic questions are rejected without an LLM
  call. Only in-scope misses reach tier 2, with minimal context, an output token limit and rate limiting. Log
  those misses for curation, and measure the tier-1 hit rate (KPI: measured ≥70%).
- **Grading is rubric-driven:** experiment and microscope logs, student answers and a fixed JSON-schema rubric go
  in; structured JSON comes out (10-point scale, per-criterion score, errors, level Nhận biết / Thông hiểu / Vận
  dụng). The report template has five fixed parts (§3.1 D).
- All UI text is **Vietnamese**, with IUPAC nomenclature as used in the GDPT 2018 curriculum.

## Feedback to address (2026-12-01, reviewer notes)

| Note | Where it lands |
|---|---|
| Fine metal (shavings, small pellets) has larger surface area, reacts faster | `form` in `ReactionInput`, `FORM_FACTOR` in `src/data/metals.ts` (qualitative); engine round 6 |
| Add hazard notes; train students online before real lab work | `src/data/safety.ts`; UI "Luyện kỹ năng" gate and warning panel, round 6 |
| Virtual helps when reactions are hard, costly or slow | `whyVirtual` list in `safety.ts`; time-speed control, round 6 |
| Add the micro level (cannot be seen) | `src/micro/` scene, separate from the bench scene; view switch in `src/main.tsx`; round 6 |
| Meet GDPT 2018 competencies and qualities | `src/data/curriculum.ts` (`reviewed:false` until a teacher checks it) |
| Organize by grade block | `src/data/catalog.ts`: 54 entries (53 imported from the docx by `scripts/import-catalog.py` + 1 team entry), grades 8–12; grade 9 empty; grades 8–9 await material from the user |
| Prioritize hard, costly or slow experiments | Next after Zn + HCl: Cu + HNO₃ (grade 11, VIRTUAL_ONLY). Other catalog rows are info cards only. See `PLAN.md` |

## Planned: physical form of each metal in the 3D lab (documented only, not built yet)

Each metal should look like what a school lab actually uses, not one generic block. Until built, the scene uses
one shape for all (round 5 brief: granules). Colors and data live in `src/data/metals.ts`.

| Metal | Form to render | Notes |
|---|---|---|
| Zn | small angular granules ("kẽm hạt"), 1–40 pieces by mass | drop from the tube mouth, sink, dissolve one by one |
| Mg | thin ribbon, coiled or folded | silvery white; dissolves fastest, so a strong stream of bubbles |
| Fe | nails or fine filings | dark grey; slow; solution turns pale green (Fe²⁺) |
| Cu | small reddish-brown pieces or wire | no reaction with dilute HCl: no bubbles, no shrinking |

Whatever the form, keep it cheap (instancing, no per-frame allocation) and driven by the engine's
`progressAt(...).znRemainingFrac`.

## Scope and dates

Build the §3.1 MVP first, P0 before P1: three experiments (Zn + HCl; HCl + NaOH with indicator; CuSO₄ + NaOH) and
three structure samples (NaCl ionic, Zn metallic, H₂O or HCl covalent). §3.2 features wait until after the
semifinal. Demo Day at Hue University is **2027-01-23**, semifinal submission 2027-02, final 2027-04.

The competition requires a transparent declaration of AI tool use (§3.1 E). Its evidence must keep measured MVP
numbers separate from projections (§3.3).
