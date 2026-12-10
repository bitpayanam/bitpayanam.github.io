---
title: 'Reading a serial line, one line at a time'
description: 'A tiny Python reader for a board that prints over UART.'
date: 2026-01-19
tags: [embedded, python]
series: first-steps
seriesOrder: 2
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
