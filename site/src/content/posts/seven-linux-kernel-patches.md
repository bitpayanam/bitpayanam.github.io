---
title: 'From a Typo to a Driver Fix: Seven Patches in the Linux Kernel'
description: 'Seven merged Linux kernel patches, from a one-word documentation fix to a driver change: what was wrong, what I changed and what each one taught me.'
date: 2026-12-23
tags: [linux, kernel, open-source]
series: 'kernel-patch-by-patch'
seriesTitle: 'The Kernel, Patch by Patch'
seriesOrder: 1
author: true
cover:
  src: ./images/kernel-patch-line.png
  alt: 'A metro map called The Patch Line, August 2025 to March 2026. It runs from my laptop through seven stations, crc32, amdgpu, cxl, tcp_lp, pxamci, iommu and amd-mdb, to Mainline. A closed branch near the start ends at hacking.rst: the typo was a joke.'
---

My first Linux kernel patch corrected one word. It was dropped, because the word was wrong on purpose.

In August 2025 I found "compatability" in the kernel documentation, in `hacking.rst`. I changed it to "compatibility" and sent the patch. This is the line I fixed:

```text title="Documentation/kernel-hacking/hacking.rst"
 * Sun people can't spell worth damn. "compatability" indeed.
 * At least we *know* we can't spell, and use a spell-checker.
```

The misspelling is the joke. The text is a comment from old kernel code, and it makes fun of exactly this mistake. I had not understood the context clearly. The lesson was to understand what I am changing before I send a patch.

Seven later patches were merged. This post goes through all of them: what was wrong, what I changed and what I learned. You do not need to know the kernel to follow it.

## Why the kernel

I wanted to contribute to open source and to learn kernel internals hands-on. I took part in the Linux kernel mentorship in autumn 2025.

## How a patch travels

A **patch** is a small text file. It says which lines of the source to remove and which to add, and why. Kernel patches are not sent through a website. They are sent by email, and the review happens in the replies, where everyone can read it.

A patch goes through these stops:

1. **My laptop.** I change the code, commit it with git and turn the commit into an email.
2. **The mailing list.** Reviewers read it and reply. If something must change, I send a second version, called v2.
3. **The maintainer.** Each part of the kernel has a maintainer, who accepts or rejects patches for it. An accepted patch goes into the maintainer's own copy of the kernel, called a tree.
4. **linux-next.** Every working day, the maintainers' trees are combined here, so that conflicts show up early.
5. **Mainline.** Linus Torvalds collects the trees into the main kernel. A new release comes out about every nine or ten weeks.

So "accepted" and "released" are two different dates. The table shows both.

## The seven patches

| Patch | Accepted | First release |
| :--- | :--- | :--- |
| [crc32 docs: a typo and a wrong citation year](https://git.kernel.org/torvalds/c/136d029662cd) | 20 Aug 2025 | 6.18 |
| [amdgpu docs: spelling and a wrong partition number](https://git.kernel.org/torvalds/c/cbf3a5d67a5b) | 27 Aug 2025 | 6.18 |
| [cxl docs: one word](https://git.kernel.org/torvalds/c/a414408126d1) | 10 Sep 2025 | 6.18 |
| [tcp_lp: missing kernel-doc and dead links](https://git.kernel.org/torvalds/c/5c00da851c31) | 28 Oct 2025 | 6.19 |
| [pxamci (MMC driver): error handling in probe](https://git.kernel.org/torvalds/c/9e805625218b) | 11 Nov 2025 | 6.18 |
| [AMD IOMMU: a misleading NULL check](https://git.kernel.org/torvalds/c/2e666595651b) | 10 Jan 2026 | 7.0 |
| [amd-mdb (PCIe driver): wrong IRQ number in an error message](https://git.kernel.org/torvalds/c/56435b70f778) | 2 Mar 2026 | 7.1 |

"Accepted" is the day the maintainer committed the patch. Each link opens the real commit.

In the changes below, a line that starts with `-` was removed and a line that starts with `+` was added. This format is called a diff.

## 1. crc32: a typo and a wrong year

This document explains CRC32, a checksum that finds damaged data. It had two mistakes:

```diff title="Documentation/staging/crc32.rst"
-appropriate multiple of the divisor to subtract to being the remainder
+appropriate multiple of the divisor to subtract to bring the remainder

-v.31 no.8 (August 1998) p. 1008-1013.
+v.31 no.8 (August 1988) p. 1008-1013.
```

A spelling checker finds neither of them. "Being" is a correct word in the wrong place, and "1998" is a correct number for the wrong paper. The first version was accepted.

**What it taught me:** reading finds mistakes that tools cannot.

## 2. amdgpu: from typo to correction

`codespell` is a tool that looks for common misspellings in source code and documents. On the amdgpu documents, for AMD's graphics driver, it reports lines like this:

```text title="codespell Documentation/gpu/amdgpu/"
debugfs.rst:97: propogated ==> propagated
debugfs.rst:168: aperatures ==> apertures
process-isolation.rst:29: parition ==> partition
```

It shows the file, the line number, the wrong word and the suggestion. I fixed the words and sent the patch.

In the review, Randy Dunlap noticed something the tool could not. One of the sentences I had corrected was also wrong in meaning. It explains this output, where 1 means on and 0 means off:

```text
1 0 1 0
```

The count starts at zero: zeroth, first, second, third. The document said that the setting was off for the "first and fourth" partition. There is no fourth one. It is the third:

```diff title="Documentation/gpu/amdgpu/process-isolation.rst"
-... enabled on zeroth and second parition and disabled on first and fourth parition.
+... enabled on zeroth and second partition and disabled on first and third partition.
```

I was also asked to split the patch in two, because the files belong to different maintainers: one patch for amdgpu and one for the rest of the graphics documents. The amdgpu half was merged.

**What it taught me:** when you fix a word, read the whole sentence and check that it is true. And keep each patch to one maintainer's area.

## 3. cxl: one word, three versions

CXL is a way to connect extra memory and devices to a computer. The fix was one word:

```diff title="Documentation/driver-api/cxl/platform/bios-and-efi.rst"
-If your platform includes memory holes intersparsed between your CXL memory, it
+If your platform includes memory holes interspersed between your CXL memory, it
```

It took three versions:

1. **v1** fixed two files.
2. **v2** dropped one of them, at a reviewer's request.
3. **v3** used my full name in the sign-off.

The **sign-off** is this line at the end of the commit message:

```text
Signed-off-by: Your Name <you@example.com>
```

With it, you state that you wrote the change, or have the right to send it, under the kernel's licence. Every kernel patch needs one, and `git commit -s` adds it for you.

### The line that vanished

The third version still had a mistake, and I did not see it. My sign-off was below the `---` line:

```text title="Wrong: the sign-off is lost"
Fix a typo in the cxl documentation.

---
Changes since v2:
- Use my full name in the sign-off

Signed-off-by: Your Name <you@example.com>
---
```

When a patch is applied, git ends the commit message at the first line of three dashes. What follows is a note for reviewers and is thrown away. That is useful for the list of changes, which nobody needs in the history later. But my sign-off was in the same place, so it was thrown away too.

Stephen Rothwell, who maintains linux-next, [reported it on the mailing list](https://lkml.org/lkml/2025/8/22/33).

```text title="Right: the sign-off is kept"
Fix a typo in the cxl documentation.

Signed-off-by: Your Name <you@example.com>
---
Changes since v2:
- Use my full name in the sign-off
```

I offered to send a corrected version. The commit is in the kernel today without my sign-off.

**What it taught me:** open the finished patch file and read it before sending. To check the sign-off, look at what git will really keep:

```bash
git log -1
```

## 4. tcp_lp: comments for a tool

This is the first of the seven that changed a `.c` file, but only its comments.

Kernel functions are described in comments with a fixed format, called **kernel-doc**. The documentation is generated from them, so a tool can check them. Each parameter of the function needs a line that starts with `@`. In `tcp_lp.c`, a part of the network code that sends data with low priority, three were missing:

```text title="scripts/kernel-doc -none net/ipv4/tcp_lp.c"
Warning: net/ipv4/tcp_lp.c:121 function parameter 'ack' not described in 'tcp_lp_cong_avoid'
Warning: net/ipv4/tcp_lp.c:121 function parameter 'acked' not described in 'tcp_lp_cong_avoid'
Warning: net/ipv4/tcp_lp.c:271 function parameter 'sample' not described in 'tcp_lp_pkts_acked'
```

The same warnings appear when you build with extra checks, `make W=1`. To describe a parameter, you must first find out what it does:

```diff title="net/ipv4/tcp_lp.c"
  * @sk: socket to avoid congesting
+ * @ack: current ack sequence number
+ * @acked: number of ACKed packets
```

The top of the file also linked to web pages that no longer existed. I replaced them with working ones.

**What it taught me:** a documentation patch can be a reason to read real code.

## From words to code

The next three patches started in a different way. The **kernel test robot** is an automatic service that builds and checks kernel code all day. One of the tools it runs is **Smatch**, which reads C code and warns about lines that look wrong, without running them. Dan Carpenter, who wrote Smatch, passes such warnings on to the people who can fix them.

I picked up three of these reports. The tool finds the suspicious line. Working out whether it is really wrong, and why, is the job.

## 5. pxamci: failure as success

`pxamci` is a driver for memory card readers on some ARM processors. The report said:

```text title="Smatch"
drivers/mmc/host/pxamci.c:709 pxamci_probe() warn: passing zero to 'PTR_ERR'
```

You need three facts to read it:

- **`probe`** is the function that sets a device up when the kernel finds it. It returns 0 for success or a negative error code.
- Many kernel functions return a pointer. If they fail, they **hide the error code inside the pointer**. `IS_ERR()` asks "is this an error?", and `PTR_ERR()` takes the code out.
- **`NULL`** is the empty pointer. Its value is 0.

Now look at the code:

```c title="drivers/mmc/host/pxamci.c, before"
host->dma_chan_rx = dma_request_chan(dev, "rx");
if (IS_ERR(host->dma_chan_rx)) {
	host->dma_chan_rx = NULL;
	return dev_err_probe(dev, PTR_ERR(host->dma_chan_rx),
			     "unable to request rx dma channel\n");
}
```

The third line throws the error code away. The next line then asks for it and gets 0. And 0 means success. So the driver failed to start, and told the kernel that everything was fine.

My first version saved the error code before the pointer was cleared. That fixed the warning. Then Uwe Kleine-König asked a better question: why is the pointer set to `NULL` at all? The memory it lives in is freed right after.

So the second version removed the line, and more. The driver released its resources by hand, in a block at the end of the function. The kernel has functions that do this for you. Their names start with **`devm_`**, for "device-managed": what they give you is released automatically when `probe` fails or the driver is removed.

```c title="drivers/mmc/host/pxamci.c, after"
host->dma_chan_rx = devm_dma_request_chan(dev, "rx");
if (IS_ERR(host->dma_chan_rx))
	return dev_err_probe(dev, PTR_ERR(host->dma_chan_rx),
			     "unable to request rx dma channel\n");
```

The clean-up block at the end was no longer needed and went away. The third version was accepted, about five weeks after the report.

**What it taught me:** do not only silence the warning. Ask why the code is there. The best fix can be to delete it.

## 6. IOMMU: a misleading check

An **IOMMU** is hardware that decides which memory each device may use. This function received a pointer called `iommu` and checked it:

```diff title="drivers/iommu/amd/iommu.c"
-	int nid = iommu && iommu->dev ? dev_to_node(&iommu->dev->dev) : NUMA_NO_NODE;
+	int nid = iommu->dev ? dev_to_node(&iommu->dev->dev) : NUMA_NO_NODE;
```

`iommu &&` means "only if `iommu` is not `NULL`". It looks careful. But a few lines later, the same function uses `iommu` without any check. If it were ever `NULL`, the kernel would crash there anyway.

So one of the two places was wrong. Either the pointer can be `NULL` and the later code needs a check, or it cannot and the first check is misleading. To decide, you have to look at every function that calls this one. All of them pass a valid pointer, so I removed the check.

**What it taught me:** a check also tells the next reader something. If it is not needed, it tells them something false.

## 7. amd-mdb: the wrong number

A device asks for the processor's attention with an **interrupt**, and each interrupt has a number, the **IRQ**. This driver, for a PCI Express controller, sets up several of them. If one of them, called INTx, failed, it printed the wrong number:

```diff title="drivers/pci/controller/dwc/pcie-amd-mdb.c"
 		dev_err(dev, "Failed to request INTx IRQ %d, err=%d\n",
-			irq, err);
+			pcie->intx_irq, err);
```

The variable `irq` was left over from a loop earlier in the function. It still held the number of a different interrupt. The program worked, but anyone who read that message would have searched in the wrong place.

**What it taught me:** an error message is code too. It matters most on the day something breaks.

No software is perfect, and there are errors everywhere. The real questions are how we find them, and how we make a proper fix without causing a regression, which means breaking something that worked before.

## If you are sending your first patch

Before you change anything:

- Read the lines around a "typo". `codespell` still reports the joke in `hacking.rst` today.
- Search [lore.kernel.org](https://lore.kernel.org/), the archive of all kernel mailing lists, to see whether someone has tried it already.

Then, from the kernel source folder:

```bash
git commit -s
git format-patch -1
./scripts/checkpatch.pl 0001-*.patch
./scripts/get_maintainer.pl 0001-*.patch
```

1. `git commit -s` commits the change and adds your sign-off.
2. `git format-patch -1` turns the last commit into a patch file.
3. `checkpatch.pl` looks for style mistakes.
4. `get_maintainer.pl` prints the people and lists to send it to.

Before you send it:

- Open the patch file and read it once. Is the sign-off above the `---`, with your full name?
- Does the patch stay in one maintainer's area?

After you send it, expect a v2. It is how review works.

Sending the email, and answering a review, is the next post in this series. I would like to start contributing again, and keep learning the kernel by working on it.
