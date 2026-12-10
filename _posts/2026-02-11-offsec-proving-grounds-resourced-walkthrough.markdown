---
layout: post
title: "Offsec Proving Grounds - Resourced Walkthrough"
subtitle: "Intermediate Difficulty"
date: 2026-02-11
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, proving-grounds, windows]
img: ":2026-02-11-resourced/Pasted-image-20260211161958.png"
image_viewer_on: true
image_lazy_loader_on: true
---

## Overview

**resourced** — Windows · Intermediate Difficulty

Attack surface: multiple vulnerability classes.

**local.txt:** `proof.txt flag:`
**proof.txt:** `## To Try`

# Name - 192.168.XX.XX

IP:
OS:
Web-Technology: 
Users & Credentials (any):

**Linux**
find loot
```
find / -name "local.txt" 2>/dev/null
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
local.txt flag:
proof.txt flag:

## To Try



## Findings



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


### Nikto

### Wfuzz

#### Files / (web root)

#### Directories / (Web root)

# Other# Name - 192.168.XX.XX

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
local.txt flag:
proof.txt flag:

## To Try



## Findings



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


### Nikto

### Wfuzz

#### Files / (web root)

#### Directories / (Web root)

# Other


└─$ nxc smb $ip -u users.txt -p pass.txt --continue-on-success
SMB         192.168.146.175 445    RESOURCEDC       [*] Windows 10 / Server 2019 Build 17763 x64 (name:RESOURCEDC) (domain:resourced.local) (signing:True) (SMBv1:None) (Null Auth:True)
SMB         192.168.146.175 445    RESOURCEDC       [-] resourced.local\Administrator:Account STATUS_LOGON_FAILURE 
SMB         192.168.146.175 445    RESOURCEDC       [-] resourced.local\Guest:Account STATUS_LOGON_FAILURE 
SMB         192.168.146.175 445    RESOURCEDC       [-] resourced.local\krbtgt:Account STATUS_LOGON_FAILURE 
SMB         192.168.146.175 445    RESOURCEDC       [-] resourced.local\M.Mason:Account STATUS_LOGON_FAILURE 
SMB         192.168.146.175 445    RESOURCEDC       [-] resourced.local\K.Keen:Account STATUS_LOGON_FAILURE 
SMB         192.168.146.175 445    RESOURCEDC       [-] resourced.local\L.Livingstone:Account STATUS_LOGON_FAILURE 
SMB         192.168.146.175 445    RESOURCEDC       [-] resourced.local\J.Johnson:Account STATUS_LOGON_FAILURE 

![:img](:2026-02-11-resourced/Pasted-image-20260211161958.png)

```
┌──(kali㉿kali)-[~/…/PG/Windows/resourced/bh]
└─$ bloodhound-python -d $domain -u $user -p $pass -ns $ip -c all 
INFO: BloodHound.py for BloodHound LEGACY (BloodHound 4.2 and 4.3)
INFO: Found AD domain: resourced.local
INFO: Getting TGT for user
WARNING: Failed to get Kerberos TGT. Falling back to NTLM authentication. Error: [Errno Connection error (resourcedc.resourced.local:88)] [Errno -2] Name or service not known
INFO: Connecting to LDAP server: resourcedc.resourced.local
INFO: Found 1 domains
INFO: Found 1 domains in the forest
INFO: Found 1 computers
INFO: Connecting to LDAP server: resourcedc.resourced.local
INFO: Found 14 users
INFO: Found 52 groups
INFO: Found 2 gpos
INFO: Found 1 ous
INFO: Found 19 containers
INFO: Found 0 trusts
INFO: Starting computer enumeration with 10 workers
INFO: Querying computer: ResourceDC.resourced.local
INFO: Done in 00M 14S
```
![:img](:2026-02-11-resourced/Pasted-image-20260211163349.png)

![:img](:2026-02-11-resourced/Pasted-image-20260211163025.png)

![:img](:2026-02-11-resourced/Pasted-image-20260211163903.png)

![:img](:2026-02-11-resourced/Pasted-image-20260211170502.png)

![:img](:2026-02-11-resourced/Pasted-image-20260211170311.png)


![:img](:2026-02-11-resourced/Pasted-image-20260211170753.png)
![:img](:2026-02-11-resourced/Pasted-image-20260211171025.png)
![:img](:2026-02-11-resourced/Pasted-image-20260211171011.png)

![:img](:2026-02-11-resourced/Pasted-image-20260211171834.png)![:img](:2026-02-11-resourced/Pasted-image-20260211171910.png)

![:img](:2026-02-11-resourced/Pasted-image-20260211175108.png)

![:img](:2026-02-11-resourced/Pasted-image-20260211183322.png)