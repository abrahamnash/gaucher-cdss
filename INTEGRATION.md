# Inside the hospital record

How the record version could work with real electronic records. **None of this is connected yet.** The page reads example records in the right format and sends nothing anywhere.

## The visit

| Moment | What the doctor sees | What makes it possible |
| --- | --- | --- |
| **Before** | Nothing. The scan is measured and the gaps are found | A job that runs when a new hip MRI is filed |
| **Opening the chart** | One line, only if something needs attention | [CDS Hooks](https://cds-hooks.org): the record asks a tool "anything to say about this patient?" and shows its short card |
| **One tap** | The panel beside the chart, on the right patient, already filled in | [SMART on FHIR](https://hl7.org/fhir/smart-app-launch/): the standard way to open a tool from a record, with the user's own sign-in |
| **Deciding** | Options, reasons and the next checks on one line of time | The rules in `tool/clinical.js` |
| **Finishing** | A drafted note and unsigned orders | Writing drafts back. This is the part hospitals differ on most |

**FHIR** is the shared format records use to exchange data.

## What it reads

| Fact | Where it lives in FHIR | Read today? |
| --- | --- | --- |
| Age and sex | Patient | Yes |
| Hemoglobin, platelets, GlcSph, bone density | Observation, final results only, with known units | Yes |
| Past osteonecrosis | Condition, confirmed or ruled out | Yes |
| Spleen removed | Procedure | Yes |
| Gene result, spine fracture check | Observation | Yes |
| Tests ordered but not back | ServiceRequest | Yes |
| Treatment and dose | MedicationRequest | **Not yet.** It is set by hand |
| The MRI itself | The imaging archive, usually through DICOMweb, a web standard for scans | **Not yet.** Files are opened by hand |

Three rules hold in `tool/record.js`, and each is tested:

1. **Silence is never read as "no".** A missing fact is shown as missing.
2. **An unknown unit is never guessed.** The page says so instead.
3. **Nothing a person entered is ever replaced.**

## What it should never do

- Interrupt. A card waits to be opened and never blocks the screen.
- Sign, send or order anything by itself.
- Choose a treatment.
- Send patient data to a language model unless the hospital has agreed to it. That layer can be turned off without losing the rest.

## Order of work

1. **Practice server.** Read example patients from a public FHIR test server, through a real SMART launch. *Stop and fix if* any fact differs from what the server holds.
2. **Treatment and dose** from MedicationRequest. Infusions are recorded in many ways, so expect gaps.
3. **The one-line card** through CDS Hooks. *Drop it if* doctors in a trial run dismiss most of them.
4. **Scans** from an example imaging archive.
5. **Drafts back to the record.** Ask one hospital what it allows before building.

A hospital's own IT and safety teams decide what may be connected. In most places, software that guides treatment must first be cleared as a medical device.
