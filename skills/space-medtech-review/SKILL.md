---
name: space-medtech-review
description: Prepare a source-linked planning brief for a medical device proposed for spaceflight. Use for payload, crew workflow, clinical research and market review questions involving the ISS, Tiangong, station projects or other space missions. Avoid using this for patient care or signing off compliance.
---

# Spaceflight medical device review

Use the language of the request. Keep mission requirements, device market access and human research oversight separate.

1. Identify the device, operator, task, platform and proposed activity. Identify the target market independently of study jurisdiction. Identify the manufacturing location and participating agencies separately. For the ISS, ask which partner sponsors the project. For Tiangong, verify the current host and access route. Never infer a sales or study jurisdiction from a station. Leave unspecified facts unresolved. Do not solicit patient data, confidential designs or credentials.
2. Use Node.js 18+ from this skill folder. Run `node scripts/brief.js --help` for supported choices. Example for an ultrasound study on the ISS with a Japanese partner and a US sales market:

   ```sh
   node scripts/brief.js --device ultrasound --platform iss --activity research --market us --partner jaxa
   ```

   An index ID like `--record H-04` suggests a task, never a market, study or approval. For markets, study jurisdictions and manufacturing locations use lowercase two-letter country codes. Use separate scenarios for multiple jurisdictions. Use `--space` with an independent two-letter code for the space activity jurisdiction. Check launch, control and return separately. Use `--service` on the ISS to specify `dragon`, `ice`, `spacebd` or `axiom`. Treat automatically suggested countries as programme context only. Distinguish national sources, regional EU or EAEU sources and missing coverage. WHO country profiles are dated background. Use the countrySources mapping in the guide. A listed reference does not establish complete coverage. Treat station projects as planning examples only. If Node is unavailable read [the local guide](references/guide.json) directly. It contains task prompts, example records, source scope and questions. It is a dated starting point.
3. Verify relevant current authority pages and program documents if available. Distinguish legislation and registry instruments from proposals, policy and institutional contacts. Name editions and distinguish public copies from contract-controlled requirements. Explain the implications for the selected device during transport, operation and recovery, including any conflict between crew use and an uncrewed or external facility. If verification is unavailable, label the output preliminary and give the snapshot date. Never invent a clause, deadline, exemption or test threshold. Device type or precedent alone cannot establish compliance. A non-ISS flight does not automatically use ISS reviews. A US market does not determine where study rules apply. Flag missing operator rules, IVD-specific questions and local law rather than extrapolating.
4. Deliver a concise decision brief with known assumptions and open questions. Report the total number of review items and highlight three distinct topics. Explain the clinical workflow question. For each relevant source, link the primary authority, explain the trigger, identify whom to ask and suggest evidence to bring. Keep examples and their limitations distinct from binding requirements. End with one next action. Include the scenario link if useful. Avoid flight clearance, legal determinations or medical advice. Never submit a request or contact third parties on the user's behalf without authorization.

The script runs locally, reads bundled data and prints Markdown. It makes no network requests.
