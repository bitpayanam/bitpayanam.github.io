---
title: 'spec-study-pack: An Agent Skill That Turns a Spec into a Study Pack'
description: 'An agent skill that turns an AUTOSAR SWS or any spec into notes, a ledger of every requirement, slides, reference tables and a study-hours estimate.'
date: 2026-12-12
updated: 2026-12-25
tags: [autosar, ai-agents, learning]
skills: [spec-study-pack]
author: true
confidence: tested
check:
  - q: 'What does the coverage ledger hold?'
    a: 'Every requirement ID and item in the spec (APIs, types, error codes, configuration containers and parameters, sequence diagrams), each mapped to a note section with a status: covered, not applicable (and why) or not readable (and in which release).'
  - q: 'How does the skill handle a whole stack of specifications?'
    a: 'One complete package per module, built bottom-up: drivers before interfaces, interfaces before protocols, protocols before services.'
  - q: 'What does the skill do with a claim it cannot check against the spec text?'
    a: 'It does not state it as fact. It marks it as unverified, names the release to check it in, and lists it in the README.'
---

An AUTOSAR Software Specification (SWS) runs to hundreds of pages of requirements, APIs, sequence diagrams and configuration tables. Reading one cover to cover rarely sticks. What works better is a study pack: short notes in reading order, every requirement accounted for, slides to revise from and an honest estimate of the time it takes.

**spec-study-pack** is an agent skill that builds that pack from any specification. It writes down one recipe for every module, so each new specification gets the same treatment. It lives in [bitpayanam/SKILLS](https://github.com/bitpayanam/SKILLS) and works with Claude Code, GitHub Copilot, OpenAI Codex, Gemini CLI, Cursor and Windsurf.

## What you get

For every module:

1. **Numbered notes** in `analysis/<topic>/`: a README plus notes `00` to `07`, and more when the spec needs them.
2. **A coverage ledger** (`coverage.md`): every requirement ID and item in the spec, mapped to the note that covers it.
3. **A slide deck** that covers every feature, also as an editable PowerPoint file with presenter notes on every slide.
4. **A study-hours estimate**, broken down per note.
5. **Reference tables**, generated from the spec: `A1` every API, `A2` every type, `A3` every configuration container and parameter.
6. **A configuration knowledge base** (`kb/<topic>/`), when the spec has a configuration chapter.
7. **A beginner-to-expert layer**: reading tracks, an *In plain words* box in each note, start-here slides and presenter notes in three layers.

For a stack of specifications, such as a whole communication stack, the skill builds one complete package per module, bottom-up: drivers before interfaces, interfaces before protocols, protocols before services. Each package can then lean on the ones below it.

## The notes

| Note | What it covers |
|---|---|
| `00` learning path | A mind map of the topic, mastery levels, the study method, how the spec is organised, and the time budget |
| `01` architecture | Where the module sits, its vocabulary, API families, data paths as ASCII sequences, limitations and states |
| `02`–`04` core behaviour | One main mechanism per note, with requirement tables, decision tables, a worked timeline and practice notes |
| `05` control and configuration | Lifecycle, control APIs, optional features, error codes, multicore and the configuration tree |
| `06` troubleshooting | A symptom mind map, a five-question triage order and a symptom → cause → fix → requirement table |
| `07` self-test | About 40–50 questions with folded answers, ending with scenario drills |
| `08`+ | Extra notes when the spec has more mechanisms than fit above |

The outline is a floor, not a ceiling. A module with more to teach gets more notes, longer tables and more slides; the skill never trims content to fit a page count or a time budget.

## Rules that keep it honest

A study pack is only useful if you can trust it. The skill puts completeness and correctness first:

- **The ledger comes before the notes.** Every requirement ID, API, type, error code, configuration parameter and sequence diagram is listed and given a home. Before delivery, each ID is searched for in the notes; anything missing needs a written reason.
- **Every normative statement cites its requirement ID.** Advice from practice rather than the spec is labelled as a **Practice note**.
- **Exact wording for normative behaviour.** Conditions, exceptions, notes under requirements, numbers, ranges, defaults and service IDs stay as the spec has them; "shall" never becomes "usually".
- **Full tables for the reference chapters.** In an AUTOSAR SWS, that means one block per API from chapter 8, a step-by-step walk through each sequence diagram in chapter 9, and one row per configuration container and parameter from chapter 10.
- **Verify, never guess.** Nothing comes from memory. A claim that cannot be checked against the text is marked as unverified, with the release to check it in, and listed in the README.
- **A second pass.** After drafting, the spec is re-read chapter by chapter against the notes.

## How it runs

```mermaid
flowchart TD
  A[Get the spec text] --> B[Build the coverage ledger]
  B --> C[Write notes 00–07 and more]
  C --> D[Build the slide deck]
  D --> E{Completeness gate}
  E -- gaps --> C
  E -- all covered --> F[Estimate study hours]
  F --> G[Deliver: branch, commit, PR]
```

The skill first asks only for what is missing: the document and its exact release, where the output goes, what you already know, and whether there is an existing pack to mirror. It extracts the text, reads the table of contents, glossary, limitations and change history first, and records which chapters came from which release.

The completeness gate is strict. If any ledger item is uncovered, an API, error code or parameter is missing from a table, or a sequence diagram has no walkthrough, the skill keeps working instead of delivering.

## The study-hours estimate

The estimate starts from these ranges per note, adjusted for what you already know:

| Note | Hours |
|---|---|
| Orientation | 1.5–2 |
| Each core mechanism note | 2–4 |
| Control and configuration | 2–3 each |
| Spec sequence diagrams | 1.5–2 |
| Playbook and self-test | 2 |

A long or dense module gets more, and every extra note gets its own row. The skill also gives separate hands-on hours for configuring the module, and a spaced-review plan for day 1, 3, 7 and 30.

## Install and use

In Claude Code, one line installs it as a plugin:

```text title="Claude Code"
/plugin install bitpayanam-skills --marketplace bitpayanam/skills
```

For the other tools, clone the repository and run its installer:

```bash
git clone https://github.com/bitpayanam/SKILLS.git && cd SKILLS
./scripts/install.sh user                      # for all your projects
./scripts/install.sh project /path/to/repo     # for one repository
```

On Windows, use `.\scripts\install.ps1 -Scope user`. In claude.ai, download [spec-study-pack.zip](/skills/spec-study-pack.zip) and upload it under Settings → Skills. The [SKILLS README](https://github.com/bitpayanam/SKILLS#readme) lists where every tool looks for skills.

Then ask for a pack, either with the slash command or in plain words:

```text title="Request"
/spec-study-pack Make a study pack (notes, slides, study hours) for the R25-11 CanIf SWS
```

The skill needs the specification's text, so have the PDF or its address at hand.

The skill's own page, [spec-study-pack](/skills/spec-study-pack/), has every way to install it, and the [Agent skills](/skills/) page lists the others.

## Before you share a pack

A specification belongs to its publisher, and a pack repeats part of it: requirement text, tables and names. So a pack is private study material until you have checked the document's terms.

AUTOSAR documents carry a disclaimer at the front that sets the limits. In the [R23-11 Foundation release overview](https://www.autosar.org/fileadmin/standards/R23-11/FO/AUTOSAR_FO_TR_ReleaseOverview.pdf), for example:

- Unmodified copies are allowed, for information only. A study pack is not an unmodified copy.
- Any other use needs written permission from the publisher.
- Commercial use needs a licence.

From version 19, the skill reads these terms first, keeps the PDF and its text out of public repositories, asks before anything is shared, and adds a notice to each pack that says where it comes from.

*AUTOSAR is a registered trademark of its owner. This post and the skill are independent work, not affiliated with or endorsed by AUTOSAR. This is not legal advice: the document's own terms decide.*
