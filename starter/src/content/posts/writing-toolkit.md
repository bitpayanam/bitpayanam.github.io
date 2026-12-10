---
title: 'The writing toolkit'
description: 'Every kind of Markdown a post can use, on one page, so you can see how each one looks.'
date: 2026-02-24
updated: 2026-03-02
tags: [meta, writing]
---

This is a demo post. It shows the pieces a post is made of; copy what you need and delete the rest.
Its headings are many on purpose: on a wide screen, the contents list beside the post follows you as you read,
and shows the sub-headings of the section you are in.

## Text

### Emphasis and links

Words can be **bold**, *italic* or `code`. Links go [inside the site](/posts/) or [out of it](https://example.com).
A term from the glossary links to its entry: [UART](/glossary/#uart).

### Quotes

> A quote stands apart from the text around it. Use it for words that are not yours, and say whose they are.

### Footnotes

A footnote keeps a side remark out of the sentence.[^1] It is listed at the end of the post.

[^1]: Like this one.

## Lists

### Steps and points

1. Numbered lists are for steps that happen in order.
2. Each step starts with a verb.
3. Points without an order use dashes:
   - like this,
   - and this.

### Checklists

- [x] Write the first draft
- [x] Read it out loud
- [ ] Publish it

## Tables

| Speed (baud) | Bits per second | Bytes per second (8N1) |
| --- | --- | --- |
| 9600 | 9600 | 960 |
| 115200 | 115200 | 11520 |

A table that is too wide for a phone scrolls inside its own frame, with a shadow at the edge that has more.

## Code

### A terminal

Shell commands get a terminal frame, and a copy button:

```sh
mkdir -p ~/projects/blink && cd ~/projects/blink
git init
```

### A file

A title above the code names the file. Lines can be marked as added or removed:

```c title="src/main.c" ins={4} del={3}
#include <stdio.h>

int main(void) { printf("Hello\n"); return 0; }
int main(void) { printf("Hello, journey\n"); return 0; }
```

### Long lines

A long line wraps on a phone and keeps its shape on a wider screen:

```c title="src/config.h"
#define GREETING_TEXT "A long line of text that is much wider than a phone screen, to show how code wraps on small screens"
```

### Plain output

Output that is not code is marked as text, with a title:

```text title="Serial monitor"
Booting...
Hello, journey
```

## Dates

Under the title, the post shows when it was published and, when it changed later, when it was updated.
Set `updated:` in the front matter for that.
