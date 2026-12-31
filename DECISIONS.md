# What should this tool aim at?

Written 31 December 2026 from published papers, mostly found through PubMed. An AI wrote it. No Gaucher doctor has checked it.

**Osteonecrosis** is bone that has died because it lost its blood supply. **Vertebral fracture** means a broken or squashed spine bone. **Enzyme treatment** means regular infusions that replace the enzyme missing in Gaucher disease.

## The short answer

1. **The consultant's idea holds up best before treatment starts.** In the UK group of 250 people, first episodes of osteonecrosis came at 24 per 1,000 person-years without treatment and 5 per 1,000 with it ([D'Amore 2021](https://doi.org/10.1186/s13023-021-02034-6)). Finding silent bone damage in someone who is only being watched could bring treatment forward.
2. **Vertebral fractures deserve a place beside it.** In a French group, 16 of 105 adults had one, and most felt no back pain from it ([Javier 2011](https://doi.org/10.1007/s00198-010-1342-y)). Damage that is common and silent is what imaging is good at finding.
3. **A vertebral fracture leads to a different decision.** In the UK group, Gaucher treatment was not linked to fewer fragility fractures. A 2019 expert review also found no evidence that it lowers fracture risk ([Hughes 2019](https://doi.org/10.1002/jbmr.3734)). So a fracture can support starting treatment, and raises the question of a bone-strengthening drug. It is weak grounds for raising the enzyme dose.
4. **In stable treated people, dead bone is a poor thing to track.** It rarely changes. Marrow fat, new injury and the GlcSph blood test tell you more.

So the target is **silent bone damage at the moments when treatment is started, lowered or added to**, not the amount of dead bone at every visit.

## The decisions consultants make

| Decision | What guidance or practice uses | What a scan could add | Is a scan likely to change it? |
| --- | --- | --- | --- |
| **Start treatment, or keep watching?** | Symptoms, blood counts, organ size, bone disease and GlcSph. Israel's 1998 rules listed spinal compression even without pain. A 2023 update asks for bone pain or bone changes on imaging, with high GlcSph ([Dinur 2023](https://doi.org/10.3390/ijms24043945)) | Silent osteonecrosis, silent vertebral fracture, low marrow fat | **Yes, the strongest case** |
| **Add a bone-strengthening drug?** | Bone density and fractures. One randomized trial of 34 adults showed alendronate raised spine bone density. It did not test fractures or heal dead bone ([Wenstrup 2004](https://doi.org/10.1182/blood-2003-11-3854)) | A silent vertebral fracture | **Yes** |
| **Space out or lower treatment in a stable adult?** | Meeting treatment goals. A French study found no significant difference in events over about six years ([Beydon 2026](https://doi.org/10.1111/joim.70079)) | Marrow fat before and after; past damage as a warning sign | **Possibly.** Not yet tested |
| **Raise the dose or switch drug?** | Missed goals. The European goals include less marrow disease and no new osteonecrosis or fractures. They give no dose advice ([Biegstraaten 2018](https://doi.org/10.1016/j.bcmd.2016.10.008)) | Falling marrow fat, a new injury | **Possibly.** GlcSph may already say so |
| **Operate on a damaged hip?** | Pain, collapse, and the size and place of the dead bone | Volume and position | **Yes,** but this is a hip surgeon's decision and not special to Gaucher |

All of these are in the Clinical Decision Atlas: geneti-051, 055, 072, 063 and 007.

## How often each thing happens

| Event | Rate | Silent? | Does Gaucher treatment help? |
| --- | --- | --- | --- |
| First osteonecrosis, untreated | 51 in 2,136 person-years (UK) | Counted only if it caused symptoms, so silent ones are missing | Yes: about 80% lower after starting (likely range 62% to 89%) |
| First osteonecrosis, treated | 13 in 2,493 person-years (UK) | As above | |
| Any osteonecrosis, treated | 16 in 1,382 person-years (Yale, [Basiri 2023](https://doi.org/10.7554/eLife.87537)) | 3 of 16 | |
| Vertebral fracture | 16 of 105 adults (France). In the UK, 30% of 79 fragility fractures were in the spine | Mostly | Not shown |

**A caution.** The UK comparison is not a trial. People were followed first without treatment and then with it, so age, better care and who survived could explain part of the fall.

## Which bones?

- **On treatment, new osteonecrosis is mostly in the thigh and hip:** 12 of 16 episodes at Yale. The other four were in the shoulder, ankle, hand and foot. None was listed in the spine.
- **The spine is affected too.** It gets osteonecrosis and collapse, and its marrow fat is the measure with the most Gaucher research behind it. A fat share below 23% there has been linked to bone complications (Hughes 2019).
- **The Cambridge team trained separate AIs for spine and thigh** ([Yu 2024](https://doi.org/10.1016/j.bone.2024.117142)). Our own test of whether one can help the other is below.

### Can an AI taught on thigh bones do the spine?

Not by itself, but the method carries over quickly. We tested this on 27 real spine scans that no AI here had learned from. None was from someone known to have Gaucher disease.

| What we tried | Typical overlap with the true spine outline |
| --- | ---: |
| The thigh-bone AI, unchanged | It marked none of the spine |
| Taught on 8 spine scans, starting from the thigh-bone AI | 0.82 |
| Taught on the same 8, starting from nothing | 0.79 |
| Taught on 103 spine scans, starting from the thigh-bone AI | 0.83 |
| Taught on the same 103, starting from nothing | 0.78 |

Overlap of 1 is perfect. Each AI learned for about three minutes, so these are not the best possible scores.

**What it means.** Each bone needs its own examples, but few of them. Starting from the thigh gave a small gain, seen both times. The upper arm would need its own examples too: the unchanged AI marked only 6% of it. This was only about finding the bone. We didn't test finding osteonecrosis in the spine.

## Where a scan has to beat something cheaper

- **For osteonecrosis:** GlcSph. At Yale, nobody below 21.7 ng/mL had an episode, though that rests on 16 episodes.
- **For fractures:** a plain X-ray. In UK patients, the thickness of the thigh bone's outer shell on X-ray predicted later fractures better than bone density did ([D'Amore 2023](https://doi.org/10.1148/radiol.212779)).
- **For finding vertebral fractures on MRI:** AI has already done this in general patients. One tool found 94% of fractures and correctly cleared 97% of unbroken bones ([Germann 2023](https://doi.org/10.1007/s00330-022-09354-6)). We should reuse that approach, not invent one.

## What this changes in the plan

1. **First question to test:** in adults who are being watched without treatment, how many have silent osteonecrosis or a silent vertebral fracture on scans they already have? *Stop if* it is under about 5%, a starting figure to agree with a Gaucher doctor.
2. **Add the spine.** Measure spine bone height for fractures and spine marrow fat, beside the hip and thigh.
3. **Keep the consultant's idea, but aim it earlier.** The strongest use is "treat now or keep watching", then "is it safe to lower treatment".
4. **Show the scan beside the rest.** The tool now does this, by rules anyone can read.

## What we could not settle

- **The main US guidance is behind a paywall.** We read only the summaries of [Kishnani 2022](https://doi.org/10.1016/j.ymgme.2021.12.009), a consensus of 65 statements, and [Andersson 2005](https://doi.org/10.1097/01.gim.0000153660.88672.3c), which advises on dose. A doctor with access should check this page against both.
- **How often a vertebral fracture has really led to a treatment change.** We found it on a list of reasons to start, but no count of how often it happens. The 50-chart review already in the plan would answer it.
- **Vertebral fracture or bone death?** In Gaucher, dead bone can collapse, so one can cause the other. A scan report should say which it looks like, or that it can't tell.
