---
layout: post
title: "Offsec Proving Grounds - Hunit Walkthrough"
subtitle: "Medium Difficulty"
date: 2025-12-15
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, spring-boot, git, ssh, privilege-escalation, linux]
img: ":2025-12-15-hunit/Pasted-image-20251215121955.png"
image_viewer_on: true
image_lazy_loader_on: true
---

## Overview

**Challenge/Lab:** Offsec Proving Grounds - Hunit  
**Platform:** OffSec Labs  
**Difficulty:** Medium  
**Status:** ✅ Complete

### Summary

In this walkthrough, we exploit a Spring Boot application to discover SSH credentials. After gaining access via SSH, we enumerate a local Git server and leverage Git over SSH to access sensitive repositories and escalate privileges.

**OS:** Linux

---

## Reconnaissance & Enumeration

### Initial Scan

We begin with a full port scan using `rustscan`:

```bash
rustscan -a $ip -r 1-65535 --ulimit 5000 -- -A -sC -sV
```

**Results:**

```
PORT      STATE SERVICE     VERSION
8080/tcp  open  http        Apache Tomcat (language: en)
|_http-title: My Haikus
12445/tcp open  netbios-ssn Samba smbd 4
18030/tcp open  http        Apache httpd 2.4.46 ((Unix))
|_http-title: Whack A Mole!
|_http-server-header: Apache/2.4.46 (Unix)
43022/tcp open  ssh         OpenSSH 8.4 (protocol 2.0)
```

**Findings:**
- Port 8080 (HTTP) - Apache Tomcat running Spring Boot
- Port 12445 (SMB) - Samba smbd 4
- Port 18030 (HTTP) - Apache httpd 2.4.46
- Port 43022 (SSH) - OpenSSH 8.4 (non-standard port)

### Web Service Enumeration - Port 8080

Visiting port 8080, we find a Spring Boot application:

![:springboot-home](:2025-12-15-hunit/Pasted-image-20251215121955.png)

The application displays haikus and appears to be a simple web app.

![:springboot-page](:2025-12-15-hunit/Pasted-image-20251215124441.png)

![:springboot-features](:2025-12-15-hunit/Pasted-image-20251215122649.png)

![:springboot-details](:2025-12-15-hunit/Pasted-image-20251215122633.png)

Exploring Spring Boot actuator endpoints:

![:actuator-endpoints](:2025-12-15-hunit/Pasted-image-20251215125128.png)

![:actuator-info](:2025-12-15-hunit/Pasted-image-20251215125146.png)

![:actuator-env](:2025-12-15-hunit/Pasted-image-20251215125220.png)

![:credentials-found](:2025-12-15-hunit/Pasted-image-20251215125349.png)

![:ssh-credentials](:2025-12-15-hunit/Pasted-image-20251215125545.png)

Through the Spring Boot actuator endpoints, we discover SSH credentials!

![:credential-details](:2025-12-15-hunit/Pasted-image-20251215125719.png)

### Web Service Enumeration - Port 18030

Visiting port 18030:

![:port-18030](:2025-12-15-hunit/Pasted-image-20251215123025.png)

A "Whack A Mole" game application.

![:whack-a-mole](:2025-12-15-hunit/Pasted-image-20251215123536.png)

![:game-interface](:2025-12-15-hunit/Pasted-image-20251215123618.png)

![:game-details](:2025-12-15-hunit/Pasted-image-20251215123836.png)

![:game-features](:2025-12-15-hunit/Pasted-image-20251215123922.png)

---

## Exploitation

### Tools Used

| Tool | Purpose |
|------|---------|
| rustscan | Port scanning |
| Spring Boot actuator | Information disclosure |
| SSH | Remote access |
| Git | Repository enumeration and access |

### Step 1: SSH Access

Using the credentials discovered from the Spring Boot actuator:

```bash
ssh dademola@192.168.124.125 -p 43022
```

**Credentials:**
- Username: `dademola`
- Password: `ExplainSlowQuest110`

![:ssh-login](:2025-12-15-hunit/Pasted-image-20251215130100.png)

**Success!** We have SSH access as the `dademola` user.

---

## Post-Exploitation

### Access Achieved

**User:** dademola → root  
**Privilege Level:** User → Root (via Git server access)

### Privilege Escalation

#### Discovering the Git Server

During enumeration, we discover a local Git server:

![:git-discovery](:2025-12-15-hunit/Pasted-image-20251215131104.png)

![:git-server](:2025-12-15-hunit/Pasted-image-20251215133142.png)

Attempting to clone the repository:

```bash
git clone file:///git-server/
```

**Error:**
```
fatal: could not create work tree dir 'git-server': Permission denied
```

We don't have permission to clone directly.

#### Using Git over SSH

We need to use Git over SSH to access the repository:

![:git-ssh-setup](:2025-12-15-hunit/Pasted-image-20251215140545.png)

![:git-ssh-config](:2025-12-15-hunit/Pasted-image-20251215140752.png)

**Reference:** [CircleCI - Using Specific SSH Key for Git Clone](https://support.circleci.com/hc/en-us/articles/21182136871835-How-to-use-a-Specific-SSH-Key-for-Git-Clone)

![:git-commands](:2025-12-15-hunit/Pasted-image-20251215162115.png)

![:git-ssh-usage](:2025-12-15-hunit/Pasted-image-20251215162130.png)

![:git-clone-ssh](:2025-12-15-hunit/Pasted-image-20251215162147.png)

![:git-access](:2025-12-15-hunit/Pasted-image-20251215162319.png)

**Reference:** [Git Commands Using SSH](https://kashz.gitbook.io/kashz-jewels/tricks/git-commands#git-commands-using-ssh)

![:git-enumeration](:2025-12-15-hunit/Pasted-image-20251215162845.png)

![:git-repository](:2025-12-15-hunit/Pasted-image-20251215163637.png)

Through the Git repository, we can access sensitive files and potentially find credentials or other information leading to privilege escalation.

![:privilege-escalation](:2025-12-15-hunit/Pasted-image-20251215164030.png)

---

## Key Findings & Lessons Learned

### What Worked Well
- **Spring Boot actuator** exposed sensitive credentials
- **Non-standard SSH port** was properly identified during scanning
- **Git server enumeration** revealed additional attack surface
- **Git over SSH** provided access to restricted repositories

### Challenges Encountered
- **Challenge:** Accessing the Git server with permission restrictions
- **Resolution:** Used Git over SSH to clone repositories remotely

- **Challenge:** Understanding how to properly configure Git SSH access
- **Resolution:** Consulted documentation on Git SSH configuration

### Key Takeaways
- Spring Boot actuator endpoints can leak sensitive information
- Always check for exposed actuator endpoints (/actuator, /env, /health, etc.)
- Non-standard ports should be thoroughly investigated
- Git servers can contain sensitive information and credentials
- Git over SSH allows remote repository access
- SSH keys and Git configuration should be properly secured

### Security Recommendations
1. **Disable Actuator Endpoints:** Disable or properly secure Spring Boot actuator endpoints in production
2. **Secure Git Servers:** Implement proper authentication and authorization for Git servers
3. **SSH Hardening:** Use standard ports or properly secure non-standard SSH ports
4. **Credential Management:** Never expose credentials through application endpoints
5. **Repository Security:** Audit Git repositories for sensitive information
6. **Principle of Least Privilege:** Restrict access to Git repositories and SSH
7. **Regular Audits:** Audit application configurations for information disclosure

---

## References

- [Spring Boot Actuator Security](https://docs.spring.io/spring-boot/docs/current/reference/html/actuator.html#actuator.endpoints.security)
- [CircleCI - Using Specific SSH Key for Git Clone](https://support.circleci.com/hc/en-us/articles/21182136871835-How-to-use-a-Specific-SSH-Key-for-Git-Clone)
- [Git Commands Using SSH](https://kashz.gitbook.io/kashz-jewels/tricks/git-commands#git-commands-using-ssh)
- [HackTricks - Git Security](https://book.hacktricks.xyz/network-services-pentesting/pentesting-web/git)

---

**Status:** ✅ Complete  
**Last Updated:** 2025-12-15
