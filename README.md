# SpaceMed database

A free, searchable database of 136 records on medical devices and procedures in spaceflight. Each record states what the sources report, what they leave out and where to read them. Data on medications, human studies and animal studies comes next.

**[Search SpaceMed database](https://kaodb.github.io/medical-devices-in-spaceflight/#database)** · [Plan a review](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/) · [Download the CSV](medical-devices-in-spaceflight-index-v0.1.csv) · [Read the report](medical-devices-in-spaceflight-report-v0.1.pdf)

[![Record A-03, the Butterfly iQ ultrasound on the International Space Station, with findings and numbered source links](assets/readme-record.webp)](https://kaodb.github.io/medical-devices-in-spaceflight/#record-A-03)

## Where to start

| You want to | Go to |
| --- | --- |
| Look up a device or a task | [SpaceMed database](https://kaodb.github.io/medical-devices-in-spaceflight/#database). Everyday words work, such as "eye scan" or "blood test". |
| Learn from earlier flights | [18 case notes](https://kaodb.github.io/medical-devices-in-spaceflight/#cases), including ground and design work |
| Prepare a device for a mission | [Planning tool](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/). Choose a task, a flight and the countries involved to get review questions and official sources. |
| Run a planning session | [Nine worksheets (ZIP)](worksheets/Spaceflight-preparation-kit.zip) |
| Compare stations and national rules | [Facilities and country table](coverage.md) |

## How to read a record

The letter in a record ID is its section. The number is only a label and does not rank importance or evidence. This project assigns the IDs. They are not NASA part numbers.

| ID | Section | Records |
| --- | --- | ---: |
| A | Imaging and ultrasound | 11 |
| B | Vital signs and wearables | 17 |
| C | Laboratory tests | 12 |
| D | Treatment, emergency care and medications | 13 |
| E | Respiratory, metabolic and countermeasures | 8 |
| F | Neurology, senses, eye and ear | 20 |
| G | Russian, Chinese and Japanese programs | 27 |
| H | Commercial and private missions | 28 |

Sections A to F group records by function. Sections G and H group them by program, so a device can appear twice. H-02 repeats A-03 (Butterfly), E-06 repeats B-16 (MetabolicSpace) and G-03 repeats C-02 (Reflotron IV). Every record has its own link, for example [D-02](https://kaodb.github.io/medical-devices-in-spaceflight/#record-D-02).

**136 records does not mean 136 devices flown.** The records cover 118 equipment groups, 3 cross-listings, 8 procedures or measurements and 7 mixed lists. Some describe ground tests or planned work. The [inventory](inventory.csv) shows how each one was counted.

## How far to trust it

The review covers 408 claims about changes to equipment, procedures and study designs. Each claim has a verdict.

| Verdict | Claims | Meaning |
| --- | ---: | --- |
| Supported | 224 | The evidence matches the wording. |
| Supported in part | 170 | The wording was narrowed to what the source confirms. |
| Overstated | 10 | The claim goes beyond the evidence. |
| Source unreadable | 4 | The cited material could not be read. |

The first round compared 188 claims with the original sources. The second round covered 220. Of these, 187 were checked against saved excerpts, abstracts or notes and 30 against the source website. Three had too little evidence. Open the linked source before you rely on a detail.

A missing test result means the sources reviewed do not mention one. It does not show that the test was never done. Nothing here is medical advice, regulatory clearance or proof of flight readiness.

## Files

| File | Contents |
| --- | --- |
| [Index CSV](medical-devices-in-spaceflight-index-v0.1.csv) | One row per record: platform, years, device origin, status and claim verdicts |
| [records.js](records.js) | Findings, open questions and numbered sources for all 136 records |
| [inventory.csv](inventory.csv) | How each record was counted |
| [Report PDF](medical-devices-in-spaceflight-report-v0.1.pdf) | Method, the 18 cases and limitations |
| [requirements/](requirements/README.md) | Planning tool, command line and Agent Skill |

Load the index in Python:

```python
import pandas as pd
df = pd.read_csv("https://kaodb.github.io/medical-devices-in-spaceflight/medical-devices-in-spaceflight-index-v0.1.csv")
```

## Corrections and missing devices

[Open an issue](https://github.com/KAODB/medical-devices-in-spaceflight/issues/new/choose) to report an error or suggest a device. Include a public source. [CONTRIBUTING.md](CONTRIBUTING.md) explains what helps and how to run the site locally.

## Use and credit

Everything here is free to use, adapt and share, including commercially, under [CC BY 4.0](LICENSE). Credit the source wherever you use it:

> Medical Devices in Spaceflight by Jui-Chang Kao, CC BY 4.0, https://kaodb.github.io/medical-devices-in-spaceflight/

Say so if you changed something. For papers and reports, use **Cite this repository** on GitHub or [CITATION.cff](CITATION.cff). Each record also has a **Copy citation** button.

The license does not cover the NASA photograph, the Manrope font (SIL Open Font License) or the third-party documents that the records link to.

Compiled by [Ivan Kao, MD](https://kaodb.github.io/) (Jui-Chang Kao), Kaohsiung, Taiwan. ISS photograph by [NASA, STS-133](https://images.nasa.gov/details/s133e011159).
