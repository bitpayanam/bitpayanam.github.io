---
title: 'A long read: keeping a lab notebook'
description: 'A long-form demo post with many sections, pictures, wide tables and long code, to see how a long article reads on every screen.'
date: 2026-03-04
tags: [notes, habits, long-read]
author: 'Demo Writer'
cover:
  src: ./images/notebook-cover.jpg
  alt: An open notebook on a desk, handwritten notes on the left page and a rising line chart sketched on the right, with a pencil and a mug
  caption: A cover picture is optional. This post turns it on in its front matter.
confidence: settled
---

This is a demo post. It is long on purpose: many sections and sub-sections, a cover picture and two more pictures, an author line, a wide table, nested lists and long code blocks. On a wide screen the contents list follows you down the page; on a phone it sits at the top, folded.

![A notebook page with a date, three lines of notes and a small sketch](./images/notebook-page.svg)

## Why keep a notebook

A notebook is a record of what you tried, in the order you tried it. Memory keeps the result and drops the path; the notebook keeps both. When something breaks a month later, the path is what you need.

### What goes in

Write down what you meant to do, what you did, what happened and what you think it means. Four short lines are enough for most entries.

### What stays out

Leave out what the tools already record for you: full logs, whole files, every command. Point to them instead.

## Setting one up

### Paper or files

Paper is quick and never needs charging. Files can be searched, linked and backed up. Many people use both: paper at the bench, files at the end of the day.

### A page per day

Start each day on a new page with the date at the top. A day with nothing to write gets one line saying so; a gap tells you more than an empty page.

#### Dates

Write dates as year, month and day (`2026-03-04`), so they sort in order wherever they end up.

#### Page numbers

Number the pages, so a note can point to another one: "see p. 42".

## What a good entry looks like

> 2026-03-04. Wanted the sensor to read every second. Changed the timer to 1000 ms. Readings now come every 1.02 s: the timer counts from the end of the last reading, not its start. Next: start the timer before reading.

An entry like this one says what was expected, what was done, what was seen and what comes next.

### Measurements

Record the number, the unit and how it was measured. "3.3" means little; "3.3 V at the pin, meter on the 20 V range" can be checked again.

### Pictures

A photo or a sketch often says more than a paragraph. Wide pictures shrink to fit the column:

![A bar chart of hours spent per week on a side project over twelve weeks, rising from two to twelve](./images/weekly-hours.png)

## Keeping it useful

### Review it weekly

Once a week, read the week's pages and write three lines: what worked, what did not, what to try next.

### Lists inside lists

1. Each week:
   1. read the pages;
   2. write the summary:
      - what worked,
      - what did not,
      - what to try next;
   3. move open questions to the next week.
2. Each month, read the weekly summaries.

### A table of experiments

A table with many columns scrolls sideways inside its frame when it cannot fit:

| Date | Goal | Change | Expected | Seen | Unit | Tool | Next step |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-03-02 | Read every second | Timer 1000 ms | 1.00 | 1.02 | s | Logic analyser | Start timer first |
| 2026-03-03 | Read every second | Timer started first | 1.00 | 1.00 | s | Logic analyser | Done |
| 2026-03-04 | Lower power | Sleep between reads | 5 | 4.6 | mA | Bench meter | Measure for an hour |

## Code in the notebook

### Short snippets

Paste only the lines that changed:

```c title="timer.c" ins={2}
void start(void) {
  timer_start(1000);
  read_sensor();
}
```

### Long listings

A long listing is better as a file in the project, with a link from the notebook. When one does end up in a post, it scrolls or wraps:

```python title="summary.py"
import csv
from collections import defaultdict
from datetime import date

def weekly_hours(path):
    """Add up the hours in a CSV of (date, hours) rows, one total per ISO week, and return them in week order."""
    totals = defaultdict(float)
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            year, week, _ = date.fromisoformat(row["date"]).isocalendar()
            totals[(year, week)] += float(row["hours"])
    return [totals[k] for k in sorted(totals)]

if __name__ == "__main__":
    print(weekly_hours("hours.csv"))
```

### Commands you ran

```sh
python3 summary.py > summary.txt && tail -n 3 summary.txt
```

## Wrapping up

A notebook costs a few minutes a day and pays back the first time something breaks twice. Start with a page per day, four lines per entry and a weekly review; change the rest as you go.
