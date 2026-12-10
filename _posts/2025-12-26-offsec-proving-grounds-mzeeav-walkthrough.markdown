---
layout: post
title: "Offsec Proving Grounds - Mzeeav Walkthrough"
subtitle: "Intermediate Difficulty"
date: 2025-12-26
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, proving-grounds, linux]
img: ":2025-12-26-mzeeav/Pasted-image-20251226174353.png"
image_viewer_on: true
image_lazy_loader_on: true
---

## Overview

**mzeeav** — Linux · Intermediate Difficulty

Attack surface: multiple vulnerability classes.

**local.txt:** `4a24604b8633ebcf84bcb70ede52ba80`
**proof.txt:** `e50f46b2ef09d8da3e0002de5bf491e1`

# Name - 192.168.XX.XX

IP:
OS:
Web-Technology: 
Users & Credentials (any):

**Linux**
find loot
```
find . -type -f -name "*.txt"
```
```
hostname && whoami && cat /root/proof.txt && ip a
```
**Windows**
find loot
```
for /R ".\" %A in (*.txt) do echo %~fA %~zA) | findstr /v"echo
```
```
hostname && whoami.exe && type C:\Users\Administrator\Desktop\proof.txt && ipconfig
```
```
hostname; whoami; Get-Content C:\Users\Administrator\Desktop\proof.txt; Get-FileHash C:\Users\Administrator\Desktop\proof.txt -Algorithm MD5; ipconfig
```
local.txt flag: 4a24604b8633ebcf84bcb70ede52ba80
proof.txt flag: e50f46b2ef09d8da3e0002de5bf491e1
## To Try



## Findings
https://github.com/swisskyrepo/PayloadsAllTheThings/blob/master/Upload%20Insecure%20Files/README.md
![:img](:2025-12-26-mzeeav/Pasted-image-20251226183318.png)

https://github.com/swisskyrepo/PayloadsAllTheThings/blob/master/Upload%20Insecure%20Files/README.md#upload-tricks


# Recon

## Nmap
```bash
rustscan -a $ip --accessible -r 1-65535 --ulimit 5000 -- -A -sC -sV
```
```
feroxbuster -u http://$ip -C 403 404 405 503 -x php,txt,json,docx,html -t 5 -r -q
```
```
grep -nir "" /usr/share/wordlists/seclists
```
## Web Service Enumeration
![:img](:2025-12-26-mzeeav/Pasted-image-20251226180758.png)

### Nikto

### Wfuzz

#### Files / (web root)

#### Directories / (Web root)

# Other

![:img](:2025-12-26-mzeeav/Pasted-image-20251226174353.png)![:img](:2025-12-26-mzeeav/Pasted-image-20251226174730.png)

![:img](:2025-12-26-mzeeav/Pasted-image-20251226174821.png)
![:img](:2025-12-26-mzeeav/Pasted-image-20251226174900.png)
![:img](:2025-12-26-mzeeav/Pasted-image-20251226174910.png)

![:img](:2025-12-26-mzeeav/Pasted-image-20251226182620.png)

![:img](:2025-12-26-mzeeav/Pasted-image-20251226174942.png)
![:img](:2025-12-26-mzeeav/Pasted-image-20251226180055.png)
![:img](:2025-12-26-mzeeav/Pasted-image-20251226175417.png)

![:img](:2025-12-26-mzeeav/Pasted-image-20251226175524.png)

![:img](:2025-12-26-mzeeav/Pasted-image-20251226180135.png)

![:img](:2025-12-26-mzeeav/Pasted-image-20251226175808.png)![:img](:2025-12-26-mzeeav/Pasted-image-20251226175841.png)



![:img](:2025-12-26-mzeeav/Pasted-image-20251226180425.png)
![:img](:2025-12-26-mzeeav/Pasted-image-20251226180400.png)

![:img](:2025-12-26-mzeeav/Pasted-image-20251226180459.png)

![:img](:2025-12-26-mzeeav/Pasted-image-20251226180653.png)


![:img](:2025-12-26-mzeeav/Pasted-image-20251226181135.png)
https://gtfobins.github.io/gtfobins/find/
![:img](:2025-12-26-mzeeav/Pasted-image-20251226181509.png)

```
 /opt/fileS . -exec /bin/sh -p \; -quit
```
![:img](:2025-12-26-mzeeav/Pasted-image-20251226181451.png)
![:img](:2025-12-26-mzeeav/Pasted-image-20251226181409.png)

