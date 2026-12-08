---
layout: post
title: "Offsec Proving Grounds - Postfish Walkthrough"
subtitle: "Medium Difficulty"
date: 2025-11-30
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, smtp, pop3, email, postfix, privilege-escalation, linux, cve-2021-3560]
img: ":2025-11-30-postfish/Pasted-image-20251130165939.png"
image_viewer_on: true
image_lazy_loader_on: true
---

## Overview

**Challenge/Lab:** Offsec Proving Grounds - Postfish  
**Platform:** OffSec Labs  
**Difficulty:** Medium  
**Status:** ✅ Complete

### Summary

In this walkthrough, we enumerate SMTP and POP3 services to discover valid users and credentials. After gaining access via email services, we escalate privileges by exploiting a Postfix disclaimer script and leveraging CVE-2021-3560 (Polkit vulnerability).

**OS:** Linux (Ubuntu)

**Credentials:**
- User: `brian.more`
- Password: `EternaLSunshinE`

---

## Reconnaissance & Enumeration

### Initial Scan

We begin with a full port scan using `nmap`:

```bash
nmap -Pn -p- -O -sV -sS -sC -A 192.168.209.137
```

**Results:**

```
PORT    STATE SERVICE  VERSION
22/tcp  open  ssh      OpenSSH 8.2p1 Ubuntu 4ubuntu0.1 (Ubuntu Linux; protocol 2.0)
25/tcp  open  smtp     Postfix smtpd
|_smtp-commands: postfish.off, PIPELINING, SIZE 10240000, VRFY, ETRN, STARTTLS, ENHANCEDSTATUSCODES, 8BITMIME, DSN, SMTPUTF8, CHUNKING
80/tcp  open  http     Apache httpd 2.4.41 ((Ubuntu))
|_http-server-header: Apache/2.4.41 (Ubuntu)
110/tcp open  pop3     Dovecot pop3d
|_pop3-capabilities: TOP AUTH-RESP-CODE USER SASL(PLAIN) CAPA UIDL STLS PIPELINING RESP-CODES
143/tcp open  imap     Dovecot imapd (Ubuntu)
993/tcp open  ssl/imap Dovecot imapd (Ubuntu)
995/tcp open  ssl/pop3 Dovecot pop3d
```

**Findings:**
- Port 22 (SSH) - OpenSSH 8.2p1 Ubuntu
- Port 25 (SMTP) - Postfix smtpd
- Port 80 (HTTP) - Apache httpd 2.4.41
- Port 110/995 (POP3) - Dovecot
- Port 143/993 (IMAP) - Dovecot

### Web Service Enumeration

Visiting the website:

![:website-home](:2025-11-30-postfish/Pasted-image-20251130165939.png)

![:website-team](:2025-11-30-postfish/Pasted-image-20251130170137.png)

The website reveals team member names that can be used for user enumeration.

### SMTP/POP3 Enumeration

#### User Enumeration

Using `smtp-user-enum` to enumerate valid users:

```bash
smtp-user-enum -M VRFY -U /usr/share/wordlists/metasploit/unix_users.txt -t 192.168.209.137
```

![:smtp-enum](:2025-11-30-postfish/Pasted-image-20251130175605.png)

Creating a custom wordlist from the website:

```bash
cewl --lowercase http://postfish.off/team.html > users.txt
smtp-user-enum -M VRFY -U users.txt -t postfish.off
```

**Reference:** [POP Port 110/995 Pentesting](https://www.verylazytech.com/network-pentesting/pop-port-110-995)

![:user-discovery](:2025-11-30-postfish/Pasted-image-20251130181235.png)

**Discovered credentials:**
- User: `sales`
- Password: `pass`

![:pop3-access](:2025-11-30-postfish/Pasted-image-20251130182909.png)

---

## Exploitation

### Tools Used

| Tool | Purpose |
|------|---------|
| nmap | Port scanning |
| smtp-user-enum | SMTP user enumeration |
| cewl | Custom wordlist generation |
| POP3 | Email access |
| linpeas | Privilege escalation enumeration |

### Step 1: Accessing Email

Using POP3 to access emails:

![:email-access](:2025-11-30-postfish/Pasted-image-20251201153729.png)

![:email-content](:2025-11-30-postfish/Pasted-image-20251201153839.png)

![:credentials-found](:2025-11-30-postfish/Pasted-image-20251201154119.png)

![:user-credentials](:2025-11-30-postfish/Pasted-image-20251201154203.png)

Through email enumeration, we discover credentials for `brian.more:EternaLSunshinE`.

---

## Post-Exploitation

### Access Achieved

**User:** brian.more → root  
**Privilege Level:** User → Root (via Postfix script + Polkit CVE)

### Privilege Escalation

#### Enumerating SUID Binaries

![:suid-enum](:2025-11-30-postfish/Pasted-image-20251201154523.png)

```
-rwsr-sr-x 1 daemon daemon 55K Nov 12  2018 /usr/bin/at
```

The system is also vulnerable to **CVE-2021-3560** (Polkit vulnerability).

#### Discovering Postfix Disclaimer Script

Enumerating Postfix configuration:

```
/etc/postfix/disclaimer
```

This is a script that automatically adds disclaimers to outgoing emails.

**Reference:** [How to Automatically Add a Disclaimer to Outgoing Emails with Altermime](https://www.howtoforge.com/how-to-automatically-add-a-disclaimer-to-outgoing-emails-with-altermime-postfix-on-debian-squeeze)

![:postfix-script](:2025-11-30-postfish/Pasted-image-20251201155724.png)

![:script-analysis](:2025-11-30-postfish/Pasted-image-20251201160557.png)

![:script-exploitation](:2025-11-30-postfish/Pasted-image-20251201160214.png)

#### Exploiting via Mail Command

![:mail-exploitation](:2025-11-30-postfish/Pasted-image-20251201161626.png)

![:mail-command](:2025-11-30-postfish/Pasted-image-20251201162026.png)

According to [GTFOBins - Mail](https://gtfobins.github.io/gtfobins/mail/):

![:gtfobins-mail](:2025-11-30-postfish/Pasted-image-20251201162007.png)

The mail command can be used to execute arbitrary commands, which combined with the Postfix disclaimer script, can lead to privilege escalation.

---

## Key Findings & Lessons Learned

### What Worked Well
- **SMTP user enumeration** revealed valid usernames
- **Custom wordlist generation** from website content was effective
- **Email access** provided credentials for SSH
- **Postfix script analysis** revealed privilege escalation path
- **Multiple CVEs** provided redundant escalation options

### Challenges Encountered
- **Challenge:** Finding valid credentials for email access
- **Resolution:** Enumerated users via SMTP and accessed emails via POP3

- **Challenge:** Discovering the privilege escalation path
- **Resolution:** Thorough enumeration revealed the Postfix disclaimer script

### Key Takeaways
- Email services (SMTP, POP3, IMAP) can leak sensitive information
- User enumeration via SMTP VRFY is often possible
- Emails may contain credentials and sensitive information
- Postfix disclaimer scripts can be exploited if misconfigured
- The mail command can execute arbitrary commands
- Always enumerate email services thoroughly
- Multiple privilege escalation paths often exist (Postfix script + Polkit CVE)

### Security Recommendations
1. **Disable SMTP VRFY:** Disable the VRFY command to prevent user enumeration
2. **Secure Email Services:** Implement proper authentication and encryption
3. **Script Security:** Audit Postfix and other mail server scripts for vulnerabilities
4. **Credential Management:** Avoid sending credentials via email
5. **Update Software:** Patch systems against known CVEs like Polkit CVE-2021-3560
6. **Principle of Least Privilege:** Restrict script execution permissions
7. **Regular Audits:** Audit email server configurations and scripts

---

## References

- [SMTP User Enumeration](https://book.hacktricks.xyz/network-services-pentesting/pentesting-smtp)
- [POP Port 110/995 Pentesting](https://www.verylazytech.com/network-pentesting/pop-port-110-995)
- [Postfix Disclaimer with Altermime](https://www.howtoforge.com/how-to-automatically-add-a-disclaimer-to-outgoing-emails-with-altermime-postfix-on-debian-squeeze)
- [GTFOBins - Mail](https://gtfobins.github.io/gtfobins/mail/)
- [CVE-2021-3560 - Polkit](https://nvd.nist.gov/vuln/detail/CVE-2021-3560)

---

**Status:** ✅ Complete  
**Last Updated:** 2025-11-30
