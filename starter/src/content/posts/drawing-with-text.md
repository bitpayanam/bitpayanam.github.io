---
title: 'Drawing with text: diagrams that build themselves'
description: 'Flowcharts and timing diagrams written as text and drawn when the site is built.'
date: 2026-02-02
tags: [meta, diagrams]
---

This is a demo post. Each picture below is written as text in a code block and turned into an SVG when the site is built, so readers download no diagram script. Switch the extras on in `site.config.ts` under `markdown`.

## A flowchart

```mermaid title="Reading a sensor once a second"
flowchart LR
  A[Timer tick] --> B{Sensor ready?}
  B -- yes --> C[Read value]
  B -- no --> D[Try again next tick]
  C --> E[Print over serial]
```

## A timing diagram

```wavedrom title="One byte on a serial line"
{ signal: [
  { name: "clock", wave: "p.........." },
  { name: "line",  wave: "1.0========1", data: ["D0","D1","D2","D3","D4","D5","D6","D7"] }
]}
```

Under each diagram, "Diagram source" shows the text it was drawn from.
