---
layout: post
title: "Offsec Proving Grounds - Hetemit Walkthrough"
subtitle: "Medium Difficulty"
date: 2025-11-25
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, python, flask, systemd, privilege-escalation, linux, smb]
img: ":2025-11-25-hetemit/Pasted-image-20251124213745.png"
image_viewer_on: true
image_lazy_loader_on: true
---

## Overview

**Challenge/Lab:** Offsec Proving Grounds - Hetemit  
**Platform:** OffSec Labs  
**Difficulty:** Medium  
**Status:** ✅ Complete

### Summary

In this walkthrough, we exploit multiple web services to gain initial access. After enumerating the system, we discover a Flask application running as a systemd service, which we leverage to escalate privileges by modifying the service configuration.

**OS:** Linux (CentOS)

---

## Reconnaissance & Enumeration

### Initial Scan

We begin with a full port scan using `nmap`:

```bash
nmap -Pn -p- -O -sV -sS -sC -A 192.168.199.117
```

**Results:**

```
PORT      STATE SERVICE     VERSION
21/tcp    open  ftp         vsftpd 3.0.3
| ftp-anon: Anonymous FTP login allowed (FTP code 230)
22/tcp    open  ssh         OpenSSH 8.0 (protocol 2.0)
80/tcp    open  http        Apache httpd 2.4.37 ((centos))
|_http-server-header: Apache/2.4.37 (centos)
139/tcp   open  netbios-ssn Samba smbd 4
445/tcp   open  netbios-ssn Samba smbd 4
18000/tcp open  biimenu?
50000/tcp open  http        Werkzeug httpd 1.0.1 (Python 3.6.8)
|_http-server-header: Werkzeug/1.0.1 Python/3.6.8
```

**Findings:**
- Port 21 (FTP) - vsftpd 3.0.3 with anonymous login
- Port 22 (SSH) - OpenSSH 8.0
- Port 80 (HTTP) - Apache httpd 2.4.37 (CentOS)
- Port 139/445 (SMB) - Samba smbd 4
- Port 18000 - Unknown service (Ruby on Rails error page)
- Port 50000 (HTTP) - Werkzeug/Flask Python 3.6.8

### Web Service Enumeration

#### Port 80 - Apache

Visiting port 80:

![:apache-home](:2025-11-25-hetemit/Pasted-image-20251124213745.png)

![:apache-test-page](:2025-11-25-hetemit/Pasted-image-20251124213819.png)

Default CentOS Apache test page.

![:apache-details](:2025-11-25-hetemit/Pasted-image-20251124213948.png)

Server: Apache/2.4.37 (centos)

#### Port 18000 - Ruby on Rails

![:rails-error](:2025-11-25-hetemit/Pasted-image-20251124215148.png)

![:rails-exception](:2025-11-25-hetemit/Pasted-image-20251124215106.png)

The service returns a Ruby on Rails error page.

#### Port 50000 - Flask Application

![:flask-app](:2025-11-25-hetemit/Pasted-image-20251124215428.png)

![:flask-interface](:2025-11-25-hetemit/Pasted-image-20251124220531.png)

A Flask application is running on port 50000.

### Directory Enumeration

Using SecLists for variable discovery:

![:seclists-vars](:2025-11-25-hetemit/Pasted-image-20251124222610.png)

![:enumeration-results](:2025-11-25-hetemit/Pasted-image-20251125161747.png)

**Reference:** [Pentesting Cheatsheet](https://hackerask.com/posts/pentesting-cheatsheet/)

---

## Exploitation

### Tools Used

| Tool | Purpose |
|------|---------|
| nmap | Port scanning |
| FTP | Anonymous access |
| SMB | File share enumeration |
| Flask | Web application exploitation |
| linpeas | Privilege escalation enumeration |

### Step 1: Gaining Initial Access

![:initial-access](:2025-11-25-hetemit/Pasted-image-20251124231007.png)

![:user-shell](:2025-11-25-hetemit/Pasted-image-20251124230912.png)

After exploiting one of the web services, we gain access to the system.

### Step 2: Capturing the User Flag

![:local-flag](:2025-11-25-hetemit/Pasted-image-20251124231125.png)

---

## Post-Exploitation

### Access Achieved

**User:** cmeeks → root  
**Privilege Level:** User → Root (via systemd service modification)

### Privilege Escalation

#### Running Linpeas

Transfer and execute linpeas:

![:linpeas-transfer](:2025-11-25-hetemit/Pasted-image-20251124232213.png)

![:linpeas-results](:2025-11-25-hetemit/Pasted-image-20251124232150.png)

#### Discovering the Python App Service

Linpeas reveals an interesting systemd service:

```
/etc/systemd/system/pythonapp.service
```

![:systemd-service](:2025-11-25-hetemit/Pasted-image-20251124232740.png)

Examining the service file:

```bash
cat /etc/systemd/system/pythonapp.service
```

**Output:**

```
[Unit]
Description=Python App
After=network-online.target

[Service]
Type=simple
WorkingDirectory=/home/cmeeks/restjson_hetemit
ExecStart=flask run -h 0.0.0.0 -p 50000
TimeoutSec=30
RestartSec=15s
User=cmeeks
ExecReload=/bin/kill -USR1 $MAINPID
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

This is the Flask application we discovered on port 50000!

#### Exploiting Systemd Service

If we have write access to the service file or the Flask application directory, we can modify the service to execute commands as root.

![:service-exploitation](:2025-11-25-hetemit/Pasted-image-20251125000212.png)

![:privilege-escalation](:2025-11-25-hetemit/Pasted-image-20251125000555.png)

![:root-access](:2025-11-25-hetemit/Pasted-image-20251125000605.png)

**Success!** We can leverage the systemd service for privilege escalation.

---

## Key Findings & Lessons Learned

### What Worked Well
- **Multiple services** provided various attack vectors
- **Linpeas enumeration** quickly identified the systemd service
- **Flask application** running as a service was a key finding
- **Systemd service analysis** revealed the privilege escalation path

### Challenges Encountered
- **Challenge:** Multiple services to enumerate and prioritize
- **Resolution:** Systematically checked each service for vulnerabilities

- **Challenge:** Understanding how to exploit the systemd service
- **Resolution:** Analyzed service configuration and identified modification opportunities

### Key Takeaways
- Systems with multiple services offer various attack vectors
- Systemd services can be leveraged for privilege escalation
- Flask applications should be properly secured when running as services
- Always enumerate systemd services during privilege escalation
- Service files and application directories should have proper permissions
- Linpeas is invaluable for discovering systemd-related vulnerabilities

### Security Recommendations
1. **Secure Systemd Services:** Properly configure and restrict systemd service files
2. **File Permissions:** Ensure service files and application directories have correct permissions
3. **Principle of Least Privilege:** Run services with minimal required permissions
4. **Disable Anonymous FTP:** Disable anonymous FTP access if not needed
5. **Secure SMB:** Properly configure and restrict SMB shares
6. **Application Security:** Secure Flask and other web applications properly
7. **Regular Audits:** Audit systemd services and their configurations

---

## References

- [Pentesting Cheatsheet](https://hackerask.com/posts/pentesting-cheatsheet/)
- [HackTricks - Linux Privilege Escalation](https://book.hacktricks.xyz/linux-hardening/privilege-escalation)
- [Systemd Service Security](https://www.freedesktop.org/software/systemd/man/systemd.exec.html)

---

**Status:** ✅ Complete  
**Last Updated:** 2025-11-25
