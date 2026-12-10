---
layout: post
title: "Offsec Proving Grounds - Craft Walkthrough"
subtitle: "Intermediate Difficulty"
date: 2025-12-01
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, proving-grounds, windows]
img: ""
image_viewer_on: false
image_lazy_loader_on: false
---

## Overview

**craft** — Windows · Intermediate Difficulty

Attack surface: multiple vulnerability classes.

**local.txt:** `proof.txt flag:`
**proof.txt:** `## To Try`

# Name - 192.168.XX.XX

IP: 
OS:
Web-Technology: 
Apache/2.4.48 (Win64) OpenSSL/1.1.1k PHP/8.0.7
Grayscale v7.0.2 
Grayscale v7.0.2 
Users:
Administrator
thecybergeek
apache
Credentials (any):
![:img](:2025-12-01-craft/Pasted-image-20251129180058.png)
local.txt flag:
proof.txt flag:

## To Try



## Findings



# Recon

## Nmap

```zsh
┌──(kali㉿kali)-[~/offsec/PG/Windows/craft-intermediate]
└─$ nmap -Pn -p- -O -sV -sS -sC -A $ip
Starting Nmap 7.95 ( https://nmap.org ) at 2025-11-29 18:43 EST
Nmap scan report for 192.168.199.169
Host is up (0.071s latency).
Not shown: 65534 filtered tcp ports (no-response)
PORT   STATE SERVICE VERSION
80/tcp open  http    Apache httpd 2.4.48 ((Win64) OpenSSL/1.1.1k PHP/8.0.7)
|_http-title: Craft
|_http-server-header: Apache/2.4.48 (Win64) OpenSSL/1.1.1k PHP/8.0.7
Warning: OSScan results may be unreliable because we could not find at least 1 open and 1 closed port
Device type: general purpose
Running (JUST GUESSING): Microsoft Windows 2019 (92%)
OS CPE: cpe:/o:microsoft:windows_server_2019
Aggressive OS guesses: Windows Server 2019 (92%)
No exact OS matches for host (test conditions non-ideal).
Network Distance: 4 hops

TRACEROUTE (using port 80/tcp)
HOP RTT      ADDRESS
1   70.24 ms 192.168.45.1
2   70.20 ms 192.168.45.254
3   71.47 ms 192.168.251.1
4   71.58 ms 192.168.199.169

OS and Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 160.01 seconds

```

## Web Service Enumeration

![:img](:2025-12-01-craft/Pasted-image-20251129154914.png)

### Nikto

### Wfuzz

#### Files / (web root)

#### Directories / (Web root)


# Other

![:img](:2025-12-01-craft/Pasted-image-20251129154959.png)
```
┌──(kali㉿kali)-[~/offsec/PG/Windows/craft-intermediate]
└─$ gobuster dir -w /usr/share/dirb/wordlists/big.txt -url http://$ip                            
===============================================================
Gobuster v3.8
by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)
===============================================================
[+] Url:                     http://192.168.199.169
[+] Method:                  GET
[+] Threads:                 10
[+] Wordlist:                /usr/share/dirb/wordlists/big.txt
[+] Negative Status codes:   404
[+] User Agent:              gobuster/3.8
[+] Timeout:                 10s
===============================================================
Starting gobuster in directory enumeration mode
===============================================================
/.htaccess            (Status: 403) [Size: 304]
/.htpasswd            (Status: 403) [Size: 304]
/assets               (Status: 301) [Size: 343] [--> http://192.168.199.169/assets/]
/aux                  (Status: 403) [Size: 304]
/cgi-bin/             (Status: 403) [Size: 304]
/com2                 (Status: 403) [Size: 304]
/com1                 (Status: 403) [Size: 304]
/com3                 (Status: 403) [Size: 304]
/com4                 (Status: 403) [Size: 304]
/con                  (Status: 403) [Size: 304]
/css                  (Status: 301) [Size: 340] [--> http://192.168.199.169/css/]
/examples             (Status: 503) [Size: 404]
/js                   (Status: 301) [Size: 339] [--> http://192.168.199.169/js/]
/licenses             (Status: 403) [Size: 423]
/lpt2                 (Status: 403) [Size: 304]
/lpt1                 (Status: 403) [Size: 304]
/nul                  (Status: 403) [Size: 304]
/phpmyadmin           (Status: 403) [Size: 423]
/prn                  (Status: 403) [Size: 304]
/secci�               (Status: 403) [Size: 304]
/server-info          (Status: 403) [Size: 423]
/server-status        (Status: 403) [Size: 423]
/uploads              (Status: 301) [Size: 344] [--> http://192.168.199.169/uploads/]
/webalizer            (Status: 403) [Size: 423]
Progress: 20469 / 20469 (100.00%)
===============================================================
Finished
===============================================================

```

```
┌──(kali㉿kali)-[~/offsec/PG/Windows/craft-intermediate]
└─$ gobuster dir -w /usr/share/seclists/Discovery/Web-Content/raft-large-files.txt -url http://$ip
===============================================================
Gobuster v3.8
by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)
===============================================================
[+] Url:                     http://192.168.199.169
[+] Method:                  GET
[+] Threads:                 10
[+] Wordlist:                /usr/share/seclists/Discovery/Web-Content/raft-large-files.txt
[+] Negative Status codes:   404
[+] User Agent:              gobuster/3.8
[+] Timeout:                 10s
===============================================================
Starting gobuster in directory enumeration mode
===============================================================
/index.php            (Status: 200) [Size: 9635]
/.htaccess            (Status: 403) [Size: 304]
/.                    (Status: 200) [Size: 9635]
/upload.php           (Status: 200) [Size: 537]
/.html                (Status: 403) [Size: 304]
/.htpasswd            (Status: 403) [Size: 304]
/.htm                 (Status: 403) [Size: 304]
/.htpasswds           (Status: 403) [Size: 304]
/.htgroup             (Status: 403) [Size: 304]
/Index.php            (Status: 200) [Size: 9635]
/.htaccess.bak        (Status: 403) [Size: 304]
/.htuser              (Status: 403) [Size: 304]
/.ht                  (Status: 403) [Size: 304]
/.htc                 (Status: 403) [Size: 304]
/.htaccess.old        (Status: 403) [Size: 304]
/.htacess             (Status: 403) [Size: 304]
/index.Php            (Status: 200) [Size: 9635]
/js.                  (Status: 301) [Size: 340] [--> http://192.168.199.169/js./]
Progress: 37050 / 37050 (100.00%)
===============================================================
Finished
===============================================================

```

```
┌──(kali㉿kali)-[~/offsec/PG/Windows/craft-intermediate]
└─$ gobuster dir -w /usr/share/dirb/wordlists/big.txt -url http://$ip -x php -b 403,404
===============================================================
Gobuster v3.8
by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)
===============================================================
[+] Url:                     http://192.168.199.169
[+] Method:                  GET
[+] Threads:                 10
[+] Wordlist:                /usr/share/dirb/wordlists/big.txt
[+] Negative Status codes:   403,404
[+] User Agent:              gobuster/3.8
[+] Extensions:              php
[+] Timeout:                 10s
===============================================================
Starting gobuster in directory enumeration mode
===============================================================
/Index.php            (Status: 200) [Size: 9635]
/assets               (Status: 301) [Size: 343] [--> http://192.168.199.169/assets/]
/css                  (Status: 301) [Size: 340] [--> http://192.168.199.169/css/]
/examples             (Status: 503) [Size: 404]
/index.php            (Status: 200) [Size: 9635]
/js                   (Status: 301) [Size: 339] [--> http://192.168.199.169/js/]
/upload.php           (Status: 200) [Size: 537]
/uploads              (Status: 301) [Size: 344] [--> http://192.168.199.169/uploads/]

```
![:img](:2025-12-01-craft/Pasted-image-20251129155055.png)

![:img](:2025-12-01-craft/Pasted-image-20251129162314.png)

https://github.com/jotyGill/macro-generator/blob/main/macro-generator.py

![:img](:2025-12-01-craft/Pasted-image-20251129171451.png)![:img](:2025-12-01-craft/Pasted-image-20251129171514.png)

![:img](:2025-12-01-craft/Pasted-image-20251129171534.png)![:img](:2025-12-01-craft/Pasted-image-20251129171547.png)
![:img](:2025-12-01-craft/Pasted-image-20251129171559.png)

![:img](:2025-12-01-craft/Pasted-image-20251129172041.png)

![:img](:2025-12-01-craft/Pasted-image-20251129172214.png)

![:img](:2025-12-01-craft/Pasted-image-20251129175633.png)![:img](:2025-12-01-craft/Pasted-image-20251129175812.png)

![:img](:2025-12-01-craft/Pasted-image-20251129180750.png)


![:img](:2025-12-01-craft/Pasted-image-20251129183335.png)

![:img](:2025-12-01-craft/Pasted-image-20251129183855.png)

![:img](:2025-12-01-craft/Pasted-image-20251129193042.png)

https://oscp.adot8.com/cool/client-side-attacks/odt-files