---
layout: post
title: "Offsec Proving Grounds - Gaara Walkthrough"
subtitle: "Easy Difficulty"
date: 2026-11-15
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, proving-grounds, linux, steganography, steghide, stegseek, hydra]
img: ":2026-11-15-gaara/thumbnail.png"
image_viewer_on: true
image_lazy_loader_on: true
---

## Overview

Gaara is an easy-difficulty Linux machine on OffSec Proving Grounds. The box leans into its Naruto theming throughout — from the directory names to the credentials — and delivers a satisfying chain of web enumeration, steganography, password brute-forcing, and a classic SUID binary privilege escalation. One of the more memorable moments is a deliberate red herring: steghide yields credentials that look valid but do not actually work, nudging you toward brute-forcing SSH instead.

**Target IP:** 192.168.131.142

**Key techniques:** passive web enumeration, directory brute-forcing, steganography extraction, base58 decoding, Hydra SSH brute-force, linPEAS, GDB SUID via GTFOBins.

---

## Reconnaissance

### Port Scan

The first step is a full-range port scan. I use rustscan to sweep all 65535 ports quickly before handing interesting ports off to Nmap for service and script detection.

```bash
rustscan -a $ip --accessible -r 1-65535 --ulimit 5000 -- -A -sC -sV
```

The scan returned two open ports:

| Port | Service | Version                  |
|------|---------|--------------------------|
| 22   | SSH     | OpenSSH 7.9p1 (Debian)   |
| 80   | HTTP    | Apache 2.4.38 (Debian)   |

A minimal attack surface. With no other services exposed, the web server on port 80 is the logical entry point.

---

## Enumeration

### Web Enumeration

Navigating to `http://192.168.131.142` served a plain page displaying a JPEG image — `gaara.jpg` — with nothing else visible in the page source worth noting immediately. The image itself is a thematic nod to the Gaara character from the Naruto series, which turns out to be foreshadowing for the steganography step.

Directory brute-forcing with gobuster uncovered several hidden paths:

```bash
gobuster dir -u http://192.168.131.142 \
  -w /usr/share/wordlists/dirb/common.txt \
  -x php,txt \
  -t 5
```

Three interesting endpoints surfaced: `/Kazekage`, `/iamGaara`, and `/Temari`. All are character or title references from the same series, consistent with the box's theming.

The most valuable of these was `/iamGaara`. The page renders a block of narrative text, and buried inside a sentence about a fight scene is a seemingly random string:

```text
"provoking an enraged Gaara f1MgN9mTf9SNbzRygcU into breaking Lee's arm"
```

The string `f1MgN9mTf9SNbzRygcU` is out of place in natural prose. Given the JPEG sitting on the root page, this reads immediately as a steghide passphrase.

### Steganography Extraction

Download the image and attempt extraction using the string as a passphrase:

```bash
wget http://192.168.131.142/gaara.jpg
steghide extract -sf gaara.jpg -p f1MgN9mTf9SNbzRygcU
```

Steghide succeeds and writes out a file containing what appears to be encoded data. Decoding the contents from base58 yields:

```text
gaara:ismyname
```

This looks like a username and password pair — and it is, structurally. The username `gaara` matches the box name and the likely system account. At this point the natural instinct is to try it over SSH:

```bash
ssh gaara@192.168.131.142
# password: ismyname
```

It fails. Authentication is refused.

**This is the red herring.** The steghide output is intentionally misleading. The credential `gaara:ismyname` is not valid for SSH login. The box is nudging you toward the next step: brute-forcing the real password rather than trusting the steganographic output. It is worth calling out explicitly because it is easy to spend time second-guessing the decoding step or hunting for other encodings when the answer is simply that the password is different from what steghide produced.

### SSH Brute-Force with Hydra

With a confirmed username (`gaara`) and a failed steghide credential, brute-forcing the SSH password against the rockyou wordlist is the natural next move. The `-t 4` flag limits concurrent tasks to stay within the lab's rate tolerance:

```bash
hydra -l gaara -P /usr/share/wordlists/rockyou.txt \
  ssh://192.168.131.142 -t 4
```

Hydra finds the password within the wordlist:

```text
[22][ssh] host: 192.168.131.142   login: gaara   password: iloveyou2
```

---

## Initial Foothold

With valid credentials in hand, SSH access is straightforward:

```bash
ssh gaara@192.168.131.142
# password: iloveyou2
```

This drops a shell as the `gaara` user. The `local.txt` flag is in the home directory. From here the focus shifts to privilege escalation.

---

## Privilege Escalation

### Enumeration with linPEAS

After landing the shell, running linPEAS gives a comprehensive picture of the system's misconfigurations. The most glaring finding is a SUID bit set on `/usr/bin/gdb`:

```text
-rwsr-sr-x 1 root root ... /usr/bin/gdb
```

GDB with the SUID bit set is a well-documented GTFOBins escalation path. The binary runs as root, and GDB's embedded Python interpreter can be used to call `os.setuid(0)` before spawning a shell — effectively granting a root shell without needing a password or exploit.

### GDB SUID → Root via GTFOBins

```bash
gdb -nx \
  -ex 'python import os; os.setuid(0)' \
  -ex '!/bin/sh' \
  -ex quit
```

Breaking down the flags:

- `-nx` suppresses GDB's default initialization files, keeping the environment clean.
- `-ex 'python import os; os.setuid(0)'` uses GDB's built-in Python to call `setuid(0)`, promoting the effective UID to root while the binary is running under the SUID context.
- `-ex '!/bin/sh'` uses GDB's shell escape to drop into `/bin/sh`, which now runs with root privileges.
- `-ex quit` is included for cleanup but the shell spawns before it executes.

Running `whoami` inside the spawned shell confirms root access.

---

## Proof

```bash
hostname && whoami && ip a
```

The `proof.txt` file is readable at `/root/proof.txt`.

---

## What I Learned

**Treat steganographic output as a lead, not a guarantee.** The `gaara:ismyname` credential extracted from the JPEG is a deliberate dead end. When a steg payload produces something that looks like credentials but does not work, the right move is to pivot — in this case to brute-forcing with the confirmed username — rather than to assume the decoding step is wrong.

**Base58 is worth recognizing on sight.** The character set (alphanumeric, no `0`, `O`, `I`, `l`) is distinct enough that experienced testers can spot it quickly. Having a mental checklist of common encodings (base64, base32, base58, hex) speeds up the analysis loop.

**GDB as a SUID binary is a critical misconfiguration.** Debuggers with SUID bits are rarely intentional in production environments, but they appear in CTF-style labs because they illustrate a broader class of risk: any program that can execute arbitrary code and runs with elevated privileges can be weaponized. The GTFOBins entry for GDB covers several escalation methods; the Python `setuid` path is clean and reliable.

**linPEAS remains the fastest path to SUID enumeration.** A manual `find / -perm -4000 -type f 2>/dev/null` would surface the same result, but linPEAS color-codes high-interest findings and cross-references them against known escalation paths, which accelerates triage significantly.

---

## References

- [GTFOBins — GDB](https://gtfobins.github.io/gtfobins/gdb/)
- [steghide documentation](http://steghide.sourceforge.net/documentation.php)
- [Hydra usage guide](https://github.com/vanhauser-thc/thc-hydra)
- [linPEAS](https://github.com/carlospolop/PEASS-ng/tree/master/linPEAS)
- [Base58 encoding reference](https://en.bitcoin.it/wiki/Base58Check_encoding)
