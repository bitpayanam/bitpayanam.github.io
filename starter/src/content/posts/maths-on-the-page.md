---
title: 'Maths on the page'
description: 'Inline and display formulas, typeset when the site is built.'
date: 2026-02-09
tags: [meta, maths]
---

This is a demo post. Formulas are written in TeX between dollar signs and typeset with KaTeX when the site is built. The page loads KaTeX's stylesheet; other pages do not.

## Inline

A serial line at $b$ baud sends one bit every $t_{bit} = 1/b$ seconds, so a 10-bit character at 115200 baud takes about $87\,\mu\text{s}$.

## Display

$$
t_{frame} = \frac{n_{start} + n_{data} + n_{parity} + n_{stop}}{b}
$$

$$
V_{out} = V_{in} \cdot \frac{R_2}{R_1 + R_2}
$$
