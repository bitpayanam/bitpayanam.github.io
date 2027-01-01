---
title: 'Reading a serial line, one line at a time'
description: 'A tiny Python reader for a board that prints over UART.'
date: 2026-01-19
tags: [embedded, python]
series: first-steps
seriesOrder: 2
confidence: tested
inShort:
  - 'Open the serial port with a timeout, so the loop never waits forever.'
  - 'Decode with `errors="replace"`: noise then shows as odd characters instead of stopping the reader.'
check:
  - q: 'Why does the reader pass `errors="replace"` to `decode`?'
    a: 'A byte that is not valid UTF-8, from noise on the line or a wrong baud rate, becomes a replacement character instead of stopping the reader with an error.'
  - q: 'What does `timeout=1` change?'
    a: '`readline()` gives up after one second without a newline and returns what it has read, possibly nothing, so the loop goes round again instead of waiting forever.'
  - q: 'Both ends print garbage. What do you check first?'
    a: 'That both ends use the same baud rate and frame format; a mismatch turns every byte into noise.'
---

This is a demo post. It shows a diff block, an inline `code` span and a link to a garden note: both ends must agree on the [[baud-rate]].

## The reader

```python title="read_serial.py"
import serial  # pip install pyserial

with serial.Serial("/dev/ttyUSB0", 115200, timeout=1) as port:
    while True:
        line = port.readline().decode(errors="replace").strip()
        if line:
            print(line)
```

## A small fix

The first version printed blank lines. Checking the line before printing fixed it:

```diff lang="python"
-        print(line)
+        if line:
+            print(line)
```
