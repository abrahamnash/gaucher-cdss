# Handoff: Gaucher bone

Last updated 31 December 2026. **Active.** Start here to pick it up in a new chat.

## Where it stands

- **It works from start to finish on four example patients,** in three pages built from the same parts. [`README.md`](README.md) shows them.
- **Three private pages in Claude,** where the language layer also works:
  - Project page: https://claude.ai/artifact/VHKyVhhR3kUsFKU2sL7qMd. It also holds one openly licensed real hip scan, which is not in this repo.
  - Record version: https://claude.ai/artifact/AvVw1VSBrcrZsw8QhH2YbL
  - Imaging workbench: https://claude.ai/artifact/87RkGuCxxWS6SqKr6uBTpy. It holds the same real scan.
- **No Gaucher scan has ever been through it,** and it is connected to no hospital.
- **No doctor has checked the rules** in `tool/clinical.js` or [`DECISIONS.md`](DECISIONS.md).
- **The language layer was tested only with a stand-in.** Nobody has checked real answers from Claude.

## Next steps, in order

| # | Step | Who | Done when | Stop or rethink if |
| --- | --- | --- | --- | --- |
| 1 | **Check the rules.** Read the start reasons, goals, checks after a change, and suggested tests. Each has its paper beside it | Abraham, as a doctor | Every rule is marked right, wrong or unsure | |
| 2 | **Read the real scan and the example records as if in clinic.** Note every place you hesitate | Abraham | A list of hesitations | |
| 3 | **Connect to a practice server** of made-up patients. See [`INTEGRATION.md`](INTEGRATION.md) | New chat | A patient opens from the server, correctly filled in | Any fact differs from the server |
| 4 | **Narrow the error on real scans** with a larger network and more open scans | New chat | Error under about 3 mL | It stays above that |
| 5 | **Add the spine:** bone height for fractures, and marrow fat. Reuse a proven approach | New chat | It finds fractures about as well as published tools | |
| 6 | **Check Claude's answers.** Collect 30 explanations and mark every invented or missing fact | New chat, then Abraham | No invented numbers in 30 | More than 1 in 30 invents a finding |
| 7 | **Test it with wrong outlines.** Do people notice? Do this as a study, not as a feature | Later | A count of who corrected it | |

## Don't make this repository public

Abraham wants it private for now (1 January 2027). If that changes, **copy it into a brand-new repository and open that one.** GitHub can still show removed versions of this one to anyone who has their ID, and its activity log lists the IDs. Delete this section from the copy.

## What we decided

- **Three pages, three jobs.** The project page may be dramatic. The record version must be calm: no opening, no story, nothing extra to open. The workbench is for looking and playing: imaging first, everything on one page.
- **Clear and kind words.** The title must say Gaucher. Serious is right; harsh isn't, and neither is cheerful. Say "osteonecrosis", explained once as bone that has lost its blood supply. Don't say bone "dies".
- **Professional.** No games or puzzles. It should look ready for a clinic, and say plainly that it isn't cleared for one.
- **Aim at silent bone damage** when treatment is started, lowered or added to. Finding it early matters most in people not yet treated. The reasons are in [`DECISIONS.md`](DECISIONS.md).
- **The scan never stands alone.** It is shown beside blood tests and symptoms.
- **Every finding leads to a choice,** with two or three steps after it. The tool never picks one.
- **No typing up front.** Pictures before text, details on demand.
- **Imperfect is fine, hidden is not.** Every error margin is on the page.

## Parked: real patients

Abraham chose to put everything in place first, because working with real patients brings many safeguards. If a Gaucher doctor ever wants to work together:

1. **Show the pages to the doctor.** Example patients only, so no approval is needed. Which decision would it change? *Stop and rethink if* they can't name one.
2. **Agree who leads.** The hospital, not this project, should own the study and the data.
3. **Get the approvals:** ethics review, a data sharing agreement, and a check by the hospital's privacy team.
4. **Send the tool to the data, not the data to us.** Turn off the language layer for real patients.
5. **Start with 20 old scans,** with names removed and outlines by a radiologist. *Stop if* the tool misses more than a third of the osteonecrosis.
6. **Then test usefulness:** do doctors decide better with it than without?

## How the parts fit

| File in `tool/` | Job |
| --- | --- |
| `phantom.js`, `patients.js` | Simulated scans, and the four example patients |
| `engine.js`, `net.json` | The AI and the measuring |
| `clinical.js` | Every rule, option, next check and source |
| `record.js` | Reads a FHIR record |
| `app.js`, `page.html`, `research.html`, `how.html`, `papers.json` | The screens and the evidence |
| `hero.js` | The glowing bone. Project page only |
| `chart.js` | The example chart, the line of time and the docked panel. Record version only |
| `today.js` → `today.json` | Measures the example patients ahead of time |
| `build.js` → `index.html`, `record.html`, `workbench.html` | Joins the parts. Never edit these three by hand |

## Rules to keep

- New code only. Nothing from elsewhere without a licence that clearly allows it, or written permission.
- No scans of real people in this repo, and no patient data anywhere. Research use only.
- Name and link guidelines. Don't copy their text.
- The decision analysis is the work of AI, not a doctor.
- **Planning notes stay out of this repo.** Abraham keeps them privately.

## Things that would trip you up

- After changing a patient or the measuring, run `node tool/today.js`, then `node tool/build.js`.
- **The rules match on wording.** `clinical.js` and `chart.js` look for the start of a finding's sentence. Rename a finding and run `node tool/test_clinical.js`, which catches a broken link.
- The project page holds screenshots of the record version, from `assets/`. Retake them if the record version changes.
- **Check every page at about 740 pixels wide too.** That is the side panel in Claude, and it is where Abraham looks at them. An earlier version hid the chart and the imaging there.
- The docked panel is the phone layout, switched on inside a wide window. Check both after a layout change.
- The AI expects marrow brighter than muscle, as on T1 scans. It fails on fat-suppressed scans.
- Pixels of 2.4 mm and slices of 5 to 6 mm are what it learned on. Other sizes are converted.
- Measuring errors in `tool/results.json` differ for simulated and real scans. Keep them apart.
- `train/train.py` is a tidied copy of the code that taught the AI. It has not been rerun from start to finish.

## Added on 31 December 2026

- `tool/tech.html`: the "What is inside" section, shown on all three pages. Change it there, then run `node tool/build.js`.
- `partners/`: 19 places that could try the tool. A list of leads. Nobody has been contacted.
- `assets/film.webp`: simulated scans only.
