---
title: 'Blink an LED, the long way'
description: 'Skipping the helper library and toggling a pin by writing to registers.'
date: 2026-01-12
tags: [embedded, c]
series: first-steps
seriesTitle: 'First Steps in Embedded'
seriesOrder: 1
---

This is a demo post that shows code blocks, tables and a series.

## The idea

A helper library hides three steps: turn on the clock for the port, set the pin as an output, then flip its bit.

## The code

```c title="main.c" {6-7}
#include <stdint.h>

#define LED_BIT (1u << 5)

static void led_toggle(volatile uint32_t *out_reg) {
    /* Flip one bit, leave the rest alone. */
    *out_reg ^= LED_BIT;
}
```

## What each step does

| Step | Why |
| --- | --- |
| Enable the port clock | A port without a clock ignores writes |
| Set the pin direction | Pins start as inputs after reset |
| Toggle the output bit | XOR flips one bit and keeps the others |

## Next

In the next stop, the board talks back over a serial line.
