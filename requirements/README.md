# Planning tool

[Open the tool](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/). Choose any of the 136 records or start with a task, then choose the mission and the countries involved. You can leave undecided fields open. The result is a review brief with questions and links to the responsible authorities.

You can also [download nine free worksheets](../worksheets/Spaceflight-preparation-kit.zip). Filter the worksheet CSV by record ID. Each task group has six shared planning steps.

## Can the crew tell when to repeat a scan?

In a [Butterfly iQ demonstration on the ISS](https://ntrs.nasa.gov/citations/20220000520), crew members used onboard instructions. The usual cloud workflow was unavailable. A team planning a new study still needs to decide who checks image quality before the session ends.

Try the same ultrasound study on three platforms. Keep the US sales market fixed and leave the study jurisdiction undecided.

| Scenario | First question |
| --- | --- |
| [International Space Station](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=ultrasound&platform=iss&activity=research&market=us) | Who coordinates the partner reviews and [ISS human research review](https://www.nasa.gov/irb-hrmrb/)? |
| [Tiangong · China Space Station](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=ultrasound&platform=tiangong&activity=research&market=us) | Which host institution and [station research program](https://www.cmse.gov.cn/xwzx/202607/t20260720_57699.html) would support the payload? |
| [Commercial flight outside the ISS](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=ultrasound&platform=commercial&activity=research&market=us) | Who supplies the vehicle requirements and safety review schedule? Confirm any NASA involvement separately. |

Each brief includes a clinical question, related cases, unresolved assumptions and links to check with the responsible teams. [Read a sample ISS brief](../examples/iss-ultrasound.md).

## What changes with the provider?

Compare [an ISS monitor in Kibo with Cargo Dragon transport](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=monitor&platform=iss&partner=jaxa&service=dragon&activity=research&market=jp&study=jp&manufacture=jp) and [the same task on the Russian segment](https://kaodb.github.io/medical-devices-in-spaceflight/requirements/?device=monitor&platform=iss&partner=roscosmos&activity=research&market=ru&study=ru&manufacture=ru). Open **Flight environment** for handovers, access and the documents to request. Public estimates and earlier missions cannot establish the limits for a booked flight.

[Compare facilities and national sources](../coverage.md). The 77 space profiles include legislation, registration instruments, proposed rules, policies and programme contacts. The tool labels each source. A host programme may suggest a country for background. Select a space jurisdiction explicitly to check a different launch, control or return location.

## Unlisted devices and report previews

Use **Describe a device** to search by function. Matching uses a local keyword list and task groups. Ties follow editorial order. If a name is unfamiliar, add function words or select a task. The site makes no AI calls. Descriptions stay in the browser unless you choose to share them. The scenario link omits free text. A saved scenario JSON includes it.

At the end of a brief you can preview a rule-based report or ask for an appointment. The preview uses the selected record or description, mission, partners and jurisdictions. Its review prompts are editorial questions. A personalized report is in development. You review and send any appointment request yourself by email or LinkedIn.

## Use the Agent Skill

Review [the instructions](../skills/space-medtech-review/SKILL.md) and [generator](../skills/space-medtech-review/scripts/brief.js) before installing with the [skills CLI](https://github.com/vercel-labs/skills).

```sh
npx skills add KAODB/medical-devices-in-spaceflight --skill space-medtech-review
```

Try this prompt in an agent with the skill installed.

> Use space-medtech-review to compare a handheld ultrasound study on the ISS and on Tiangong. The target market is the US. The study jurisdiction is undecided. Which questions change, who can answer them, and what would the crew need to demonstrate if connectivity fails?

Leave out confidential designs and patient information. The generator runs offline with Node.js 18 or later. An agent can separately check current sources online.

## Command line

From a repository checkout, generate Markdown or start with a record ID.

```sh
node skills/space-medtech-review/scripts/brief.js --device ultrasound --platform iss --activity research --market us
node skills/space-medtech-review/scripts/brief.js --record H-04
node skills/space-medtech-review/scripts/brief.js --help
```

## Coverage

- The [shared reference file](../skills/space-medtech-review/references/guide.json) contains task suggestions for the 136 records and a selection of examples. Opening a record leaves the new mission, market and study jurisdiction for the reader to specify.
- Select a station separately from the study jurisdiction, market and manufacturing location. The ISS partner field includes NASA, ESA, JAXA, CSA and Roscosmos. Tiangong has a separate program route. Station projects are planning references. Historical records for Mir, Salyut and Skylab are available through the device index. The index lists reported platforms, including inferred and mixed records.
- The 249 locations use [ISO 3166-1](https://www.iso.org/standard/72482.html) codes and English display names. Use lowercase two-letter codes in the CLI, for example `--market jp --study cn --manufacture de`. Market and study also accept `eu`. Use `--space jp` for a space activity jurisdiction or `--platform iss --partner jaxa --service dragon` for a partner and transport service. [See the national source table](../coverage.md) for market access, studies and manufacturing. Of 249 locations, 73 have a national market source, 69 have a national study source and 70 have a national manufacturing or operator source. Regional references and WHO profiles are counted separately. The picker and brief show coverage for each role. Verify local rules directly with the competent authority.
- The guide shows three questions across different topics and a **View all** control for the full list, four entries per page. The download contains the full list. The ordering of questions is editorial. Check the current law, adopted editions and operator documents for each mission. The guide cannot establish authorization, ethical approval or flight readiness.
