---
layout: post
title: "Offsec Proving Grounds - Peppo Walkthrough"
subtitle: "Medium Difficulty"
date: 2025-12-13
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, redmine, docker, privilege-escalation, linux, postgresql]
img: ":2025-12-13-peppo/Pasted-image-20251213113606.png"
image_viewer_on: true
image_lazy_loader_on: true
---

## Overview

**Challenge/Lab:** Offsec Proving Grounds - Peppo  
**Platform:** OffSec Labs  
**Difficulty:** Medium  
**Status:** ✅ Complete

### Summary

In this walkthrough, we exploit a Redmine instance with default credentials to gain initial access. After enumerating the system, we discover the eleanor user has access to Docker, which we leverage to mount the host filesystem and escape to root.

**OS:** Linux (Debian)

---

## Reconnaissance & Enumeration

### Initial Scan

We begin with a full port scan using `rustscan`:

```bash
rustscan -a $ip -r 1-65535 --ulimit 5000 -- -A -sC -sV
```

**Results:**

```
PORT      STATE SERVICE           VERSION
22/tcp    open  ssh               OpenSSH 7.4p1 Debian 10+deb9u7 (protocol 2.0)
113/tcp   open  ident             FreeBSD identd
5432/tcp  open  postgresql        PostgreSQL DB 9.6.0 or later
8080/tcp  open  http              WEBrick httpd 1.4.2 (Ruby 2.6.6)
|_http-title: Redmine
| http-robots.txt: 4 disallowed entries 
|_/issues/gantt /issues/calendar /activity /search
10000/tcp open  snet-sensor-mgmt?
|_auth-owners: eleanor
```

**Findings:**
- Port 22 (SSH) - OpenSSH 7.4p1 Debian
- Port 113 (Ident) - FreeBSD identd
- Port 5432 (PostgreSQL) - PostgreSQL DB 9.6.0+
- Port 8080 (HTTP) - WEBrick/Redmine
- Port 10000 - Custom service (owned by eleanor user)

### Web Service Enumeration

Visiting port 8080, we find a Redmine instance:

![:redmine-home](:2025-12-13-peppo/Pasted-image-20251213113606.png)

Redmine is a flexible project management web application written in Ruby on Rails.

Testing default credentials `admin:admin`:

![:login-attempt](:2025-12-13-peppo/Pasted-image-20251213113713.png)

The default credentials don't work. Let's try `admin:admin123`:

![:login-success](:2025-12-13-peppo/Pasted-image-20251213113814.png)

**Success!** We can log in with `admin:admin123`.

![:redmine-dashboard](:2025-12-13-peppo/Pasted-image-20251213114431.png)

![:redmine-projects](:2025-12-13-peppo/Pasted-image-20251213114450.png)

![:redmine-admin](:2025-12-13-peppo/Pasted-image-20251213115356.png)

---

## Vulnerability Analysis

### Vulnerability Identified

**Type:** Default/Weak Credentials + Docker Privilege Escalation  
**Severity:** Critical

The Redmine instance uses weak credentials, and the system has Docker installed with a user in the docker group, allowing container escape to root.

---

## Exploitation

### Tools Used

| Tool | Purpose |
|------|---------|
| rustscan | Port scanning |
| Redmine | Initial access via weak credentials |
| Docker | Privilege escalation via container escape |

### Step 1: Gaining Initial Access

After logging into Redmine with `admin:admin123`, we explore the application for potential exploitation vectors.

![:redmine-exploration](:2025-12-13-peppo/Pasted-image-20251213121845.png)

![:redmine-features](:2025-12-13-peppo/Pasted-image-20251213123217.png)

Through Redmine, we can potentially find credentials or other information that leads to system access.

![:system-access](:2025-12-13-peppo/Pasted-image-20251213130511.png)

---

## Post-Exploitation

### Access Achieved

**User:** eleanor → root  
**Privilege Level:** User → Root (via Docker escape)

### Privilege Escalation

#### Discovering Docker Access

During enumeration, we discover that the `eleanor` user has access to Docker:

![:docker-check](:2025-12-13-peppo/Pasted-image-20251213131411.png)

![:docker-group](:2025-12-13-peppo/Pasted-image-20251213131451.png)

![:docker-ps](:2025-12-13-peppo/Pasted-image-20251213131552.png)

According to [GTFOBins - Docker](https://gtfobins.github.io/gtfobins/docker/):

![:gtfobins-docker](:2025-12-13-peppo/Pasted-image-20251213134348.png)

Users in the docker group can escalate to root by mounting the host filesystem.

#### Exploiting Docker for Root Access

**Reference:** [Docker Privilege Escalation](https://flast101.github.io/docker-privesc/)

![:docker-privesc](:2025-12-13-peppo/Pasted-image-20251213134443.png)

Execute the Docker escape:

```bash
docker run -v /:/mnt --rm -it alpine chroot /mnt sh
```

![:docker-command](:2025-12-13-peppo/Pasted-image-20251213134530.png)

This command:
1. Runs an Alpine Linux container
2. Mounts the host root filesystem (`/`) to `/mnt` in the container
3. Uses `chroot` to change root to the mounted host filesystem
4. Spawns a shell with root privileges on the host

![:root-shell](:2025-12-13-peppo/Pasted-image-20251213134619.png)

**Success!** We now have root access to the host system!

---

## Key Findings & Lessons Learned

### What Worked Well
- **Weak credentials** provided immediate access to Redmine
- **Docker group membership** was quickly identified during enumeration
- **GTFOBins** provided the exact command needed for Docker escape
- **Container escape** was straightforward once Docker access was confirmed

### Challenges Encountered
- **Challenge:** Finding the initial access vector beyond Redmine
- **Resolution:** Enumerated system users and discovered Docker access

- **Challenge:** Understanding Docker privilege escalation
- **Resolution:** Consulted GTFOBins and Docker privilege escalation guides

### Key Takeaways
- Default and weak credentials remain a common vulnerability
- Users in the docker group have effective root access
- Docker can be used to mount and access the entire host filesystem
- Container technologies require careful permission management
- Always check for docker group membership during privilege escalation
- GTFOBins is an invaluable resource for privilege escalation techniques

### Security Recommendations
1. **Strong Passwords:** Use strong, unique passwords for all accounts
2. **Change Default Credentials:** Immediately change default credentials on all applications
3. **Restrict Docker Access:** Carefully manage docker group membership
4. **Docker Security:** Consider using rootless Docker or other security measures
5. **Principle of Least Privilege:** Users should only have the minimum permissions necessary
6. **Regular Audits:** Audit group memberships and privileged access regularly
7. **Container Security:** Implement proper container security policies and restrictions

---

## References

- [Redmine Official Website](https://www.redmine.org/)
- [GTFOBins - Docker](https://gtfobins.github.io/gtfobins/docker/)
- [Docker Privilege Escalation](https://flast101.github.io/docker-privesc/)
- [HackTricks - Docker Security](https://book.hacktricks.xyz/linux-hardening/privilege-escalation/docker-security)

---

**Status:** ✅ Complete  
**Last Updated:** 2025-12-13
