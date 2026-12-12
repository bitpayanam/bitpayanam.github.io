---
title: 'Skills'
---

## Agent skills

Reusable AI-agent skills, kept in one place and installable into the major AI coding tools: [bitpayanam/SKILLS](https://github.com/bitpayanam/SKILLS).

- **[spec-study-pack](https://github.com/bitpayanam/SKILLS/blob/main/skills/spec-study-pack/SKILL.md)**: Turns a technical specification (AUTOSAR SWS or any standard/spec PDF), or a whole stack of them, into per-module study packs: numbered notes (00–07 and more as needed), a coverage ledger of every requirement, a slide deck covering every feature, and a study-hours estimate. Completeness and correctness come first; the outline is a floor, not a ceiling.

### Install

```bash
git clone https://github.com/bitpayanam/SKILLS.git && cd SKILLS
./scripts/install.sh user                      # for all your projects
./scripts/install.sh project /path/to/repo     # for one repository
TOOLS="claude copilot" ./scripts/install.sh user   # only some tools
```

Windows: `.\scripts\install.ps1 -Scope user` or `.\scripts\install.ps1 -Scope project -Target C:\src\repo`.

Where each tool looks for skills, and how to use them: [SKILLS README](https://github.com/bitpayanam/SKILLS#readme).
