# Repository Guidelines

## Project Structure

ChemQuest 3D is a planned Vietnamese web-based chemistry lab for grades 8–12. This checkout contains design documents. Application source, automated tests, and runtime assets are pending scaffolding.

- `docs/đề tài .md` is the main specification. See §2 for architecture and data flows and §3.1 for the MVP. Work through P0 before P1.
- `docs/thí nghiệm nguy hiểm 10,11,12.docx` contains proposed experiment profiles. Have a teacher review curriculum references and hazard classifications before using them in the simulator.
- `CLAUDE.md` summarizes design decisions and project scope. Treat the `Zone.Identifier` entry in `docs/` as download metadata.

## Development and Testing

The project is at the design stage, so build, run, lint, and test commands are pending. Use `rg -n '^#{1,4} ' 'docs/đề tài .md'` to locate specification sections. For documentation changes, check links, section references, and any edited Mermaid diagrams. When scaffolding the application, document the local run and test commands, formatting rules, and test naming conventions adopted by the project.

Prioritize automated checks for deterministic simulation outputs, microscope layer transitions, and rubric scoring. Report measured MVP results separately from projections.

## Implementation Conventions

Keep student-facing text in Vietnamese and follow the IUPAC nomenclature used in the GDPT 2018 curriculum. Use the deterministic chemistry engine and verified data for simulation results and structure data. Keep the microscope’s macro, lattice, and atomic views in separate scenes. Preserve the simulator’s limits on hazardous content, including free mixing and procedural details for toxic or explosive substances. Check the specification before adopting a proposed stack option.

## Commits and Pull Requests

Git history is unavailable in this checkout. Use short, descriptive commit subjects and keep each change focused. In a pull request, summarize the change, cite the relevant specification section or issue, and report what you verified. Include screenshots or a short recording for visible changes to the lab or microscope.

## Multi-agent Roles (leader: Claude session `3d-laboratory-d0`)

Work is split by directory so sessions never edit the same file. Write only inside your zone; ask the leader to change anything else (`src/contract.ts`, `src/main.tsx`, `package.json`, configs, `PLAN.md`). No `git`, no new dependencies without leader approval.

| Session | Zone | Task file |
|---|---|---|
| `coder-1` | `src/engine/**`, `reports/coder-1.md` | `briefs/round2-coder-1.md` |
| `coder-2` | `src/scene/**`, `src/ui/**`, `reports/coder-2.md` | `briefs/round2-coder-2.md` |

Finish by writing your report file (files changed, commands run with real results, what you could not verify). The user relays it to the leader.

Round 3: `coder-1` follows `briefs/round3-coder-1.md`. `coder-2` has no task this round.

Round 4: `coder-1` follows `briefs/round4-coder-1.md`; `coder-2` follows `briefs/round4-coder-2.md`. Leader added `src/data/metals.ts` and widened `src/contract.ts` (additive). The reference repo (single `index.html`, no licence) is for ideas only: do not copy its code.

Round 5: `coder-2` follows `briefs/round5-coder-2.md` after round 4 (lighter theme, granular metal dropped into the tube).

Round 6 (after 4 and 5): `coder-1` -> `briefs/round6-coder-1.md` (zones `src/engine/**` and `src/micro/**`); `coder-2` -> `briefs/round6-coder-2.md`. Leader added `src/data/{safety,curriculum}.ts`, `form?` in the contract, `src/micro` stub, and a lab/micro view switch in `src/main.tsx`. Order: 4, then 5 (coder-2 only), then 6.

Round 7 (after 6): `coder-1` -> `briefs/round7-coder-1.md`; `coder-2` -> `briefs/round7-coder-2.md` (Cu + HNO3, VIRTUAL_ONLY: no free mixing, no acid concentration shown). Leader widened `src/contract.ts` (additive) and added `src/data/experiments.ts`. Leader flips the two catalog rows to 'available' after verifying round 7.

Round 6b (before 7): `coder-2` -> `briefs/round6b-coder-2.md` (grains drop only when metal mass/metal/form change; other sliders keep grains at the bottom).
