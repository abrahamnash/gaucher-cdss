# Osteonecrosis and Gaucher MRI: could any of it train our tool?

Checked 31 December 2026. No scans were downloaded, no accounts made and no terms accepted.

**Answer: leave it out for now.** No open set would surely improve the tool. Two sets held by hospitals probably would, if their owners agree.

**What the tool needs:** T1 scans in the front view (coronal), dead bone outlined by an expert, enough patients, and terms that allow AI training.

## Sets you can reach online

| Set | What it holds | Patients | T1, front view? | Dead bone outlined? | Access and licence | AI training allowed? | Doubts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [JLU-ONFH](https://github.com/sole12343/JLU-ONFH-Dataset), Jilin University, China | Hip MRI slices as PNG pictures. The page says each folder is a patient or a healthy person | 327, says a [2026 paper](https://doi.org/10.3390/app16104708). The [original paper](https://doi.org/10.1016/j.arth.2022.10.003) gives 11,061 images | T1, says the 2026 paper. View not stated | None described. The 2026 paper's authors drew their own and don't say they shared them | Public page. **No licence found** | **Not clearly.** With no licence, the owners keep all rights | The 2026 paper says there are no healthy people, but the page says there are. PNG files may lose the true size, which we need for volume in mL. We couldn't list the files or read the one posted issue |
| [MFHI on Zenodo](https://doi.org/10.5281/zenodo.18108180) | One 79 MB file, `1_01_P.zip`, with CT, MRI and X-ray | Probably 1, judging by the file name | Not stated here. See the next row | None mentioned | Open, CC BY 4.0 | Yes, with credit | One patient can't teach or test anything. The page doesn't mention ethics approval |
| [MFHI on IEEE DataPort](https://doi.org/10.21227/71rx-wh92) | CT, T1 MRI and X-ray, 10.77 GB | 10 uploaded, of 209 described | Yes, both | No. Only the disease stage, I to IV | Subscription and login. CC BY 4.0 | Yes, with credit | The page describes 20 chosen slices per patient, cropped to the hip ball. Our tool also needs the thigh bone |
| [Gaucher-Uganda](https://doi.org/10.5281/zenodo.21490030) | 9 pictures: photos, cell slides and one X-ray | 1 child | No MRI | No | Open, CC BY 4.0 | Yes, with credit | No use for this task |

## Sets you would have to ask for

| Set | What it holds | T1, front view? | Dead bone outlined? | What the owners say | Doubts |
| --- | --- | --- | --- | --- | --- |
| [Cambridge Gaucher study](https://doi.org/10.1016/j.bone.2024.117142), UK | 364 outlined scans: 188 of the thigh bone and 176 of the spine. 917 scans in all | T1. View not confirmed | **Yes, plus healthy marrow** | We read that the paper invites requests, but couldn't confirm it | **The only one with Gaucher patients.** Needs a signed agreement. Several scans may come from one person |
| [Zhongshan and Guangzhou](https://doi.org/10.1186/s12911-024-02722-w), China | 222 hips from two hospitals | **Yes, both** | **Yes,** by one senior surgeon | Available on reasonable request | Hip ball only. Terms and AI use unknown. Data may not be allowed to leave China |
| [Third Affiliated Hospital, Guangzhou](https://doi.org/10.1186/s12891-026-10544-2), China | 530 patients, 851 hips | Yes, both | None found | On request | Labels are early or late stage |
| [Four Chinese hospitals](https://doi.org/10.3389/fsurg.2025.1555749) | 209 patients, 381 hips | T1 and T2, several views | None found | Offered "without undue reservation" | Labels are early disease or none |
| [Elazig](https://doi.org/10.3390/bioengineering13050529), Turkey | Hip MRI, sorted by stage | T1 was among the scans taken, with front and cross-section views | No, the paper says so | On request | We don't know which scan type the labelled pictures are |
| [Xi'an](https://doi.org/10.3389/fimmu.2025.1532248), China | 140 scans, dead bone or arthritis | **No.** Fat-suppressed T2, which our tool can't read | Yes | Offered by the authors | Wrong scan type |
| [Osaka](https://doi.org/10.1016/j.arth.2025.05.126), Japan | 63 hips | Different scan type (gradient echo) | Yes | Not checked | Small, and only hips that hadn't collapsed |
| [Bern](https://doi.org/10.3390/jpm13010153), Switzerland | 26 patients, 30 hips | No. Another scan type (PD) in the front view | Yes | **Sharing ruled out** | Not available |

One more lead: a [2025 paper](https://doi.org/10.2196/66727) says its 30 patients came from China's open image archive, OBIA. It gives no record number, and the archive's page showed us no list, so we couldn't confirm that the scans are there.

**Sickle cell, steroid-related and leukemia bone scans:** we found no open MRI set.

## Verdict

| Would it improve the tool? | Which |
| --- | --- |
| **Surely** | **None** |
| **Probably, if the owners agree** | **Cambridge**, the best match. Then **Zhongshan and Guangzhou**, for the hip only |
| **Possibly, after more work** | **JLU-ONFH**, if its owners grant a licence and confirm the view and pixel size. Third Affiliated Hospital, Four Chinese hospitals and Elazig, if they share. An expert would have to outline the dead bone in all four |
| **No** | MFHI as it stands, Gaucher-Uganda, Xi'an, Bern |
| **Can't say yet** | Osaka, OBIA |

**Two reasons for caution**

- **Place.** The hip sets show dead bone in the ball of the hip. Gaucher also causes it along the thigh bone. A tool taught only on hips could get better there and still miss the rest.
- **Cause.** Outside the Cambridge set, these patients probably have other causes, such as steroids or alcohol. We don't know whether their dead bone looks the same as in Gaucher.

## If you pick this up later

1. **Ask Jilin for a licence.** It is one short email, and the answer decides whether that set is usable at all.
2. **Use the first real scans as a test, not for teaching.** Today's 0.79 score comes from dead bone we painted in. Twenty real, outlined scans would show whether that score is true.
3. **Don't ask an expert to draw from scratch.** [nnInteractive](https://github.com/MIC-DKFZ/nnInteractive) turns a few clicks into an outline to correct. Its trained model is for non-commercial use only.

## What we couldn't check

- We searched Kaggle, Hugging Face, Mendeley Data, Figshare, OSF, TCIA, Science Data Bank and Grand Challenge through a web search engine, not inside each site. A poorly labelled set could be missed.
- We searched Zenodo directly.
- We read the papers' sharing statements and summaries, not every paper in full.
