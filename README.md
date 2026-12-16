# Medical devices in spaceflight

A public index of 136 device and procedure records, with 18 detailed case notes and a planning tool for clinical, regulatory and flight teams.

[Search the index](https://kaodb.github.io/medical-devices-in-spaceflight/#database) · [Build a review brief](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/) · [Browse the 23 source entries](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/#library)

The homepage offers three starting points. Explore devices, check requirements or request an analysis. The guide asks about the device, mission and jurisdictions in three steps. You can leave open questions undecided. A sample stays separate from your inquiry until you choose to use it and build a brief.

Review your message before opening email or copying it for LinkedIn. You send it in your own app. The site has no submission inbox.

## Can the crew tell when to repeat a scan?

In a [Butterfly iQ demonstration on the ISS](https://ntrs.nasa.gov/citations/20220000520), crew members used onboard instructions. The usual cloud workflow was unavailable. A team planning a new study still needs to decide who checks image quality before the session ends.

Try the same ultrasound study on two platforms. Keep the US sales market fixed and leave the study jurisdiction undecided.

| Scenario | First question |
| --- | --- |
| [International Space Station](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=ultrasound&platform=iss&activity=research&market=us) | Who coordinates the partner reviews and [ISS human research review](https://www.nasa.gov/irb-hrmrb/)? |
| [Commercial flight outside the ISS](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=ultrasound&platform=commercial&activity=research&market=us) | Who supplies the vehicle requirements and safety review schedule? Confirm any NASA involvement separately. |

Each brief includes a clinical question, related cases, unresolved assumptions and links to check with the responsible teams. [Read a sample brief for a Taiwan manufacturer](examples/iss-ultrasound.md).

## Use the Agent Skill

Review [the instructions](skills/space-medtech-review/SKILL.md) and [generator](skills/space-medtech-review/scripts/brief.js) before installing with the [skills CLI](https://github.com/vercel-labs/skills).

```sh
npx skills add KAODB/medical-devices-in-spaceflight --skill space-medtech-review
```

Try this prompt in an agent with the skill installed.

> Use space-medtech-review to compare a Taiwan-built handheld ultrasound study on the ISS and on a commercial flight outside the ISS. The target market is the US. The study jurisdiction is undecided. Which questions change, who can answer them, and what would the crew need to demonstrate if connectivity fails?

Leave out confidential designs and patient information. The generator runs offline with Node.js 18 or later. An agent can separately check current sources online.

## Run locally without an agent

From a repository checkout, generate Markdown or start with a record ID.

```sh
node skills/space-medtech-review/scripts/brief.js --device ultrasound --platform iss --activity research --market us --taiwan 1
node skills/space-medtech-review/scripts/brief.js --record H-04
node skills/space-medtech-review/scripts/brief.js --help
```

For the web interface, run `python3 -m http.server 8000 --bind 127.0.0.1` in the repository root and open [the local guide](http://127.0.0.1:8000/requirements/). Run the checks with `node --test tests/review.test.js`. With Playwright and Chrome available, run `node tests/visitor-flows.cjs` against that local server to check the visitor paths.

## Coverage and corrections

- [Index CSV](medical-devices-in-spaceflight-index-v0.1.csv) and [report PDF](medical-devices-in-spaceflight-report-v0.1.pdf) are version 0.1. Records can refer to the same model, ground work, plans or a procedure. The count does not measure unique devices flown.
- The [shared reference file](skills/space-medtech-review/references/guide.json) contains task suggestions for the 136 records and a selection of examples. Opening a record leaves the new mission, market and study jurisdiction for the reader to specify.
- The library covers selected US, Taiwan and EU sources, standards and public NASA and ISS documents. The ordering of questions is editorial. Check the current law, adopted editions and operator documents for each mission. The guide cannot establish authorization, ethical approval or flight readiness.
- [Report a correction](https://github.com/KAODB/medical-devices-in-spaceflight/issues) with the record or source title, primary link, document revision and a page or section. Keep proprietary and personal information out of public issues.

ISS photograph by [NASA, STS-133](https://images.nasa.gov/details/s133e011159).
