---
title: 'From a Typo to a Driver Fix: Seven Patches in the Linux Kernel'
description: 'Seven merged Linux kernel patches, from a one-word documentation fix to a driver change, and the first patch, which was dropped.'
date: 2026-12-23
tags: [linux, kernel, open-source]
series: 'kernel-patch-by-patch'
seriesTitle: 'The Kernel, Patch by Patch'
seriesOrder: 1
author: true
check:
  - q: 'Where does your `Signed-off-by` line go in a patch?'
    a: 'In the commit message, above the `---` line. Git drops the text between `---` and the diff when the patch is applied.'
  - q: 'Why was the typo fix in `hacking.rst` dropped?'
    a: 'The misspelling is deliberate: it is part of a quoted joke about spelling.'
---

My first Linux kernel patch corrected one word. It was dropped, because the word was wrong on purpose.

In August 2025 I found "compatability" in the kernel documentation, in `hacking.rst`. I changed it to "compatibility" and sent the patch. This is the line I fixed:

```text title="Documentation/kernel-hacking/hacking.rst"
 * Sun people can't spell worth damn. "compatability" indeed.
 * At least we *know* we can't spell, and use a spell-checker.
```

The misspelling is the joke. I had not understood the context clearly. The lesson was to understand what I am changing before I send a patch.

Seven later patches were merged. This post is about what they taught me.

## Why the kernel

I wanted to contribute to open source and to learn kernel internals hands-on. I took part in the Linux kernel mentorship in autumn 2025.

## The seven patches

| Patch | Accepted | First release |
| :--- | :--- | :--- |
| [crc32 docs: a typo and a wrong citation year](https://git.kernel.org/torvalds/c/136d029662cd) | 20 Aug 2025 | 6.18 |
| [amdgpu docs: spelling and a wrong partition number](https://git.kernel.org/torvalds/c/cbf3a5d67a5b) | 27 Aug 2025 | 6.18 |
| [cxl docs: one word](https://git.kernel.org/torvalds/c/a414408126d1) | 10 Sep 2025 | 6.18 |
| [tcp_lp: missing kernel-doc and dead links](https://git.kernel.org/torvalds/c/5c00da851c31) | 28 Oct 2025 | 6.19 |
| [pxamci (MMC driver): error handling in probe](https://git.kernel.org/torvalds/c/9e805625218b) | 11 Nov 2025 | 6.18 |
| [AMD IOMMU: a misleading NULL check](https://git.kernel.org/torvalds/c/2e666595651b) | 10 Jan 2026 | 7.0 |
| [amd-mdb (PCIe driver): wrong IRQ number in an error message](https://git.kernel.org/torvalds/c/56435b70f778) | 2 Mar 2026 | 7.1 |

"Accepted" is the day the maintainer committed the patch.

## Small patches get real reviews

The amdgpu patch began as a list of spelling mistakes found by codespell, a spelling checker. In review, Randy Dunlap pointed out that the text also said "fourth" partition where it meant "third". A spelling patch became a correction. I was also asked to split it in two: one patch for amdgpu and one for the rest of the GPU docs. The amdgpu half was merged.

The cxl patch changed one word and took three versions:

1. **v1** fixed two files.
2. **v2** dropped one of them, at a reviewer's request.
3. **v3** used my full name in the sign-off.

## The line that vanished

The third version still had a mistake, and I did not see it. My sign-off was below the `---` line:

```text title="Wrong: the sign-off is lost"
Fix a typo in the cxl documentation.

---
Changes since v2:
- Use my full name in the sign-off

Signed-off-by: Your Name <you@example.com>
---
```

When a patch is applied, git ends the commit message at the first line of three dashes. The notes below it are for reviewers and are thrown away, and my sign-off went with them. Stephen Rothwell, who maintains linux-next, [reported it on the mailing list](https://lkml.org/lkml/2025/8/22/33).

```text title="Right: the sign-off is kept"
Fix a typo in the cxl documentation.

Signed-off-by: Your Name <you@example.com>
---
Changes since v2:
- Use my full name in the sign-off
```

I offered to send a corrected version. The commit is in the kernel today without my sign-off.

## From words to code

The three driver patches started differently. The kernel test robot had flagged each problem, and Dan Carpenter had reported it to the list. The tool finds the suspicious line. Working out whether it is really wrong, and why, is the job.

- **pxamci:** the error handling in the driver's probe function was replaced with managed (`devm`) resources, which are released automatically when probe fails.
- **AMD IOMMU:** a function checked a pointer for NULL, then used it anyway. Every caller passes a valid pointer, so the check was the misleading part, and I removed it.
- **amd-mdb:** when an interrupt request failed, the error message printed the number of a different interrupt.

No software is perfect, and there are errors everywhere. The real questions are how we find them, and how we make a proper fix without causing a regression.

## If you are sending your first patch

- Read the lines around a "typo" before you fix it.
- Search [lore.kernel.org](https://lore.kernel.org/) to see whether someone has tried it already.
- Keep each patch to one maintainer's area.
- Put your sign-off, with your full name, above the `---`.
- Expect a v2. It is how review works.

I would like to start contributing again, and keep learning the kernel by working on it.
