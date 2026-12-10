---
layout: post
title: "Offsec Proving Grounds - Mice Walkthrough"
subtitle: "Intermediate Difficulty"
date: 2026-01-23
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, proving-grounds, windows]
img: ":2026-01-23-mice/Pasted-image-20260123101829.png"
image_viewer_on: true
image_lazy_loader_on: true
---

## Overview

**mice** — Windows · Intermediate Difficulty

Attack surface: multiple vulnerability classes.

**local.txt:** `641a81a6ce11be2fd6609eaf5bf0add6`
**proof.txt:** `## To Try`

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
local.txt flag: 641a81a6ce11be2fd6609eaf5bf0add6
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

┌──(kali㉿kali)-[~]
└─$ rustscan -a $ip --accessible -r 1-65535 --ulimit 5000 -- -A -sC -sV
Automatically increasing ulimit value to 5000.
Open 192.168.107.199:1979
Open 192.168.107.199:1978
Open 192.168.107.199:1980
Open 192.168.107.199:3389
Open 192.168.107.199:7680
Starting Script(s)
Running script "nmap -vvv -p {{port}} -{{ipversion}} {{ip}} -A -sC -sV" on ip 192.168.107.199
Depending on the complexity of the script, results may take some time to appear.
Starting Nmap 7.98 ( https://nmap.org ) at 2026-01-23 13:10 -0500
NSE: Loaded 158 scripts for scanning.
NSE: Script Pre-scanning.
NSE: Starting runlevel 1 (of 3) scan.
Initiating NSE at 13:10
Completed NSE at 13:10, 0.00s elapsed
NSE: Starting runlevel 2 (of 3) scan.
Initiating NSE at 13:10
Completed NSE at 13:10, 0.00s elapsed
NSE: Starting runlevel 3 (of 3) scan.
Initiating NSE at 13:10
Completed NSE at 13:10, 0.00s elapsed
Initiating Ping Scan at 13:10
Scanning 192.168.107.199 [4 ports]
Completed Ping Scan at 13:10, 0.10s elapsed (1 total hosts)
Initiating SYN Stealth Scan at 13:10
Scanning mice (192.168.107.199) [5 ports]
Discovered open port 1978/tcp on 192.168.107.199
Discovered open port 1979/tcp on 192.168.107.199
Discovered open port 3389/tcp on 192.168.107.199
Discovered open port 1980/tcp on 192.168.107.199
Discovered open port 7680/tcp on 192.168.107.199
Completed SYN Stealth Scan at 13:10, 0.10s elapsed (5 total ports)
Initiating Service scan at 13:10
Scanning 5 services on mice (192.168.107.199)
Service scan Timing: About 60.00% done; ETC: 13:11 (0:00:30 remaining)
Completed Service scan at 13:12, 158.28s elapsed (5 services on 1 host)
Initiating OS detection (try #1) against mice (192.168.107.199)
Retrying OS detection (try #2) against mice (192.168.107.199)
Initiating Traceroute at 13:13
Completed Traceroute at 13:13, 0.14s elapsed
Initiating Parallel DNS resolution of 3 hosts. at 13:13
Completed Parallel DNS resolution of 3 hosts. at 13:13, 1.50s elapsed
DNS resolution of 3 IPs took 1.50s. Mode: Async [#: 1, OK: 0, NX: 3, DR: 0, SF: 0, TR: 3, CN: 0]
NSE: Script scanning 192.168.107.199.
NSE: Starting runlevel 1 (of 3) scan.
Initiating NSE at 13:13
Completed NSE at 13:13, 28.67s elapsed
NSE: Starting runlevel 2 (of 3) scan.
Initiating NSE at 13:13
Completed NSE at 13:13, 1.17s elapsed
NSE: Starting runlevel 3 (of 3) scan.
Initiating NSE at 13:13
Completed NSE at 13:13, 0.00s elapsed
Nmap scan report for mice (192.168.107.199)
Host is up, received echo-reply ttl 125 (0.097s latency).
Scanned at 2026-01-23 13:10:17 EST for 194s

PORT     STATE SERVICE        REASON          VERSION
1978/tcp open  remotemouse    syn-ack ttl 125 Emote Remote Mouse
1979/tcp open  unisql-java?   syn-ack ttl 125
1980/tcp open  pearldoc-xact? syn-ack ttl 125
3389/tcp open  ms-wbt-server  syn-ack ttl 125 Microsoft Terminal Services
| ssl-cert: Subject: commonName=Remote-PC
| Issuer: commonName=Remote-PC
| Public Key type: rsa
| Public Key bits: 2048
| Signature Algorithm: sha256WithRSAEncryption
| Not valid before: 2025-12-02T17:03:21
| Not valid after:  2026-06-03T17:03:21
| MD5:     7310 58e1 f474 d80b d8a8 e520 e559 6777
| SHA-1:   2df4 9c88 76bf 01a5 cc77 e8aa 4d4a 7202 50cb 10fb
| SHA-256: a7dc c288 3ca8 f27c 3b71 65e1 99d6 388d 2b80 72af c09c 897c 2e4d 7c3b 0022 9055
| -----BEGIN CERTIFICATE-----
| MIIC1jCCAb6gAwIBAgIQFROsLVy6BKNHDHSD/nhssTANBgkqhkiG9w0BAQsFADAU
| MRIwEAYDVQQDEwlSZW1vdGUtUEMwHhcNMjUxMjAyMTcwMzIxWhcNMjYwNjAzMTcw
| MzIxWjAUMRIwEAYDVQQDEwlSZW1vdGUtUEMwggEiMA0GCSqGSIb3DQEBAQUAA4IB
| DwAwggEKAoIBAQCkTYVZWoxN8QCkX6NiTHxrfdRLCilzcjj1+fmwTVfSmayQ8pac
| l26eajvleOqGHP7NfJFG23vgysLEnp5md14p7eFpFlFEtQNqNXdkl6c2UGyMm1oL
| 8F44vHsgMtqpomXByLiMPPLYE+1mHoMwaUWsxRk5eP7mutF7srKZKUOTzs1xqk8g
| s2AO44Xv2jR7lb7E3kMuZlhPlQ1sr7n484+cD50tzijELlkD2lUjoL+YO9sJr+Mk
| CFtzE/0v+h/hhlv2HTWWnx5dj8HqwelvyE7bgaNW2LWE70bMEBuQV38ZGWEc/Cmo
| jJGvIK7lEgqfMMHa2hsxPv62UvQuTw+6vf1ZAgMBAAGjJDAiMBMGA1UdJQQMMAoG
| CCsGAQUFBwMBMAsGA1UdDwQEAwIEMDANBgkqhkiG9w0BAQsFAAOCAQEAnZPq0xMm
| SNYroE1Z9AoOzblZXIzidV51oSFqRco608uIU73J6oIyiJtCUdQ/nhS7tVrR5wv+
| KtyqC0vXzvteRz87ConEhIV5+dKdpd6UypFMqXGxZX/SAsjPUP091oqJj313hw24
| WVrRYZNJnHE9ay9T7uxq0JxOGxB5Fw6QGsPoaS6GPUkkUkRqW856eAxj7/Or3wvH
| T1f//8TnLhb09f+iIOct6qJChx+Hm3EfsExfPiIfRrIncqPH8rECbC2hqQQoi8mD
| J3eb8NNNlGXH0v6iZgrn90bmPH1xMDKeQCv8sFp0d+cM1JuRwL+MCBNyQtUSUDC6
| I3HhClfooBgNdg==
|_-----END CERTIFICATE-----
| rdp-ntlm-info: 
|   Target_Name: REMOTE-PC
|   NetBIOS_Domain_Name: REMOTE-PC
|   NetBIOS_Computer_Name: REMOTE-PC
|   DNS_Domain_Name: Remote-PC
|   DNS_Computer_Name: Remote-PC
|   Product_Version: 10.0.19041
|_  System_Time: 2026-01-23T18:13:02+00:00
|_ssl-date: 2026-01-23T18:13:30+00:00; 0s from scanner time.
7680/tcp open  pando-pub?     syn-ack ttl 125
Warning: OSScan results may be unreliable because we could not find at least 1 open and 1 closed port
Device type: general purpose
Running (JUST GUESSING): Microsoft Windows 10|2019 (92%)
OS CPE: cpe:/o:microsoft:windows_10 cpe:/o:microsoft:windows_server_2019
OS fingerprint not ideal because: Missing a closed TCP port so results incomplete
Aggressive OS guesses: Microsoft Windows 10 1903 - 21H1 (92%), Microsoft Windows 10 1909 - 2004 (85%), Windows Server 2019 (85%)
No exact OS matches for host (test conditions non-ideal).
TCP/IP fingerprint:
SCAN(V=7.98%E=4%D=1/23%OT=1978%CT=%CU=%PV=Y%DS=4%DC=T%G=N%TM=6973BA4B%P=x86_64-pc-linux-gnu)
SEQ(SP=104%GCD=1%ISR=10E%TI=I%TS=U)
SEQ(SP=FD%GCD=1%ISR=110%TI=I%TS=U)
OPS(O1=M578NW8NNS%O2=M578NW8NNS%O3=M578NW8%O4=M578NW8NNS%O5=M578NW8NNS%O6=M578NNS)
WIN(W1=FFFF%W2=FFFF%W3=FFFF%W4=FFFF%W5=FFFF%W6=FF70)
ECN(R=Y%DF=Y%TG=80%W=FFFF%O=M578NW8NNS%CC=N%Q=)
T1(R=Y%DF=Y%TG=80%S=O%A=S+%F=AS%RD=0%Q=)
T2(R=N)
T3(R=N)
T4(R=N)
U1(R=N)
IE(R=N)

Network Distance: 4 hops
TCP Sequence Prediction: Difficulty=253 (Good luck!)
IP ID Sequence Generation: Incremental
Service Info: OS: Windows; CPE: cpe:/o:microsoft:windows

Host script results:
|_clock-skew: mean: 0s, deviation: 0s, median: 0s

TRACEROUTE (using port 1978/tcp)
HOP RTT       ADDRESS
1   73.61 ms  192.168.45.1
2   73.57 ms  192.168.45.254
3   129.95 ms 192.168.251.1
4   130.04 ms mice (192.168.107.199)

NSE: Script Post-scanning.
NSE: Starting runlevel 1 (of 3) scan.
Initiating NSE at 13:13
Completed NSE at 13:13, 0.00s elapsed
NSE: Starting runlevel 2 (of 3) scan.
Initiating NSE at 13:13
Completed NSE at 13:13, 0.00s elapsed
NSE: Starting runlevel 3 (of 3) scan.
Initiating NSE at 13:13
Completed NSE at 13:13, 0.00s elapsed
Read data files from: /usr/share/nmap
OS and Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 194.66 seconds
           Raw packets sent: 101 (8.752KB) | Rcvd: 34 (1.920KB)


![:img](:2026-01-23-mice/Pasted-image-20260123101829.png)

![:img](:2026-01-23-mice/Pasted-image-20260123103024.png)![:img](:2026-01-23-mice/Pasted-image-20260123103040.png)

![:img](:2026-01-23-mice/Pasted-image-20260123103055.png)

![:img](:2026-01-23-mice/Pasted-image-20260123103151.png)

![:img](:2026-01-23-mice/Pasted-image-20260123103242.png)

https://www.nextofwindows.com/how-to-retrieve-saved-passwords-in-filezilla-on-windows

![:img](:2026-01-23-mice/Pasted-image-20260123114131.png)
![:img](:2026-01-23-mice/Pasted-image-20260123114209.png)

https://www.exploit-db.com/exploits/50047

![:img](:2026-01-23-mice/Pasted-image-20260123115757.png)

1. Open Remote Mouse from the system tray
2. Go to "Settings"
3. Click "Change..." in "Image Transfer Folder" section
4. "Save As" prompt will appear
5. Enter "C:\Windows\System32\cmd.exe" in the address bar
6. A new command prompt is spawned with Administrator privileges

![:img](:2026-01-23-mice/Pasted-image-20260123120443.png)