---
layout: post
title: "Offsec Proving Grounds - Internal Walkthrough"
subtitle: "Intermediate Difficulty"
date: 2025-12-01
author: "May Azcarraga"
categories: [security, penetration-testing]
tags: [offsec, proving-grounds, linux]
img: ""
image_viewer_on: false
image_lazy_loader_on: false
---

## Overview

**internal** — Linux · Intermediate Difficulty

Attack surface: multiple vulnerability classes.

**local.txt:** *(not recorded)*
**proof.txt:** *(obtained)*

```──(kali㉿kali)-[~/offsec/PG/ZenPhoto]
└─$ nmap -Pn -p- -O -sV -sS -sC -A $ip
Starting Nmap 7.95 ( https://nmap.org ) at 2025-11-26 15:23 EST
Nmap scan report for internal (192.168.170.40)
Host is up (0.070s latency).
Not shown: 65522 closed tcp ports (reset)
PORT      STATE SERVICE       VERSION
53/tcp    open  domain        Microsoft DNS 6.0.6001 (17714650) (Windows Server 2008 SP1)
| dns-nsid: 
|_  bind.version: Microsoft DNS 6.0.6001 (17714650)
135/tcp   open  msrpc         Microsoft Windows RPC
139/tcp   open  netbios-ssn   Microsoft Windows netbios-ssn
445/tcp   open  microsoft-ds  Windows Server (R) 2008 Standard 6001 Service Pack 1 microsoft-ds (workgroup: WORKGROUP)
3389/tcp  open  ms-wbt-server Microsoft Terminal Service
|_ssl-date: 2025-11-26T20:26:31+00:00; 0s from scanner time.
| ssl-cert: Subject: commonName=internal
| Not valid before: 2025-03-04T23:44:47
|_Not valid after:  2025-09-03T23:44:47
| rdp-ntlm-info: 
|   Target_Name: INTERNAL
|   NetBIOS_Domain_Name: INTERNAL
|   NetBIOS_Computer_Name: INTERNAL
|   DNS_Domain_Name: internal
|   DNS_Computer_Name: internal
|   Product_Version: 6.0.6001
|_  System_Time: 2025-11-26T20:26:23+00:00
5357/tcp  open  http          Microsoft HTTPAPI httpd 2.0 (SSDP/UPnP)
|_http-title: Service Unavailable
|_http-server-header: Microsoft-HTTPAPI/2.0
49152/tcp open  msrpc         Microsoft Windows RPC
49153/tcp open  msrpc         Microsoft Windows RPC
49154/tcp open  msrpc         Microsoft Windows RPC
49155/tcp open  msrpc         Microsoft Windows RPC
49156/tcp open  msrpc         Microsoft Windows RPC
49157/tcp open  msrpc         Microsoft Windows RPC
49158/tcp open  msrpc         Microsoft Windows RPC
Device type: general purpose
Running: Microsoft Windows 7|2008|8.1
OS CPE: cpe:/o:microsoft:windows_7 cpe:/o:microsoft:windows_server_2008:r2 cpe:/o:microsoft:windows_8.1
OS details: Microsoft Windows 7 SP1 or Windows Server 2008 R2 or Windows 8.1
Network Distance: 4 hops
Service Info: OS: Windows; CPE: cpe:/o:microsoft:windows_server_2008::sp1, cpe:/o:microsoft:windows, cpe:/o:microsoft:windows_server_2008:r2

Host script results:
| smb-security-mode: 
|   account_used: <blank>
|   authentication_level: user
|   challenge_response: supported
|_  message_signing: disabled (dangerous, but default)
| smb2-security-mode: 
|   2:0:2: 
|_    Message signing enabled but not required
| smb-os-discovery: 
|   OS: Windows Server (R) 2008 Standard 6001 Service Pack 1 (Windows Server (R) 2008 Standard 6.0)
|   OS CPE: cpe:/o:microsoft:windows_server_2008::sp1
|   Computer name: internal
|   NetBIOS computer name: INTERNAL\x00
|   Workgroup: WORKGROUP\x00
|_  System time: 2025-11-26T12:26:22-08:00
| smb2-time: 
|   date: 2025-11-26T20:26:23
|_  start_date: 2025-03-05T23:44:46
|_clock-skew: mean: 1h35m59s, deviation: 3h34m39s, median: 0s
|_nbstat: NetBIOS name: INTERNAL, NetBIOS user: <unknown>, NetBIOS MAC: 00:50:56:86:4c:ad (VMware)

TRACEROUTE (using port 1723/tcp)
HOP RTT      ADDRESS
1   68.49 ms 192.168.45.1
2   68.46 ms 192.168.45.254
3   69.87 ms 192.168.251.1
4   69.96 ms internal (192.168.170.40)

OS and Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 174.06 seconds

```

```
┌──(kali㉿kali)-[~/offsec/PG/Internal]
└─$ nmap --script "safe or smb-enum-*" -p 445
Starting Nmap 7.95 ( https://nmap.org ) at 2025-11-26 15:34 EST
No profinet devices in the subnet
Pre-scan script results:
| broadcast-ping: 
|   IP: 192.168.227.2  MAC: 00:50:56:fe:7e:bf
|_  Use --script-args=newtargets to add the results as targets
|_multicast-profinet-discovery: 0
| targets-asn: 
|_  targets-asn.asn is a mandatory parameter
|_eap-info: please specify an interface with -e
|_http-robtex-shared-ns: *TEMPORARILY DISABLED* due to changes in Robtex's API. See https://www.robtex.com/api/
|_hostmap-robtex: *TEMPORARILY DISABLED* due to changes in Robtex's API. See https://www.robtex.com/api/
| broadcast-igmp-discovery: 
|   192.168.227.1
|     Interface: eth0
|     Version: 2
|     Group: 224.0.0.251
|     Description: mDNS (rfc6762)
|   192.168.227.1
|     Interface: eth0
|     Version: 2
|     Group: 224.0.0.252
|     Description: Link-local Multicast Name Resolution (rfc4795)
|   192.168.227.1
|     Interface: eth0
|     Version: 2
|     Group: 239.255.255.250
|     Description: Organization-Local Scope (rfc2365)
|_  Use the newtargets script-arg to add the results as targets
| broadcast-dhcp-discover: 
|   Response 1 of 1: 
|     Interface: eth0
|     IP Offered: 192.168.227.132
|     Server Identifier: 192.168.227.254
|     Subnet Mask: 255.255.255.0
|     Router: 192.168.227.2
|     Domain Name Server: 192.168.227.2
|     Domain Name: localdomain
|     Broadcast Address: 192.168.227.255
|_    NetBIOS Name Server: 192.168.227.2
| broadcast-listener: 
|   ether
|       ARP Request
|         sender ip      sender mac         target ip
|         192.168.227.2  00:50:56:fe:7e:bf  192.168.227.132
|   udp
|       DHCP
|         srv ip           cli ip           mask           gw             dns            vendor
|_        192.168.227.254  192.168.227.132  255.255.255.0  192.168.227.2  192.168.227.2  -
WARNING: No targets were specified, so 0 hosts scanned.
Nmap done: 0 IP addresses (0 hosts up) scanned in 40.28 seconds

```

![:img](:2025-12-01-internal/Pasted-image-20251126124628.png)![:img](:2025-12-01-internal/Pasted-image-20251126124828.png)

┌──(kali㉿kali)-[~/offsec/PG/Internal]
└─$ nmap --script smb-vuln* -p 139,445 $ip
Starting Nmap 7.95 ( https://nmap.org ) at 2025-11-26 15:51 EST
Nmap scan report for internal (192.168.170.40)
Host is up (0.070s latency).

PORT    STATE SERVICE
139/tcp open  netbios-ssn
445/tcp open  microsoft-ds

Host script results:
|_smb-vuln-ms10-061: Could not negotiate a connection:SMB: Failed to receive bytes: TIMEOUT
| smb-vuln-cve2009-3103: 
|   VULNERABLE:
|   SMBv2 exploit (CVE-2009-3103, Microsoft Security Advisory 975497)
|     State: VULNERABLE
|     IDs:  CVE:CVE-2009-3103
|           Array index error in the SMBv2 protocol implementation in srv2.sys in Microsoft Windows Vista Gold, SP1, and SP2,
|           Windows Server 2008 Gold and SP2, and Windows 7 RC allows remote attackers to execute arbitrary code or cause a
|           denial of service (system crash) via an & (ampersand) character in a Process ID High header field in a NEGOTIATE
|           PROTOCOL REQUEST packet, which triggers an attempted dereference of an out-of-bounds memory location,
|           aka "SMBv2 Negotiation Vulnerability."
|           
|     Disclosure date: 2009-09-08
|     References:
|       https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2009-3103
|_      http://www.cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2009-3103
|_smb-vuln-ms10-054: false

Nmap done: 1 IP address (1 host up) scanned in 31.04 seconds
