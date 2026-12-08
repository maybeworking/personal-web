---
layout: post
title: "Offsec Proving Grounds - Fired Walkthrough"
subtitle: "Intermediate Difficulty"
date: 2025-12-30
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, proving-grounds, linux, openfire, cve-2023-32315, path-traversal, rce, cred-in-logs]
img: ":2025-12-30-fired/Pasted-image-20251230161736.png"
image_viewer_on: true
image_lazy_loader_on: true
---

IP: 192.168.179.96
Kali: 192.168.45.x

local.txt flag: 6015dc51efd9fa444de9173dbb7b684a
proof.txt flag: (obtained)

## Vulnerabilities

| Vulnerability | Service | Impact |
|--------------|---------|--------|
| Openfire 4.7.3 auth bypass via path traversal (CVE-2023-32315) | HTTP port 9090 | Unauthenticated admin user creation |
| Openfire plugin upload | Admin console (authenticated) | RCE as `openfire` service account |
| Cleartext SMTP credential in embedded HSQLDB log | Local filesystem | `su root` |

## Findings

**Attack chain:**

1. Nmap → ports 22 (SSH), 9090 (HTTP/Openfire admin console), 9091 (HTTPS)
2. Openfire login page footer → version 4.7.3
3. searchsploit/CVE-2023-32315 → path traversal in setup wizard bypasses auth filter → creates admin user
4. Admin console → upload `openfire-management-tool-plugin.jar` → Server Settings → Management Tool → password `123` → command execution as `openfire`
5. `cat /var/lib/openfire/embedded-db/openfire.log | grep smtp` → `root:OpenFireAtEveryone` in plaintext
6. `su root` with SMTP password → root

---

# Recon

## Port Scan

| Port | Service | Version |
|------|---------|---------|
| 22 | SSH | OpenSSH 8.2p1 Ubuntu |
| 9090 | HTTP | Openfire Admin Console |
| 9091 | HTTPS | Openfire Admin Console (TLS) |

```bash
nmap -sV -sC -p- 192.168.179.96
```

---

## Enumeration

### Openfire Admin Console

Port 9090 serves the Openfire web admin interface. The login page footer immediately reveals the version.

![:openfire-home](:2025-12-30-fired/Pasted-image-20251230161736.png)

![:openfire-version](:2025-12-30-fired/Pasted-image-20251230161739.png)

**Version:** Openfire 4.7.3 — a well-known CVE target. Checking for public exploits:

![:cve-research](:2025-12-30-fired/Pasted-image-20251230161814.png)

CVE-2023-32315 is an authentication bypass via path traversal in Openfire's setup wizard, affecting versions < 4.7.5.

---

## Initial Foothold

### CVE-2023-32315 → Admin User Creation → Plugin RCE

**Why it works:** The Openfire setup wizard (`/setup/`) is supposed to be inaccessible on an already-configured server. The servlet filter blocking it can be bypassed using Unicode-encoded path traversal sequences like `%u002e%u002e` (representing `..`). This lets an unauthenticated attacker reach `user-create.jsp` — which only requires a valid CSRF token (extracted from the initial request), not an existing admin session.

```bash
git clone https://github.com/miko550/CVE-2023-32315
cd CVE-2023-32315
pip3 install -r requirements.txt --break-system-packages
python3 CVE-2023-32315.py -t http://192.168.179.96:9090
```

![:clone-exploit](:2025-12-30-fired/Pasted-image-20251230162024.png)

![:exploit-running](:2025-12-30-fired/Pasted-image-20251230162050.png)

```
[..] Checking target: http://192.168.179.96:9090
Successfully retrieved JSESSIONID: node0...
User added successfully: username: nf3y7f  password: qiiowo
```

Log in with the generated credentials:

![:admin-login](:2025-12-30-fired/Pasted-image-20251230162455.png)

![:admin-dashboard](:2025-12-30-fired/Pasted-image-20251230162517.png)

#### Plugin Upload → RCE

**Why it works:** Openfire's plugin system is designed for extensibility — admins can load new functionality at runtime. The `openfire-management-tool-plugin.jar` from the exploit repo wraps `Runtime.exec()` in a web form. It's effectively a built-in webshell with a default PIN of `123` that can't be changed through the standard UI.

Navigate to **Plugins** tab and upload `openfire-management-tool-plugin.jar`:

![:plugins-tab](:2025-12-30-fired/Pasted-image-20251230162553.png)

![:plugin-upload](:2025-12-30-fired/Pasted-image-20251230162607.png)

![:plugin-uploaded](:2025-12-30-fired/Pasted-image-20251230162609.png)

Navigate to **Server → Server Settings → Management Tool**, enter password `123`:

![:management-tool](:2025-12-30-fired/Pasted-image-20251230162638.png)

![:management-login](:2025-12-30-fired/Pasted-image-20251230162954.png)

Select **System Command**:

![:system-command](:2025-12-30-fired/Pasted-image-20251230163050.png)

![:rce-confirmed](:2025-12-30-fired/Pasted-image-20251230163717.png)

```
uid=114(openfire) gid=118(openfire) groups=118(openfire)
```

Shell as `openfire`. Local flag in `/home/openfire/local.txt`.

---

## Privilege Escalation

### Embedded HSQLDB Log → Cleartext Root Credential

**Why it works:** Openfire uses an embedded HSQLDB database by default. Its transaction log (`openfire.log`) records every SQL `INSERT` statement in plaintext. When an admin configures SMTP settings through the web UI, that value gets written to the database as a plain `INSERT` — not hashed or encrypted. Anyone with read access to the log file (the `openfire` service account has it) can extract those values directly.

```bash
ls /var/lib/openfire/embedded-db/
# openfire.log  openfire.script  openfire.properties ...
```

![:database-location](:2025-12-30-fired/Pasted-image-20251230172639.png)

![:database-files](:2025-12-30-fired/Pasted-image-20251230172721.png)

```bash
cat /var/lib/openfire/embedded-db/openfire.log | grep smtp
```

![:grep-smtp](:2025-12-30-fired/Pasted-image-20251230172947.png)

```
INSERT INTO OFPROPERTY VALUES('mail.smtp.username','root',0,NULL)
INSERT INTO OFPROPERTY VALUES('mail.smtp.password','OpenFireAtEveryone',0,NULL)
```

![:password-found](:2025-12-30-fired/Pasted-image-20251230173001.png)

Root password in cleartext: `OpenFireAtEveryone`. Password reused on the OS root account.

```bash
python3 -c 'import pty; pty.spawn("/bin/bash")'
su root
# Password: OpenFireAtEveryone
```

```bash
hostname && whoami && cat /root/proof.txt && ip a
```

---

## What I Learned

Openfire installations get overlooked because XMPP isn't a first-scan priority — but the admin console on 9090 gives it away immediately, and CVE-2023-32315 is a one-request unauthenticated compromise. Worth looking for whenever you see Openfire < 4.7.5.

The bigger lesson is the embedded database log pattern. Any Java application using an embedded HSQLDB (Openfire, some older Jenkins installs, various standalone apps) records every INSERT in plaintext in its `.log` file. Anything an admin types into a web UI — SMTP passwords, API keys, integration credentials — ends up persisted there. `grep -i password *.log` on application database directories is a cheap check that pays off.

The initial SMTP hash in the email settings UI was a dead end (couldn't crack it), but that sent me to enumerate the filesystem more carefully, which led to the actual log file. When a hash doesn't crack, look for the plaintext source.
