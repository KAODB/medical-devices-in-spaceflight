# Medical devices in spaceflight

A public index of 136 device and procedure records, with 18 detailed case notes and a planning tool for clinical, regulatory and flight teams.

[Search the index](https://kaodb.github.io/medical-devices-in-spaceflight/#database) · [Build a review brief](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/) · [Browse the source library](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/#library)

The homepage offers three starting points. Explore devices, check requirements or request an analysis. The guide asks about the device, mission and jurisdictions in three steps. You can leave open questions undecided. A sample stays separate from your inquiry until you choose to use it and build a brief.

[Compare the three options](https://kaodb.github.io/medical-devices-in-spaceflight/#pricing).

- **Free** — Explore the index, download the public report and build a source-linked review brief.
- **Spaceflight Preparation Kit · US$5 once · coming soon** — Preview one of six tasks for a fixed ISS ultrasound study involving Germany. The planned kit includes a two-page PDF and editable CSV. Checkout is unavailable.
- **Professional consultation · quoted separately** — Ask for a physician’s assessment of a specific device, clinical workflow and evidence gaps, including provider comparisons. Requesting a quote is free.

Review your draft before opening email or copying it for LinkedIn. You send it in your own app. The site has no submission inbox.

## Can the crew tell when to repeat a scan?

In a [Butterfly iQ demonstration on the ISS](https://ntrs.nasa.gov/citations/20220000520), crew members used onboard instructions. The usual cloud workflow was unavailable. A team planning a new study still needs to decide who checks image quality before the session ends.

Try the same ultrasound study on three platforms. Keep the US sales market fixed and leave the study jurisdiction undecided.

| Scenario | First question |
| --- | --- |
| [International Space Station](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=ultrasound&platform=iss&activity=research&market=us) | Who coordinates the partner reviews and [ISS human research review](https://www.nasa.gov/irb-hrmrb/)? |
| [Tiangong · China Space Station](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=ultrasound&platform=tiangong&activity=research&market=us) | Which host institution and [station research program](https://www.cmse.gov.cn/xwzx/202607/t20260720_57699.html) would support the payload? |
| [Commercial flight outside the ISS](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=ultrasound&platform=commercial&activity=research&market=us) | Who supplies the vehicle requirements and safety review schedule? Confirm any NASA involvement separately. |

Each brief includes a clinical question, related cases, unresolved assumptions and links to check with the responsible teams. [Read a sample ISS brief](examples/iss-ultrasound.md).

## What changes with the provider?

Compare [an ISS monitor in Kibo with Cargo Dragon transport](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=monitor&platform=iss&partner=jaxa&service=dragon&activity=research&market=jp&study=jp&manufacture=jp) and [the same task on the Russian segment](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=monitor&platform=iss&partner=roscosmos&activity=research&market=ru&study=ru&manufacture=ru). Open **Flight environment** for handovers, access and the documents to request. Public estimates and earlier missions cannot establish the limits for a booked flight.

[Compare facilities and national sources](coverage.md). The 77 space profiles include legislation, registration instruments, proposed rules, policies and programme contacts. The tool labels each source. A host programme may suggest a country for background. Select a space jurisdiction explicitly to check a different launch, control or return location.

## Use the Agent Skill

Review [the instructions](skills/space-medtech-review/SKILL.md) and [generator](skills/space-medtech-review/scripts/brief.js) before installing with the [skills CLI](https://github.com/vercel-labs/skills).

```sh
npx skills add KAODB/medical-devices-in-spaceflight --skill space-medtech-review
```

Try this prompt in an agent with the skill installed.

> Use space-medtech-review to compare a handheld ultrasound study on the ISS and on Tiangong. The target market is the US. The study jurisdiction is undecided. Which questions change, who can answer them, and what would the crew need to demonstrate if connectivity fails?

Leave out confidential designs and patient information. The generator runs offline with Node.js 18 or later. An agent can separately check current sources online.

## Run locally without an agent

From a repository checkout, generate Markdown or start with a record ID.

```sh
node skills/space-medtech-review/scripts/brief.js --device ultrasound --platform iss --activity research --market us
node skills/space-medtech-review/scripts/brief.js --record H-04
node skills/space-medtech-review/scripts/brief.js --help
```

For the web interface, run `python3 -m http.server 8000 --bind 127.0.0.1` in the repository root and open [the local guide](http://127.0.0.1:8000/requirements/). Run the checks with `node --test tests/review.test.js`. With Playwright and Chrome available, run `node tests/visitor-flows.cjs` against that local server to check the visitor paths.

## Coverage and corrections

- [Index CSV](medical-devices-in-spaceflight-index-v0.1.csv) and [report PDF](medical-devices-in-spaceflight-report-v0.1.pdf) are version 0.1. Records can refer to the same model, ground work, plans or a procedure. The count does not measure unique devices flown.
- The [shared reference file](skills/space-medtech-review/references/guide.json) contains task suggestions for the 136 records and a selection of examples. Opening a record leaves the new mission, market and study jurisdiction for the reader to specify.
- Select a station separately from the study jurisdiction, market and manufacturing location. The ISS partner field includes NASA, ESA, JAXA, CSA and Roscosmos. Tiangong has a separate program route. Station projects are planning references. Historical records for Mir, Salyut and Skylab are available through the device index. The index lists reported platforms, including inferred and mixed records.
- The 249 locations use [ISO 3166-1](https://www.iso.org/standard/72482.html) codes and English display names. Use lowercase two-letter codes in the CLI, for example `--market jp --study cn --manufacture de`. Market and study also accept `eu`. Use `--space jp` for a space activity jurisdiction or `--platform iss --partner jaxa --service dragon` for a partner and transport service. [See the national source table](coverage.md) for market access, studies and manufacturing. Of 249 locations, 73 have a national market source, 69 have a national study source and 70 have a national manufacturing or operator source. Regional references and WHO profiles are counted separately. The picker and brief show coverage for each role. Verify local rules directly with the competent authority.
- The guide shows three questions across different topics and a **View all** control for the full list, four entries per page. The download contains the full list. The ordering of questions is editorial. Check the current law, adopted editions and operator documents for each mission. The guide cannot establish authorization, ethical approval or flight readiness.
- [Report a correction](https://github.com/KAODB/medical-devices-in-spaceflight/issues) with the record or source title, primary link, document revision and a page or section. Keep proprietary and personal information out of public issues.

ISS photograph by [NASA, STS-133](https://images.nasa.gov/details/s133e011159).
