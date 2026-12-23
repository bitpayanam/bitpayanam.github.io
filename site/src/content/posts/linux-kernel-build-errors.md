---
title: 'Linux Kernel Build Errors I Hit, and What Fixed Them'
description: 'Five errors from building the Linux kernel on Ubuntu: what you see, why it happens, how to fix it and how to check the fix. Checked again on Linux 7.4.'
date: 2027-01-03
tags: [linux, kernel, build-errors]
author: true
cover:
  src: ./images/kernel-build-two-names.png
  alt: 'Two files, xt_DSCP.c and xt_dscp.c, are stuck together in one narrow door marked Windows disk, one door for both names. Next to it, on the Linux disk, each file stands happily in a door of its own.'
draft: true
---

In July 2025 I was building the Linux kernel in an Ubuntu virtual machine on a Windows laptop. I wrote down each error I met and what fixed it. This post is that list, explained so that I can still follow it a year from now, and so can you.

All five errors still happen on Linux 7.4, checked in December 2026.

| The build says | The cause |
| :--- | :--- |
| [`set: Illegal option -`](#1-set-illegal-option--) | Windows line endings in the source |
| [`No rule to make target 'net/netfilter/xt_DSCP.o'`](#2-no-rule-to-make-target-xt_dscpo) | A file lost on a Windows disk |
| [`No rule to make target 'debian/canonical-certs.pem'`](#3-no-rule-to-make-target-debiancanonical-certspem) | Ubuntu's config points to Ubuntu's own keys |
| [`gawk: not found`](#4-gawk-not-found) | A missing package |
| [`.config: No such file or directory`](#5-config-no-such-file-or-directory) | The config is in the build folder |

If your error is in the table, go straight to it. If it is not, read the next two sections: they work for any build error.

## How a kernel build works

Four steps are enough to understand every error in this post.

1. **Get the source.** `git clone` puts the kernel's files on your disk.
2. **Choose the options.** The file `.config` lists thousands of options, one per line. `y` builds a feature into the kernel, `m` builds it as a separate module, and "is not set" leaves it out.
3. **Build.** `make` reads `.config`, compiles each `.c` file it needs into an `.o` file, and joins them into the kernel.
4. **Install and boot.** Not covered here.

These commands work on the config and the build:

| Command | What it does |
| :--- | :--- |
| `make defconfig` | Writes a new `.config` with the defaults for your processor type |
| `make olddefconfig` | Keeps your `.config` and gives every new option its default |
| `scripts/config` | Changes one option in `.config` from the command line |
| `make mrproper` | Deletes everything the build created, **and your `.config`** |

## Find the real error first

A failed build ends like this:

```text title="The end of a failed build"
make[2]: *** [scripts/Makefile.build:588: certs] Error 2
make[1]: *** [/home/me/linux/Makefile:2256: .] Error 2
make: *** [Makefile:248: __sub-make] Error 2
```

These lines are not the error. The kernel build is many `make` commands, each started by another one. When the innermost one fails, every `make` above it reports that failure too. The number in brackets is the level: `make[2]` was started by `make[1]`.

I made this mistake myself. I took one of these last lines for the cause and noted a wrong fix.

The real error is the **first** line with three stars. It can be far above the end, because `-j` runs many jobs at once and the others keep printing. So save the output to a file and search it:

```bash
make -j$(nproc) 2>&1 | tee build.log
grep -n -m1 '\*\*\*' build.log
```

- `-j$(nproc)` runs one job per processor core.
- `2>&1` adds the error messages to the normal output.
- `tee` shows the output and also saves it to `build.log`.
- `grep -m1` stops at the first match, and `-n` prints its line number.

For the failed build above, it finds the line that matters:

```text title="The real error"
98:make[3]: *** No rule to make target 'debian/canonical-certs.pem', needed by 'certs/x509_certificate_list'.  Stop.
```

Read a few lines above it as well. For a mistake in C code, the compiler's message is there.

If you still cannot see it, run `make` again without `-j`. It runs one job at a time, so the real error is close to the end.

## 1. `set: Illegal option -`

### What you see

```text title="make mrproper"
./scripts/link-vmlinux.sh: 27: : not found
./scripts/link-vmlinux.sh: 29: set: Illegal option -
make[1]: *** [/home/me/linux/Makefile:1799: vmlinuxclean] Error 2
```

### Why it happens

A text file marks the end of each line with invisible characters. Linux uses one, called LF. Windows uses two, called CRLF.

I had cloned the kernel on Windows and copied the folder into the virtual machine. Git for Windows can change every LF to CRLF when it writes the files. A Linux shell does not expect the extra character. It reads line 29, `set -e`, as `set -e` plus an unknown letter, and stops.

To see whether this is your problem, check one script:

```bash
file scripts/link-vmlinux.sh
```

```text title="A damaged file"
scripts/link-vmlinux.sh: POSIX shell script, ASCII text executable, with CRLF line terminators
```

The words `with CRLF line terminators` are the sign. A good file does not have them.

### How to fix it

The best fix is a new clone, made inside Linux:

```bash
git clone https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git
```

If you want to keep the folder you have, let git write the files again, inside Linux:

```bash
git config core.autocrlf false
git reset --hard
```

The first line tells git to leave line endings alone. The second writes every file again as it is in the repository.

> **Warning:** `git reset --hard` throws away every change you have not committed.

My first fix was to run `dos2unix`, a tool that changes line endings, on every file. That repairs the endings, but not the lost files in the next section. Git repairs both.

### Check that it worked

Run the `file` command again. `CRLF` must be gone, and `make mrproper` must finish without an error.

## 2. `No rule to make target 'xt_DSCP.o'`

### What you see

```text title="make"
make[5]: *** No rule to make target 'net/netfilter/xt_DSCP.o', needed by 'net/netfilter/'.  Stop.
```

"No rule to make target" means: `make` needs this file and does not know how to create it. For an `.o` file, that nearly always means that the matching `.c` file is missing.

### Why it happens

The kernel has two different files with almost the same name:

- `net/netfilter/xt_DSCP.c` **changes** the DSCP value of a network packet.
- `net/netfilter/xt_dscp.c` **checks** the DSCP value of a network packet.

DSCP is a small number in each packet that says how urgent it is.

For Linux, capital and small letters are different, so these are two names. A normal Windows disk treats them as the same name. When git writes the second file there, it lands on top of the first. You get one file instead of two, and no clear error.

This is not the only pair. Linux 7.4 has 13 pairs like this. You can list them:

```bash
git ls-files | sort -f | uniq -Di
```

The same thing happens in a folder that Windows shares with a virtual machine, and on a Mac with its usual disk format.

### How to fix it

First ask git which files are missing:

```bash
git ls-files --deleted
```

```text title="Example"
include/uapi/linux/netfilter/xt_dscp.h
net/netfilter/xt_DSCP.c
```

Then bring them back. This works only on a Linux disk, so move the folder there first if you need to:

```bash
git config core.ignorecase false
git reset --hard
```

The first line matters because git stores in each clone whether the disk can tell capital and small letters apart. A clone made on Windows says it cannot.

Do not copy only the missing file. The file that survived may hold the contents of the other one. `git reset --hard` repairs both. The warning from section 1 applies here too.

At first I did something else: I switched the option off in `.config`. The build went on, but the source was still damaged, and the other pairs were still broken. Switching an option off hides a missing file. It does not bring it back.

### Check that it worked

Both commands must print nothing:

```bash
git ls-files --deleted
git status --short
```

## 3. `No rule to make target 'debian/canonical-certs.pem'`

### What you see

```text title="make"
make[3]: *** No rule to make target 'debian/canonical-certs.pem', needed by 'certs/x509_certificate_list'.  Stop.
```

It is the same message as in section 2, but this time nothing is lost. The file was never part of the kernel you downloaded.

### Why it happens

A common way to start is to copy the config of the kernel you are running:

```bash
cp /boot/config-$(uname -r) .config
```

That is a good start, because it fits your computer. But this config was written for Ubuntu's own kernel. Ubuntu builds its certificates into the kernel, so that the kernel can recognise modules signed by Ubuntu. Two options name those certificate files, and the files exist only in Ubuntu's copy of the source:

```bash
grep -E 'SYSTEM_(TRUSTED|REVOCATION)_KEYS' .config
```

```text title="From Ubuntu's config"
CONFIG_SYSTEM_TRUSTED_KEYS="debian/canonical-certs.pem"
CONFIG_SYSTEM_REVOCATION_KEYS="debian/canonical-revoked-certs.pem"
```

### How to fix it

A kernel you build for learning does not need Ubuntu's certificates. Clear both options:

```bash
scripts/config --disable SYSTEM_TRUSTED_KEYS
scripts/config --disable SYSTEM_REVOCATION_KEYS
make olddefconfig
```

You write the option names without `CONFIG_`. `make olddefconfig` then reads the file again and puts everything in order.

### Check that it worked

Run the `grep` again. Both options must now be empty:

```text title="After the fix"
CONFIG_SYSTEM_TRUSTED_KEYS=""
CONFIG_SYSTEM_REVOCATION_KEYS=""
```

If you copy Ubuntu's config again later, you need this fix again.

## 4. `gawk: not found`

### What you see

```text title="make"
/bin/sh: 1: gawk: not found
make[2]: *** [scripts/Makefile.vmlinux:111: modules.builtin.ranges] Error 127
```

This one often comes late, after most of the kernel is already compiled.

### Why it happens

**Error 127** always means the same thing: the shell could not find a command. The line above it names the command.

Here it is `gawk`, which is GNU awk, a small language for working with text. The kernel needs it only when the option `CONFIG_BUILTIN_MODULE_RANGES` is on. My Ubuntu did not have it installed.

### How to fix it

```bash
sudo apt install gawk
```

Then run `make` again. It continues from where it stopped and does not start from zero.

For any other command with Error 127, install the package that contains it. The kernel's own list of tools, with the oldest version that works, is [Minimal requirements to compile the Kernel](https://docs.kernel.org/process/changes.html).

### Check that it worked

```bash
gawk --version
```

## 5. `.config: No such file or directory`

### What you see

```text title="scripts/config --disable SYSTEM_REVOCATION_KEYS"
grep: .config: No such file or directory
```

### Why it happens

By default, the kernel puts everything it builds next to the source files. With `O=` you can send it to another folder:

```bash
make O=build defconfig
make O=build -j$(nproc)
```

This keeps the source clean, and one source folder can serve several builds with different options. But the config now lives in that folder too, as `build/.config`. `scripts/config` looks for `.config` in the folder you are in, and there is none.

### How to fix it

Tell `scripts/config` where the file is, and use the same `O=` in every `make` command:

```bash
scripts/config --file build/.config --disable SYSTEM_REVOCATION_KEYS
make O=build olddefconfig
```

### Check that it worked

```bash
grep SYSTEM_REVOCATION_KEYS build/.config
```

### If the source tree is "not clean"

You may meet this message when you start to use `O=`:

```text title="make O=build"
*** The source tree is not clean, please run 'make mrproper'
```

It means that you built in the source folder before, and the old files would mix with the new build. Clean the source folder once. This deletes its `.config`, so keep a copy if you need it:

```bash
cp .config ~/my-kernel-config
make mrproper
```

A separate folder is a choice, not a rule. Building in the source folder works too. Just do not mix the two.

## Before you build next time

- **Clone inside Linux, on a Linux disk.** That avoids errors 1 and 2 completely.
- **Save the output** with `tee build.log`.
- **Read the first `***` line,** not the last.
- **"No rule to make target"** means a file is missing. Ask why it is missing.
- **"Error 127"** means a command is missing. Install it.
- **Find the cause** before you switch an option off.
