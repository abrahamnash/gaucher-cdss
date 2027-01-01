![Gaucher bone disease can be silent](assets/hero.webp)

# Gaucher bone

**Gaucher disease can damage bone without pain. This tool measures the change on a hip MRI, says how sure it is, and shows what could come next. The doctor decides.**

> Research only, never for patient care. A working prototype on example patients. It has never been tested on anyone with Gaucher disease, and no Gaucher specialist has checked its rules.

<img src="assets/film.webp" alt="Moving through two simulated hip scans a year apart. Marrow is outlined in blue and osteonecrosis in orange" width="100%">

## Try it

| [**Workbench**](https://claude.ai/artifact/87RkGuCxxWS6SqKr6uBTpy) | [**Beside a chart**](https://claude.ai/artifact/AvVw1VSBrcrZsw8QhH2YbL) | [**The project**](https://claude.ai/artifact/VHKyVhhR3kUsFKU2sL7qMd) |
| --- | --- | --- |
| Move through scans, turn the bone in 3D, correct the AI | How a doctor would meet it in clinic | The story, the evidence, the open questions |

These links may not open for you yet. The same three pages are in [`tool/`](tool/): download one and open it. Nothing to install, and scans you open stay on your computer.

## One decision, start to finish

**Start treatment now in an adult with type 1 disease and few symptoms, or keep watching?**

| 1. Decision | 2. Method | 3. Data | 4. Tool |
| --- | --- | --- | --- |
| Start treatment, watch on a schedule, or repeat the MRI and then decide | A small AI measures. Rules anyone can read lay out the case for and against | 660 simulated patients and 118 real scans of other people. **No Gaucher scans yet** | A working prototype, two steps ahead: what each choice leads to |

![Three options with reasons for and against](assets/plan.webp)

## What is inside

| | In plain words | Technique |
| --- | --- | --- |
| **It measures** | A small AI outlines marrow and osteonecrosis, bone that has lost its blood supply. The rest is counting | U-Net neural network, 85,771 learned numbers, runs in the browser ([`engine.js`](tool/engine.js)) |
| **It explains** | Tap a patch, and it changes the picture and asks the AI again. Every rule can be read, or set aside | Perturbation, readable rules, "what if" search ([`clinical.js`](tool/clinical.js)) |
| **It puts it into words** | Fixed sentences. A language model rewrites them only when asked | Claude, by Anthropic. It never measures or decides ([`app.js`](tool/app.js)) |
| **It fits beside the chart** | Pictures first, detail one tap away | Web page, WebGL 3D, reads FHIR hospital records ([`INTEGRATION.md`](INTEGRATION.md)) |

<details><summary><b>How well it works</b></summary>

| Test | Result |
| --- | --- |
| Counting, on shapes of known volume | Average error 0.5% at most. At a single position, thin rods can be 16% off when slices are 6 mm thick |
| 40 new simulated patients, scanned twice | Typical overlap 0.99 for marrow and 0.93 for osteonecrosis, where 1 is perfect |
| 33 real scans the AI had not learned from | 0.92 for thigh bone marrow. 0.79 for osteonecrosis that we painted in |
| False alarms on the same 33 real scans | 6 had more than 2 mL marked with nothing painted in, and one had 24 mL |

**The lesson:** the first version learned from simulated scans only and failed on real ones. Adding 118 openly licensed real scans fixed most of that. On real scans its error is still about ±8 mL, too wide to follow small areas.

</details>

## Find your way

| | |
| --- | --- |
| [`HANDOFF.md`](HANDOFF.md) | **Start here to pick up the work** |
| [`DECISIONS.md`](DECISIONS.md) | Which Gaucher decisions a scan could change, and which it can't |
| [`partners/`](partners/README.md) | Hospitals and clinics that could try it |
| [`tool/`](tool/) · [`train/`](train/) | The pages and their tests · How the AI was taught |
| [`tool/papers.json`](tool/papers.json) | 37 papers, and what each is used for |
| [`reviews/`](reviews/) | The search for more scans |

<details><summary><b>Check it yourself, and the rules for code</b></summary>

```
node tool/test_shapes.js      # known shapes, known volumes
node tool/test_clinical.js    # every rule, on both sides of its line
node tool/test_record.js      # fills only what the record states
node tool/today.js            # measures the example patients again
node tool/build.js            # rebuilds all three pages
```

**Rules for code**

1. New code written from scratch only. Code, scans or outlines from elsewhere need a licence that clearly allows it, or written permission.
2. **No scans of real people in this repository,** even openly licensed ones. The AI learned from the [TotalSegmentator MRI dataset](https://doi.org/10.5281/zenodo.22688334) (Wasserthal and Akinci D'Antonoli, version 3, CC BY 4.0). `train/fetch_real.py` downloads it to a folder outside this one. The scans in the pictures above are simulated.

No licence is granted yet, so please ask before reusing the code.

</details>

The general principles live in [ai-cdss-toolkit](https://github.com/abrahamnash/ai-cdss-toolkit), and the full map of decisions in the [Clinical Decision Atlas](https://github.com/abrahamnash/clinical-decision-atlas).
