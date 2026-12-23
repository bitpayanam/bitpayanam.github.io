---
title: 'Linux Kernel Build Errors I Hit, and What Fixed Them'
description: 'Five errors from building the Linux kernel on Ubuntu, what each one really means and the command that fixes it. Checked again on Linux 7.4.'
date: 2027-01-03
tags: [linux, kernel, build-errors]
author: true
draft: true
---

I lost almost two days to one kernel build error.

In July 2025 I was building the kernel in an Ubuntu virtual machine on a Windows laptop. I wrote down every error I met and what fixed it. They all still happen on Linux 7.4, checked in December 2026.

| The build says | The cause |
| :--- | :--- |
| [`set: Illegal option -`](#1-set-illegal-option--) | Windows line endings in the source |
| [`No rule to make target 'net/netfilter/xt_DSCP.o'`](#2-no-rule-to-make-target-xt_dscpo) | A file lost on a Windows disk |
| [`No rule to make target 'debian/canonical-certs.pem'`](#3-no-rule-to-make-target-debiancanonical-certspem) | Ubuntu's config points to Ubuntu's own keys |
| [`gawk: not found`](#4-gawk-not-found) | A missing package |
| [`.config: No such file or directory`](#5-config-no-such-file-or-directory) | The config is in the build folder |

## First, find the real error

A failed kernel build ends with a few lines like these:

```text title="The end of a failed build"
make[2]: *** [/home/me/linux/Makefile:2256: .] Error 2
make[1]: *** [/home/me/linux/Makefile:248: __sub-make] Error 2
make: *** [Makefile:248: __sub-make] Error 2
```

They only say that something failed earlier. I once took the last lines for the cause and noted the wrong fix. The real error is higher up, often far away, because `-j` runs many jobs at once.

Save the output and look for the first line with three stars:

```bash
make -j$(nproc) 2>&1 | tee build.log
grep -n -m1 '\*\*\*' build.log
```

If it is still not clear, build again with one job, so the error is the last thing printed:

```bash
make -j1
```

## 1. `set: Illegal option -`

```text title="make mrproper"
: not found: ./scripts/link-vmlinux.sh: 27:
./scripts/link-vmlinux.sh: 29: set: Illegal option -
```

I had cloned the kernel on Windows and copied the folder into the virtual machine. Git for Windows can change the end of every line from LF to CRLF. The shell then reads `set -e` with an invisible extra character and stops.

Check one script:

```bash
file scripts/link-vmlinux.sh
```

If it says `with CRLF line terminators`, let git write the files again, inside Linux:

```bash
git config core.autocrlf false
git reset --hard
```

> **Warning:** `git reset --hard` throws away changes you have not committed.

My first fix was to run `dos2unix` on every file. It works, but it is slow, and it does not solve the next problem.

**Better:** clone the kernel inside Linux, not on Windows.

## 2. `No rule to make target 'xt_DSCP.o'`

```text title="make"
make[5]: *** No rule to make target 'net/netfilter/xt_DSCP.o', needed by 'net/netfilter/'.  Stop.
```

The kernel has two different files here: `xt_DSCP.c` and `xt_dscp.c`. Linux sees two names. A normal Windows disk sees one name, so only one of the files survives the clone. In Linux 7.4 there are 13 such pairs.

At first I switched the option off in the config. The build went on, but the source was still damaged. Ask git what is missing:

```bash
git ls-files --deleted
```

Bring the files back, on a Linux disk:

```bash
git config core.ignorecase false
git reset --hard
```

<!-- TO WRITE: was this the two-day error? What I tried in those two days, in two or three sentences. -->

## 3. `No rule to make target 'debian/canonical-certs.pem'`

```text title="make"
make[4]: *** No rule to make target 'debian/canonical-certs.pem', needed by 'certs/x509_certificate_list'.  Stop.
```

I had started from Ubuntu's own config, copied from `/boot`. It names certificate files that exist only in Ubuntu's kernel source. Your own kernel does not need them:

```bash
scripts/config --disable SYSTEM_TRUSTED_KEYS
scripts/config --disable SYSTEM_REVOCATION_KEYS
make olddefconfig
```

`olddefconfig` checks the config again and fills in the default for anything not set.

## 4. `gawk: not found`

```text title="make"
/bin/sh: 1: gawk: not found
make[2]: *** [scripts/Makefile.vmlinux:111: modules.builtin.ranges] Error 127
```

"Error 127" means that the shell could not find a command. Here it is GNU awk, which the kernel needs only when `CONFIG_BUILTIN_MODULE_RANGES` is on.

```bash
sudo apt install gawk
```

The kernel lists every tool it needs, with versions, in [Minimal requirements to compile the Kernel](https://docs.kernel.org/process/changes.html).

## 5. `.config: No such file or directory`

You can keep the build apart from the source with `O=`:

```bash
make O=build defconfig
make O=build -j$(nproc)
```

The config is then `build/.config`, and `scripts/config` does not know that:

```text title="scripts/config --disable SYSTEM_REVOCATION_KEYS"
grep: .config: No such file or directory
```

Tell it where the file is:

```bash
scripts/config --file build/.config --disable SYSTEM_REVOCATION_KEYS
make O=build olddefconfig
```

If the build says `The source tree is not clean, please run 'make mrproper'`, you built in the source folder before. `make mrproper` cleans it. It also deletes the `.config` there, so copy that first if you need it.

A separate folder is a choice, not a rule. Building in the source folder works too.

## Before you build

- Clone inside Linux, on a Linux disk.
- Save the build output to a file.
- Read the first error, not the last.
- Fix the cause before you switch an option off.

<!-- TO WRITE, optional: one closing sentence. -->
