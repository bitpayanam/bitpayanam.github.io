---
title: 'Building an ARM64 Linux System with BusyBox and QEMU'
description: 'Build a Linux kernel and a static BusyBox userland for ARM64, pack them into an initramfs and boot them in QEMU, with GDB alongside.'
date: 2026-03-06
updated: 2026-12-10
tags: [linux, arm64, kernel, qemu, embedded, busybox]
series: 'arm64-linux-lab'
seriesTitle: 'ARM64 Linux Lab'
seriesOrder: 2
author: true
cover:
  src: ./images/arm64-lab-stack.png
  alt: 'The layers of the ARM64 Linux Lab, bottom to top: your laptop, a Docker container with the cross toolchain, the QEMU virt machine, the Linux kernel and the initramfs with BusyBox; the top three are highlighted.'
confidence: tested
check:
  - q: 'Why does BusyBox need `CONFIG_STATIC=y` here?'
    a: 'So the BusyBox executable does not rely on shared C libraries at runtime: the initramfs carries none.'
  - q: 'When the kernel boots from an initramfs, what does it look for to start user space?'
    a: 'An executable named `/init`. If it is not marked executable, the kernel panics.'
  - q: 'Booting from an initramfs, who mounts devtmpfs on `/dev`?'
    a: 'The `/init` script, with `mount -t devtmpfs devtmpfs /dev`. The kernel''s automount option does not apply to an initramfs.'
  - q: 'What do QEMU''s `-s` and `-S` flags do?'
    a: '`-s` is shorthand for `-gdb tcp::1234`, QEMU listens for GDB on TCP port 1234; `-S` keeps the guest from starting until GDB tells it to continue.'
---

Exploring core embedded concepts often starts by building a functional operating system from the ground up. This guide details a **clean, architecturally correct Linux ARM64 bring-up flow** from scratch. 

By the end of this walkthrough, you will have compiled a custom Linux kernel, built a minimal static userland using BusyBox, packaged it into an initramfs, and booted the entire system seamlessly within the QEMU emulator. We will also cover setting up kernel-level debugging using GDB.

| What | Used in this guide |
| :--- | :--- |
| Host | Ubuntu 24.04 on x86_64 |
| Kernel | Linux stable `v6.6` |
| Userland | BusyBox from its Git repository, built static |
| Emulator | QEMU from the Ubuntu packages (`qemu-system-aarch64`, `virt` machine) |
| Compiler | GCC cross toolchain `aarch64-linux-gnu`; Clang/LLVM optional |

---

## 1. Preparing the Environment and Source Code

Let's begin by ensuring our host machine has `git` installed, and then fetch the Linux kernel source tree. We'll perform a shallow clone of the stable `v6.6` branch to significantly reduce download time and disk usage.

```bash
sudo apt update
sudo apt install -y git
```

```bash
git clone --depth 1 --branch v6.6 \
  https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git linux
```

---

## 2. Installing Toolchains and Dependencies

Building an operating system for a different architecture (ARM64) on your host machine (likely x86_64) requires a cross-compilation toolchain and several core build utilities.

### Core Build Tools
These are standard packages required for compiling complex C-based systems like the kernel:

```bash
sudo apt install -y \
  git make gcc flex bison bc file \
  ca-certificates curl \
  libssl-dev \
  libncurses-dev \
  libelf-dev dwarves \
  build-essential
```

### ARM64 Cross Toolchain
We need the GNU C Compiler specifically targeted for `aarch64-linux-gnu` architecture in order to build our ARM64 executables.

```bash
sudo apt install -y \
  gcc-aarch64-linux-gnu \
  binutils-aarch64-linux-gnu \
  libc6-dev-arm64-cross
```

### Emulation with QEMU
QEMU will allow us to emulate an ARM64 hardware platform (`virt` machine) directly on our host computer without needing a physical development board.

```bash
sudo apt install -y \
  qemu-system-arm \
  qemu-user
```

On Ubuntu 24.04, `qemu-system-arm` provides the `qemu-system-aarch64` command.

### Clang/LLVM (Optional)
Only needed for the `LLVM=1` commands in step 3. `LLVM=1` builds with `clang`, links with `ld.lld` and uses the `llvm-` binary tools, so all three packages are required. One Clang binary builds for every architecture the kernel supports, so this path does not need the GNU cross toolchain for the kernel.

```bash
sudo apt install -y clang lld llvm
```

### File and Packaging Utilities
These tools are necessary for packaging our `initramfs` filesystem archive later in the guide.

```bash
sudo apt install -y cpio tree bzip2
```

---

## 3. Configuring and Compiling the Linux Kernel

*Reference for deeper reading: [Linux Kernel Labs - Kernel Development on ARM](https://linux-kernel-labs.github.io/refs/heads/master/labs/arm_kernel_development.html)*

### Generating the Default Configuration

The kernel provides a sensible default configuration for ARM64 platforms. Navigate into your cloned `linux` directory and generate the default configuration using `make defconfig`:

```bash
make ARCH=arm64 defconfig

# OR
# To build with CLANG Compiler, add LLVM=1
make ARCH=arm64 LLVM=1 defconfig
```

### Enabling `devtmpfs` (CRITICAL STEP)

We need the kernel to automatically manage device nodes (like `/dev/console` and `/dev/tty`) so we don't have to manually create them using `mknod`. We can enable the `devtmpfs` filesystem through the kernel's text-based configuration menu.

Run the menu configuration tool:

```bash
make ARCH=arm64 menuconfig
```

Navigate to the following path and ensure both options are enabled (`[*]`):

```text
Device Drivers  --->
  Generic Driver Options  --->
    [*] Maintain a devtmpfs filesystem
    [*]   Automount devtmpfs at /dev
```

With devtmpfs, the kernel creates device nodes itself, so we never need `mknod` for essentials such as:
* `/dev/null`
* `/dev/tty`
* `/dev/console`

> **Note:** The automount option does not apply when booting from an initramfs, as in this guide. Our `/init` script therefore mounts devtmpfs itself (step 6). Without that line, `/dev` holds only `console`, and nodes such as `/dev/null` are missing.

### Compiling the Kernel Image and Device Trees

With the configuration saved, proceed to compile the kernel image and the Device Tree Blobs (DTBs). We'll utilize all available CPU cores (`-j$(nproc)`) to drastically speed up compilation.

```bash
make -j$(nproc) \
  ARCH=arm64 \
  CROSS_COMPILE=aarch64-linux-gnu- \
  Image dtbs

# OR
# To build with CLANG Compiler, add LLVM=1
ARCH=arm64 CROSS_COMPILE=aarch64-linux-gnu- LLVM=1 make -j$(nproc) Image dtbs
```

QEMU's `virt` machine generates its own device tree, so the DTBs are not used in this guide; you will need them when you move to a real board.

---

## 4. BusyBox: The Minimal Userland

Next we will build the userland. A Linux kernel doesn't do much on its own; it requires user-space binaries like `ls`, `sh`, and `mount`. BusyBox combines tiny versions of many common UNIX utilities into a single small executable—perfect for embedded systems.

### Clone the Repository

```bash
git clone https://git.busybox.net/busybox
cd busybox
```

### Configure for a Static ARM64 Build

Generate the default configuration (BusyBox has its own configuration system, so no `ARCH` is needed here):

```bash
make defconfig
```

Using a static binary means the BusyBox executable won't rely on shared C libraries at runtime. Edit the hidden `.config` file within the `busybox` directory to ensure dynamic linking is disabled:

```text title="busybox/.config"
CONFIG_STATIC=y
CONFIG_TC=n
```

If the build stops with `'sha1_process_block64_shaNI' undeclared`, also set `CONFIG_SHA1_HWACCEL=n` and `CONFIG_SHA256_HWACCEL=n`: those options use x86-only instructions.

### Build & Install Userland

Compile the BusyBox binary and populate the installation directory:

```bash
make -j$(nproc) \
  ARCH=arm64 \
  CROSS_COMPILE=aarch64-linux-gnu- \
  install
```

Upon successful completion, BusyBox installs all of its utility symlinks into a new directory:
```text
_install/
```

---

## 5. Structuring the Initramfs

The `initramfs` serves as our temporary initial root filesystem. The Linux kernel will load this into RAM during boot and execute the first program it finds.

Change into the BusyBox installation directory and create the essential standard Linux system directories:

```bash
cd _install

mkdir -p \
  proc sys dev etc tmp \
  bin sbin usr/bin usr/sbin
```

> *Tip: Notice that we don't need to populate the `/dev` folder with manual hardware nodes: the kernel provides them through `devtmpfs`, which our `/init` script mounts in step 6.*

---

## 6. The First User Process: `/init`

When the Linux kernel finishes booting, it searches the initramfs for an executable named `/init` to hand over control to user-space. Let's create a minimal script that mounts our virtual filesystems and drops us into a shell.

Create the file:

```bash
vi init
```

Paste the following shell script contents into `init`:

```sh title="init"
#!/bin/sh

echo "Booted into ARM64 initramfs"

mount -t proc none /proc
mount -t sysfs none /sys
mount -t devtmpfs devtmpfs /dev

export PATH=/bin:/sbin:/usr/bin:/usr/sbin

exec /bin/sh
```

Make sure the script is marked as executable, or the kernel will panic when attempting to run it:

```bash
chmod +x init
```

---

## 7. Packaging the Initramfs Archive

The kernel expects the initramfs to be bundled as a compressed `cpio` archive. Run the following command from within the `_install` directory to neatly package the filesystem structure up into a single file named `initramfs.cpio` in your home directory.

```bash
find . -print0 | cpio --null -ov --format=newc > "$HOME/initramfs.cpio"
```

(Optional) You can gzip the archive to save space:

```bash
gzip "$HOME/initramfs.cpio"
```

If you compress it, use `initramfs.cpio.gz` in the QEMU commands below.

---

## 8. Booting the System in QEMU

We now have our kernel (`Image`) and our root filesystem (`initramfs.cpio`). It's time to bring the system to life using QEMU. Run the commands below from the `linux` directory, where `arch/arm64/boot/Image` was built.

The following command launches a headless (`-nographic`) ARM64 virtual machine, simulating a Cortex-A57 processor with 1GB of RAM, and tells the kernel to output logs directly to the serial console (`ttyAMA0`).

```bash
qemu-system-aarch64 \
  -machine virt \
  -cpu cortex-a57 \
  -m 1024M \
  -nographic \
  -kernel arch/arm64/boot/Image \
  -initrd "$HOME/initramfs.cpio" \
  -append "console=ttyAMA0"
```

If everything was built correctly, you should see the Linux kernel boot log fly by, followed by the `"Booted into ARM64 initramfs"` echo statement and an active root shell prompt!

To leave QEMU, press `Ctrl-A`, then `X`.

---

## 9. Advanced: QEMU and Kernel Debugging (GDB)

If you intend to step through kernel initialization code or debug kernel panics, QEMU has built-in support for GDB.

### Start QEMU in Debug Mode

By appending the `-S` (freeze CPU at startup) and `-s` (shorthand for `-gdb tcp::1234`) flags, QEMU will launch the virtual machine but immediately pause execution and wait for a remote GDB connection.

```bash
qemu-system-aarch64 \
  -machine virt \
  -cpu cortex-a57 \
  -m 1024M \
  -nographic \
  -kernel arch/arm64/boot/Image \
  -initrd "$HOME/initramfs.cpio" \
  -append "console=ttyAMA0" \
  -S -s
```

### Connect with GDB

Open a second terminal window. Start the ARM64 cross-architecture GDB debugger and point it at the uncompressed `vmlinux` binary (which contains all the kernel debugging symbols).

```bash
aarch64-linux-gnu-gdb vmlinux
```

Inside the GDB prompt, connect to the QEMU instance on port `1234`, set a breakpoint at the `start_kernel` entry function, and resume execution:

```text title="gdb"
target remote :1234
break start_kernel
continue
```

---

## 10. Compiling C Code for ARM64

Want to write your own custom applications for your new OS? The following command demonstrates how to cross-compile a C file statically for the target ARM64 architecture so that it can execute freely within the QEMU environment without relying on shared object files.

```bash
# Host
aarch64-linux-gnu-gcc -static -O2 repro.c -o repro
```

To run it inside QEMU, copy `repro` into the initramfs (for example `busybox/_install/usr/bin/`), then repeat step 7 and boot again.

---

## Optional Architectural Deep Dives

### 11. BusyBox `init` + `/etc/inittab`

This configuration is only needed if you decide to rely on `/sbin/init` as your primary initialization daemon instead of writing your own `/init` script.

Example `/etc/inittab`:

```text title="/etc/inittab"
::sysinit:/bin/mount -t proc proc /proc
::sysinit:/bin/mount -t sysfs sysfs /sys
::respawn:/bin/sh
::ctrlaltdel:/bin/reboot
```

### 12. Using `initramfs_list.txt`

As an alternative to manually packaging the archive with `cpio`, you can instruct the kernel build system to dynamically generate the initramfs using an instruction text file:

```text title="initramfs_list.txt"
dir /proc 0755 0 0
dir /sys 0755 0 0
file /init init 0755 0 0
```

Point the kernel at the text file (in `menuconfig`: **General setup → Initial RAM filesystem and RAM disk (initramfs/initrd) support → Initramfs source file(s)**, which sets `CONFIG_INITRAMFS_SOURCE`), then rebuild the kernel:

```bash
make -j$(nproc) ARCH=arm64 CROSS_COMPILE=aarch64-linux-gnu- Image
```

### 13. Initramfs + systemd

*Note: This is an advanced workflow and separate architectural track, **not recommended for early learning**.*

Integrating a heavy `systemd` environment requires:
* Dynamic linking compatibility
* Comprehensive `/usr` and `/lib` structures
* `udev` support
* `tmpfs` mounts
* Specific kernel command-line arguments:

  ```text
  init=/lib/systemd/systemd
  ```

---

## Troubleshooting

* **BusyBox build stops with `'sha1_process_block64_shaNI' undeclared`**: set `CONFIG_SHA1_HWACCEL=n` and `CONFIG_SHA256_HWACCEL=n` in `busybox/.config` ([step 4](#4-busybox-the-minimal-userland)).
* **`/dev/null` or other device nodes are missing after boot**: the automount option does not apply to an initramfs, so `/init` must mount devtmpfs itself ([step 6](#6-the-first-user-process-init)).

---

## Summary Checklist

If you are ever troubleshooting your bring-up sequence, make sure you meet these exact requirements:

| Feature | Status | Notes |
| :--- | :--- | :--- |
| **BusyBox (static)** | Required | `CONFIG_STATIC=y` is crucial for missing library avoidance. |
| **devtmpfs** | Required | Provides the `/dev` nodes; `/init` mounts it when booting from an initramfs. |
| **`/init`** | Required | The first script spawned by the kernel. |
| **`/etc/inittab`** | Optional | Only needed if running the `/sbin/init` daemon. |
| **systemd** | Advanced | Requires comprehensive userland library support. |
| **GDB + QEMU** | Recommended | The cleanest way to debug kernel internals. |
