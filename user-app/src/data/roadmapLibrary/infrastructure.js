import { tpl, mod, tp, st } from './helpers.js';

export const INFRASTRUCTURE_TEMPLATES = [
  tpl({
    id: 'linux',
    category: 'Infrastructure',
    title: 'Linux Administration',
    shortTitle: 'Linux',
    description: 'Complete Linux Administration roadmap divided into 3 priority tiers covering shell & scripting, filesystem/permissions, systemd, networking, storage, security, and diagnostics.',
    difficulty: 'beginner',
    tags: ['linux', 'bash', 'systemd', 'ssh', 'networking', 'storage', 'troubleshooting'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Linux core: FHS filesystem, users & permissions, shell pipes & scripting, process management, systemd & journalctl, SSH, and networking.', [
        tp(
          '1. Linux Filesystem Hierarchy & Navigation',
          '/etc, /var, /usr, /opt, /proc, /sys, /dev, paths, links (hard vs soft), and find/fd/ripgrep.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FILESYSTEM',
          [
            st('FHS Directory Roles', 'What belongs in /etc, /var/log, /usr/local, /opt, /tmp, and /run.', 'left', 'FILESYSTEM', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Hard Links vs Symbolic Links (Inodes)', 'How inodes, link counts, and dangling symlinks behave across filesystems.', 'left', 'FILESYSTEM', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Fast File Search (find, locate, rg)', 'Filtering by mtime, size, permissions, and executing actions safely with -exec.', 'left', 'FILESYSTEM', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Audit /var/log Disk Consumers', 'Find the top 10 largest files modified in the last 24h without crossing mounts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Debug Hard vs Soft Link Deletion', 'Create both link types, delete target, and inspect stat/inode output.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Users, Groups, Permissions & Sudo',
          'chmod (octal/symbolic), chown, umask, SUID/SGID/sticky bit, /etc/passwd, and least-privilege sudoers.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PERMISSIONS',
          [
            st('rwx Bits, Octal Modes & umask', 'File vs directory execute bit semantics and default creation masks.', 'left', 'PERMISSIONS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('SUID, SGID & Sticky Bit (/tmp)', 'Shared group directories (SGID) and world-writable sticky bit protection.', 'left', 'PERMISSIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('User/Group Management & visudo', 'useradd, usermod -aG, /etc/sudoers.d/, and avoiding NOPASSWD: ALL.', 'left', 'PERMISSIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure a Shared Team Directory', 'Use SGID + group permissions so two users collaborate seamlessly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write a Scoped /etc/sudoers.d/ Rule', 'Allow a deploy user to restart only one specific systemd service.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Shell Mastery, Pipes & Text Processing',
          'stdin/stdout/stderr redirection, pipes, grep/rg, awk, sed, jq, sort/uniq, and xargs.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'SHELL & PIPES',
          [
            st('File Descriptors & Redirection', '0/1/2 streams, 2>&1 ordering, /dev/null, tee, and process substitution.', 'left', 'SHELL & PIPES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('grep, sed & awk Power Patterns', 'Regex filtering, stream replacements, and column aggregations.', 'left', 'SHELL & PIPES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('JSON & Structured CLI Tools (jq)', 'Querying APIs and JSON logs cleanly in shell pipelines.', 'left', 'SHELL & PIPES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Analyze Nginx Access Logs in One Pipeline', 'Extract top 10 IPs, 5xx URLs, and p95 response times with awk/sort.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Transform API Output with curl + jq', 'Filter and format JSON fields into a clean CSV report.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Bash Scripting & Safe Automation',
          'set -euo pipefail, quoting rules, functions, traps, exit codes, and ShellCheck.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SCRIPTING',
          [
            st('Strict Mode (set -euo pipefail)', 'Catching unset variables, failed commands, and broken pipe stages.', 'left', 'SCRIPTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Quoting, Arrays & Word Splitting', 'Why "$var" matters and safely iterating filenames with spaces.', 'left', 'SCRIPTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Cleanup Traps & Exit Codes', 'Using trap cleanup EXIT/ERR and meaningful non-zero exit codes.', 'left', 'SCRIPTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an Idempotent Backup Script', 'Use set -euo pipefail, lockfile (flock), and cleanup trap; pass ShellCheck.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Debug a Broken Script with bash -x', 'Fix unquoted globs and silent pipe failures.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Process Management & Signals',
          'ps, top/htop, nice/renice, SIGTERM vs SIGKILL, zombies/orphans, and lsof/fuser.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PROCESSES',
          [
            st('Process Lifecycle & States (R/S/D/Z)', 'Understanding zombie (Z) vs uninterruptible I/O wait (D) states.', 'left', 'PROCESSES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Signals: SIGTERM, SIGHUP, SIGINT, SIGKILL', 'Graceful shutdown vs forced kill and why PID 1 behaves differently.', 'left', 'PROCESSES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Open Files & Deleted-But-Held Space (lsof)', 'Finding why df shows 100% full when rm deleted a log file still held open.', 'left', 'PROCESSES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Hunt Down Deleted Open File Space', 'Use lsof +L1 to find and safely truncate a held log file.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Inspect CPU & Memory Hogs with ps/htop', 'Sort by RSS/CPU and trace parent-child process trees.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Systemd Services, Timers & Journalctl',
          'Unit files, Restart policies, WantedBy targets, systemd timers vs cron, and journalctl filtering.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SYSTEMD',
          [
            st('Anatomy of a .service Unit File', '[Unit], [Service], [Install], EnvironmentFile, Restart=on-failure, and Limits.', 'left', 'SYSTEMD', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Managing & Overriding Units', 'systemctl status/reload/daemon-reload and drop-in overrides (systemctl edit).', 'left', 'SYSTEMD', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Journalctl Querying & Persistence', 'Filtering by -u, -p err, --since, -f, and vacuuming journal disk usage.', 'left', 'SYSTEMD', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Systemd Timers vs Cron', 'Monotonic/calendar schedules, randomized delay, and centralized journal logging.', 'left', 'SYSTEMD', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Create & Harden a Custom Service Unit', 'Run a Python/Node app as non-root with Restart=always and MemoryMax.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Replace a Cron Job with a Systemd Timer', 'Configure OnCalendar, Persistent=true, and inspect list-timers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Package Management & Software Hygiene',
          'apt/dpkg vs dnf/rpm, repositories, GPG keys, unattended security updates, and inspecting installed files.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'PACKAGES',
          [
            st('apt/dpkg vs dnf/rpm Workflows', 'Updating indexes, pinning versions, and checking reverse dependencies.', 'left', 'PACKAGES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Repository Trust & GPG Signing', 'Managing /etc/apt/sources.list.d/ safely without breaking upgrades.', 'left', 'PACKAGES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Unattended Security Upgrades', 'Automating CVE patches and detecting when a kernel reboot is required.', 'left', 'PACKAGES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace Which Package Owns a Binary', 'Use dpkg -S / rpm -qf and inspect package changelog/files.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Configure Unattended-Upgrades Safely', 'Enable security-only auto-updates and verify dry-run logs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. SSH Hardening & Remote Operations',
          'Ed25519 keys, ssh-agent, ~/.ssh/config, ProxyJump, port forwarding, and sshd_config hardening.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'SSH',
          [
            st('Key-Based Auth (Ed25519) & Agent Forwarding', 'Generating keys, ssh-copy-id, and agent risks on untrusted jump hosts.', 'left', 'SSH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('~/.ssh/config & ProxyJump Bastions', 'Clean host aliases and tunneling through bastion hosts without key copies.', 'left', 'SSH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Hardening /etc/ssh/sshd_config', 'Disabling root login and password auth, and testing with sshd -t.', 'left', 'SSH', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure Multi-Hop ProxyJump & Local Tunnel', 'Forward a remote DB port securely over SSH to localhost.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Harden sshd_config & Verify Lockout Safety', 'Test sshd -t and verify key login in a second terminal before closing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Linux Networking & Diagnostics',
          'ip addr/route, ss -tulpn, DNS (dig/resolvectl), curl -v, tcpdump, and ufw/nftables.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'NETWORKING',
          [
            st('Interfaces, Routes & Netplan/NetworkManager', 'Inspecting ip a, ip r, ARP neighbors, and CIDR subnet masks.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Listening Sockets & Connections (ss)', 'Replacing netstat with ss -tulpn to inspect ports, PIDs, and states.', 'left', 'NETWORKING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('DNS Resolution & HTTP Probing', 'dig +trace, /etc/hosts, systemd-resolved, and curl -Ivk timing.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Packet Capture Basics (tcpdump)', 'Capturing SYN/RST/DNS packets on specific interfaces and ports.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Diagnose a Broken Service Connection', 'Walk systematically: DNS -> route -> firewall -> ss socket -> curl.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Capture & Filter HTTP/DNS with tcpdump', 'Write a pcap filter for port 53/80 and inspect TCP handshakes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important Linux breadth: storage/LVM, filesystems, firewalls, SELinux/AppArmor, performance profiling, and cron/logrotate.', [
        tp(
          '10. Disks, Partitions, Filesystems & fstab',
          'lsblk, parted, ext4 vs xfs, UUID mounting in /etc/fstab, df vs du, and inode exhaustion.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'STORAGE',
          [
            st('Block Devices, Partitions & Filesystems', 'lsblk, blkid, mkfs.ext4/xfs, and when XFS vs ext4 shines.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Safe /etc/fstab Mounting with UUID & nofail', 'Preventing boot hangs with UUIDs and testing via mount -a.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Disk Space vs Inode Exhaustion', 'df -h vs df -i and ncdu for hunting millions of tiny cache files.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Attach, Format & Mount a Loop/Virtual Disk', 'Add UUID entry to /etc/fstab and validate with findmnt --verify.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Diagnose Inode Exhaustion', 'Simulate 100% inode usage on a loopback mount and clean it.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. LVM (Logical Volume Manager) & Snapshots',
          'PV, VG, LV architecture, online volume expansion, thin provisioning, and snapshots.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'LVM',
          [
            st('PV -> VG -> LV Abstraction', 'Pooling physical disks into flexible logical volumes.', 'left', 'LVM', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Online LV & Filesystem Resize', 'lvextend -r to grow storage live without unmounting.', 'left', 'LVM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('LVM Snapshots for Consistent Backups', 'Copy-on-write snapshots before risky upgrades.', 'left', 'LVM', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Create & Extend an LVM Volume Live', 'Expand VG with a second loop disk and run lvextend -r.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Take & Rollback an LVM Snapshot', 'Modify a file and restore state from snapshot.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '12. Firewalls (ufw, firewalld, nftables)',
          'Default-deny posture, stateful conntrack, rate limiting, NAT/masquerading, and nftables rulesets.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'FIREWALLS',
          [
            st('Stateful Filtering & Default-Deny', 'ESTABLISHED,RELATED rules and opening only explicitly required ports.', 'left', 'FIREWALLS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('UFW & Firewalld Zones', 'Practical server firewalling and SSH rate-limiting (ufw limit).', 'left', 'FIREWALLS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('nftables Architecture', 'Tables, chains, hooks, and unified IPv4/IPv6 rules replacing iptables.', 'left', 'FIREWALLS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Lock Down a Server with UFW', 'Allow SSH/HTTPS only, rate-limit SSH, and verify with nmap.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write a Clean nftables Ruleset', 'Block inbound traffic except 22/80/443 and test persistence.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Performance Profiling (USE Method & Kernel Tools)',
          'vmstat, iostat, mpstat, free/page-cache, load average vs CPU%, and OOM killer logs.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'PERFORMANCE',
          [
            st('CPU, Load Average & Steal Time', 'Why load average includes D-state I/O wait and what %st means on VMs.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Memory, Page Cache & OOM Killer', 'Why "free" memory looks low (buffers/cache) and reading dmesg OOM kills.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Disk I/O Saturation (iostat & iotop)', 'await, %util, queue depth, and spotting noisy-neighbor disk stalls.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a 60-Second Linux Triage Drill', 'Execute uptime, dmesg -T, vmstat 1, mpstat, iostat -xz, free -h.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Trigger & Inspect a Controlled OOM Event', 'Analyze cgroup/dmesg OOM score and tune MemoryMax.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '14. Log Rotation, Time Sync & Auditing',
          'logrotate, chrony/NTP, auditd, and fail2ban/crowdsec intrusion prevention.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'OPERATIONS',
          [
            st('Logrotate & Copytruncate Pitfalls', 'Rotating logs cleanly via postrotate reload signals.', 'left', 'OPERATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Time Synchronization (chrony / timedatectl)', 'Why clock drift breaks TLS, distributed locks, and log correlation.', 'left', 'OPERATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('fail2ban & Basic Intrusion Hygiene', 'Banning brute-force IPs automatically from auth logs.', 'left', 'OPERATIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Write a Custom /etc/logrotate.d/ Config', 'Test rotation with logrotate -d and verify postrotate reload.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Verify Chrony Sync & Stratum', 'Inspect chronyc tracking and sources on a VM.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '15. Linux Boot Process & Rescue',
          'UEFI/BIOS, GRUB2, initramfs, kernel parameters, systemd targets, and emergency recovery.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'BOOT & RESCUE',
          [
            st('Boot Sequence: Firmware -> GRUB -> Kernel -> systemd', 'Role of initramfs in mounting root and encrypted volumes.', 'left', 'BOOT & RESCUE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Targets & Single-User Recovery', 'Booting with rd.break / init=/bin/bash or rescue.target.', 'left', 'BOOT & RESCUE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Fixing Broken fstab or Full Root', 'Mounting root rw from rescue shell and reverting bad edits.', 'left', 'BOOT & RESCUE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Recover a Broken /etc/fstab in VM', 'Boot into emergency shell, remount rw, fix typo, and reboot.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Analyze Slow Boot with systemd-analyze', 'Generate blame/critical-chain report and trim slow units.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Deep Linux internals: namespaces/cgroups, MAC (SELinux/AppArmor), eBPF/strace, kernel sysctl tuning, and Ansible.', [
        tp(
          '16. Namespaces, Cgroups v2 & Container Primitives',
          'PID/NET/MNT/USER namespaces, cgroup v2 CPU/memory limits, and overlayfs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'INTERNALS',
          [
            st('Linux Namespaces (unshare / nsenter)', 'Isolating PIDs, mounts, hostnames, and network stacks.', 'left', 'INTERNALS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Cgroups v2 Resource Governance', 'Enforcing memory.max, cpu.max, and pids.max in unified hierarchy.', 'left', 'INTERNALS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('OverlayFS Copy-on-Write Layers', 'How lowerdir, upperdir, and merged views power container images.', 'left', 'INTERNALS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Mini Container with unshare + chroot', 'Isolate PID and mount namespace without Docker.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Enforce a Cgroup v2 Memory Limit', 'Observe throttling/OOM inside a constrained systemd-run scope.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Mandatory Access Control (AppArmor & SELinux)',
          'DAC vs MAC, enforcing vs permissive/complain modes, contexts, booleans, and audit2allow.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'MAC SECURITY',
          [
            st('Why DAC (chmod) Isn’t Enough', 'Confining compromised daemons to exact paths, ports, and capabilities.', 'left', 'MAC SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('SELinux Contexts & Booleans', 'Understanding user:role:type labels and fixing httpd/file denials.', 'left', 'MAC SECURITY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('AppArmor Path-Based Profiles', 'Reading aa-status and profiling binaries in complain mode.', 'left', 'MAC SECURITY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Diagnose & Fix an SELinux / AppArmor Denial', 'Inspect audit logs and fix file context rather than disabling MAC.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Audit Linux Capabilities on Binaries', 'Replace full root with minimal cap_net_bind_service.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. System Call Tracing & eBPF (strace, bpftrace)',
          'strace -f, perf flamegraphs, and zero-overhead eBPF tracing with bpftrace/bcc.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'TRACING',
          [
            st('Debugging Mystery Failures with strace', 'Spotting ENOENT config searches, EACCES, and slow syscalls.', 'left', 'TRACING', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('CPU FlameGraphs with perf', 'Sampling stack traces at 99Hz to pinpoint hot functions.', 'left', 'TRACING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('eBPF & bpftrace One-Liners', 'Tracing execsnoop, opensnoop, and TCP retransmits safely in prod.', 'left', 'TRACING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Trace a Failing Binary with strace', 'Find which missing config file or socket caused an exit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Generate a CPU FlameGraph', 'Profile a busy process with perf record and render SVG.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Kernel Tuning (sysctl) & Swap/TCP Hygiene',
          'vm.swappiness, somaxconn, file-max, BBR congestion control, and /etc/sysctl.d/.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'KERNEL TUNING',
          [
            st('Memory & VM Sysctls', 'vm.swappiness, vm.overcommit_memory, and dirty_ratio for DB servers.', 'left', 'KERNEL TUNING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Network Stack Tuning', 'net.core.somaxconn, tcp_tw_reuse, and enabling TCP BBR.', 'left', 'KERNEL TUNING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('File Descriptor Limits (ulimit / nofile)', 'Raising fs.file-max and systemd LimitNOFILE for high-concurrency apps.', 'left', 'KERNEL TUNING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Apply & Persist Sysctl Tuning', 'Create /etc/sysctl.d/99-tuning.conf and verify via sysctl --system.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Benchmark TCP BBR vs Cubic', 'Compare throughput under simulated packet loss with tc netem.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Fleet Automation & Linux Server Hardening Capstone',
          'Cloud-init, Ansible playbooks, CIS baseline checks, and automated multi-VM provisioning.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Cloud-Init First-Boot Provisioning', 'Creating users, SSH keys, and packages declaratively at VM launch.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Idempotent Ansible Roles', 'Managing sshd, ufw, fail2ban, and systemd units across fleets.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('CIS Baseline Auditing (Lynis)', 'Running automated security posture scans and remediating findings.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an Ansible Hardening Playbook', 'Configure SSH, UFW, unattended-upgrades, and chrony idempotently.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run Lynis Audit Before & After', 'Raise hardening index score and document remaining exceptions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'cloud-aws-azure-gcp',
    category: 'Infrastructure',
    title: 'Cloud Engineering (AWS / Azure / GCP)',
    shortTitle: 'Cloud (AWS/Azure/GCP)',
    description: 'Complete Cloud Engineering roadmap divided into 3 priority tiers covering IAM, VPC networking, compute, storage, managed databases, IaC (Terraform), observability, and FinOps.',
    difficulty: 'intermediate',
    tags: ['aws', 'azure', 'gcp', 'terraform', 'iam', 'vpc', 'finops'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority cloud core: shared responsibility & IAM, VPC networking & DNS, compute options, object/block storage, managed DBs, load balancers, and cost alerts.', [
        tp(
          '1. Cloud Accounts, Organizations & FinOps Hygiene',
          'Shared responsibility model, AWS Orgs / Azure Subscriptions / GCP Projects, MFA, and billing alarms.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'CLOUD CORE',
          [
            st('Multi-Account / Project Isolation', 'Separating dev, staging, prod, and shared-security accounts cleanly.', 'left', 'CLOUD CORE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Shared Responsibility Model', 'What the cloud provider patches vs what you must secure and back up.', 'left', 'CLOUD CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Billing Budgets & Anomaly Alerts', 'Preventing surprise bills on day 1 with hard budget alerts and cost tags.', 'left', 'CLOUD CORE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Set Up Root MFA & Billing Alerts', 'Lock down root user, create IAM admin, and set $10/$50 budget alerts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Design a Tagging & Naming Standard', 'Define env, owner, service, and cost-center tag enforcement.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. IAM, Least Privilege & Workload Identities',
          'Users/groups vs roles, policy evaluation logic, OIDC federation (no long-lived keys), and cross-account trust.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'IAM',
          [
            st('Principals, Actions, Resources & Conditions', 'How explicit Deny overrides Allow across identity and resource policies.', 'left', 'IAM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Workload Roles Over Static Access Keys', 'EC2/GKE/Workload Identity and GitHub Actions OIDC short-lived tokens.', 'left', 'IAM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Permission Boundaries & SCPs', 'Preventing privilege escalation in multi-team cloud organizations.', 'left', 'IAM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Replace Static Keys with GitHub OIDC Role', 'Configure short-lived STS assume-role for CI deployments.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Audit & Tighten an Over-Permissive Policy', 'Replace AdministratorAccess with scoped S3/DynamoDB actions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. VPC Networking, Subnets & Routing',
          'CIDR planning, public vs private subnets, IGW vs NAT Gateway, route tables, and security groups vs NACLs.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'NETWORKING',
          [
            st('CIDR Design & Non-Overlapping Ranges', 'Planning /16 VPCs and /24 subnets across AZs for future peering.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Public vs Private Subnets & NAT', 'Internet Gateway routing vs private egress via NAT Gateway / VPC endpoints.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Security Groups (Stateful) vs NACLs (Stateless)', 'Chaining SG-to-SG rules instead of wide CIDR allowlists.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('VPC Endpoints & PrivateLink', 'Keeping S3/ECR/secrets traffic off the public internet and saving NAT fees.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 2-AZ Public/Private VPC Architecture', 'Route ALB in public subnets to app VMs in private subnets.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Eliminate NAT Egress Costs with Gateway Endpoint', 'Route S3/storage traffic directly over private VPC endpoint.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Compute Spectrum: VMs, Containers & Serverless',
          'EC2/Compute Engine, Auto Scaling Groups, ECS/Cloud Run/Container Apps, and Lambda/Functions.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'COMPUTE',
          [
            st('IaaS VMs & Auto Scaling Groups', 'Launch templates, health checks, rolling replacements, and Spot mix.', 'left', 'COMPUTE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Managed Containers (ECS Fargate / Cloud Run)', 'Zero-node-ops container scaling with concurrency and min-instances.', 'left', 'COMPUTE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Serverless Functions (Lambda / Cloud Functions)', 'Event-driven execution, cold starts, timeouts, and VPC attachment tradeoffs.', 'left', 'COMPUTE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy a Containerized API on Cloud Run / ECS', 'Configure healthcheck, autoscaling, and private env secrets.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Compare VM vs Container vs Lambda Cost', 'Model monthly cost at 5 RPS steady vs spiky cron workloads.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Cloud Storage: Object, Block & File',
          'S3/GCS/Blob storage, storage classes, lifecycle policies, encryption, presigned URLs, and EBS/EFS.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'STORAGE',
          [
            st('Object Storage Internals & Security', 'Blocking public access, bucket policies, versioning, and SSE-KMS.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Lifecycle Policies & Tiering', 'Transitioning cold logs to Glacier/Archive and expiring multipart uploads.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Block (EBS/PD) vs Shared File (EFS/Filestore)', 'IOPS/throughput provisioning, snapshots, and multi-AZ file mounts.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Direct-to-Object-Storage Upload', 'Generate short-lived presigned PUT URLs from backend API.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Configure Versioning + Lifecycle Cleanup', 'Expire noncurrent object versions after 30 days automatically.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Managed Databases & Secrets Management',
          'RDS/Cloud SQL, Multi-AZ failover, read replicas, DynamoDB/Firestore, and Secrets Manager/Key Vault.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DATA & SECRETS',
          [
            st('Managed Relational DBs (RDS / Cloud SQL)', 'Automated backups, point-in-time recovery, Multi-AZ HA, and connection pooling.', 'left', 'DATA & SECRETS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Managed NoSQL & Caching (DynamoDB / ElastiCache)', 'Single-digit ms latency, partition key design, and TTL.', 'left', 'DATA & SECRETS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Secrets Manager / KMS Rotation', 'Never storing DB passwords in plain env vars or Git.', 'left', 'DATA & SECRETS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Provision Private Multi-AZ Postgres + Secrets', 'Connect app via IAM/Secrets Manager with zero public DB IP.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test Point-in-Time Restore Drill', 'Restore a snapshot to a scratch DB and measure RTO.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Load Balancing, DNS & Edge CDN',
          'ALB/NLB, Route 53/Cloud DNS, TLS termination (ACM), CloudFront/Cloudflare, and health checks.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TRAFFIC & EDGE',
          [
            st('L7 (ALB) vs L4 (NLB) Load Balancers', 'Path/host routing, TLS termination, vs ultra-low-latency TCP passthrough.', 'left', 'TRAFFIC & EDGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('DNS Routing & Health Checks', 'Alias/CNAME records, weighted canary DNS, and TTL discipline.', 'left', 'TRAFFIC & EDGE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('CDN Caching & Origin Access Control', 'Serving private S3/GCS static assets through CloudFront with cache keys.', 'left', 'TRAFFIC & EDGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Put Static Site Behind CloudFront + OAC', 'Keep S3 bucket completely private while serving HTTPS globally.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Configure ALB Path Routing + ACM TLS', 'Route /api/* to containers and /* to static/frontend origin.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Infrastructure as Code with Terraform / OpenTofu',
          'Declarative HCL, remote state + locking, modules, plan/apply workflows, and drift detection.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'IAC TERRAFORM',
          [
            st('State Management & Remote Locking', 'Storing tfstate encrypted in S3/GCS with locking to stop concurrent corruption.', 'left', 'IAC TERRAFORM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Reusable Modules & Environment Separation', 'Composing VPC, DB, and app modules cleanly for dev/staging/prod.', 'left', 'IAC TERRAFORM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Plan-on-PR & Drift Detection', 'Reviewing terraform plan diffs in CI before applying changes.', 'left', 'IAC TERRAFORM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Provision VPC + App + DB via Terraform', 'Use remote state backend and clean variable/output contracts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Import an Existing Manual Resource', 'Bring a click-ops bucket under Terraform control with import block.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important cloud breadth: event-driven messaging, observability, cloud security posture, cross-cloud mapping, and FinOps.', [
        tp(
          '9. Cloud Messaging, Queues & Event Buses',
          'SQS/PubSub, SNS/EventBridge, DLQs, idempotent consumers, and decoupling spikes.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MESSAGING',
          [
            st('Queues (SQS/PubSub) vs Pub-Sub Topics', 'Point-to-point buffering & backpressure vs fan-out event broadcasting.', 'left', 'MESSAGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Visibility Timeouts, Retries & DLQs', 'Preventing poison-pill infinite loops with maxReceiveCount and Dead-Letter Queues.', 'left', 'MESSAGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('At-Least-Once Delivery & Idempotency', 'Deduplicating retried messages safely in consumer handlers.', 'left', 'MESSAGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Queue + Worker + DLQ Pipeline', 'Trigger worker on SQS/PubSub and inspect DLQ replay workflow.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Make Consumer Idempotent with Dynamo/Redis', 'Verify duplicate message delivery produces zero double writes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Cloud Observability (Logs, Metrics & Traces)',
          'CloudWatch/Cloud Monitoring, log retention, structured metrics, X-Ray/OTel, and actionable alarms.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'OBSERVABILITY',
          [
            st('Centralized Log Aggregation & Retention', 'Setting finite log retention (30-90d) and Metric Filters on 5xx spikes.', 'left', 'OBSERVABILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Cloud Metrics, Dashboards & Composite Alarms', 'Alerting on user-facing symptoms (error rate, p95 latency) not noisy CPU.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Distributed Tracing with OpenTelemetry', 'Propagating traceparent across API Gateway -> Lambda/ECS -> DB.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Create a Terraform CloudWatch/Monitoring Dashboard', 'Track 5xx rate, p95 latency, DB connections, and DLQ depth.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Add OTel Tracing Across Queue Boundary', 'View end-to-end trace from HTTP request to async worker.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Cloud Security Posture & Compliance',
          'CloudTrail/Audit Logs, KMS CMKs, WAF, GuardDuty, vulnerability scanning, and incident containment.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SECURITY',
          [
            st('Audit Logging (CloudTrail / Cloud Audit Logs)', 'Immutable API audit trails for who changed what and when.', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('KMS Key Policies & Envelope Encryption', 'Managing customer-managed keys, rotation, and least-privilege decrypt.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('WAF, DDoS Shield & Posture Scanning', 'Blocking OWASP patterns at edge and detecting misconfigurations.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Query CloudTrail for IAM/SG Changes', 'Alert on root usage, public bucket policy, or SG 0.0.0.0/0 port 22.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Attach Managed WAF Rules to Load Balancer', 'Test rate-limiting rule and SQLi block in count then block mode.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. FinOps & Cloud Cost Optimization',
          'Rightsizing, Graviton/ARM, Savings Plans/Reserved vs Spot, NAT/egress traps, and idle cleanup.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'FINOPS',
          [
            st('Compute Commitments & Spot Strategies', 'When Savings Plans/CUDs fit baseline vs Spot for stateless/batch.', 'left', 'FINOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Hidden Egress & Cross-AZ Transfer Traps', 'Cross-AZ chatter, NAT Gateway per-GB fees, and unattached EBS volumes.', 'left', 'FINOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('ARM64 / Graviton Migration', 'Getting 20-40% better price-performance with multi-arch containers.', 'left', 'FINOPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a Mock Cloud Cost Audit', 'Find unattached disks, idle NATs, oversized DBs, and infinite log retention.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a Multi-Arch (amd64/arm64) Image', 'Deploy on Graviton/ARM compute and compare cost per request.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Multi-Cloud Mapping (AWS ↔ Azure ↔ GCP)',
          'Translating core primitives across IAM, VPC/VNet, S3/Blob/GCS, ECS/ACA/Cloud Run, and KMS.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'MULTI-CLOUD',
          [
            st('Account Hierarchy Differences', 'AWS Accounts vs Azure Management Groups/Subscriptions vs GCP Org/Projects.', 'left', 'MULTI-CLOUD', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Networking & IAM Mental Models', 'Global VPCs in GCP vs regional VPC/VNet in AWS/Azure.', 'left', 'MULTI-CLOUD', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Managed Compute & Data Equivalents', 'Mapping Lambda/Functions, SQS/ServiceBus/PubSub, and RDS/CloudSQL.', 'left', 'MULTI-CLOUD', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build a Cross-Cloud Architecture Matrix', 'Map a 3-tier web app equivalently across AWS, Azure, and GCP.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Deploy Identical App to Two Clouds', 'Compare CLI ergonomics, IAM setup, and cold-start latency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '14. Disaster Recovery, Backups & High Availability',
          'RPO vs RTO, Multi-AZ vs Multi-Region, backup testing, and chaos failover drills.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'RESILIENCE',
          [
            st('RPO, RTO & Backup Strategies', 'Backup & Restore vs Pilot Light vs Warm Standby vs Active-Active.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('AZ Outage vs Region Outage Design', 'Designing stateless tiers across 3 AZs and cross-region snapshot replication.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Untested Backups Are Not Backups', 'Automating periodic restore verification and checking KMS cross-region access.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Document an RPO/RTO Architecture Plan', 'Select tier based on business downtime cost vs infra multiplier.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Execute an Automated Restore Test', 'Restore encrypted DB + object storage into an isolated recovery account.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced cloud engineering: Transit Gateway/peering, Landing Zones, CDK/Pulumi, hybrid connectivity, and serverless workflows.', [
        tp(
          '15. Enterprise Networking (Transit Gateway & Hybrid VPN)',
          'Hub-and-spoke topologies, VPC peering limits, Site-to-Site VPN, Direct Connect/Interconnect, and Route 53 Resolver.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'ENTERPRISE NET',
          [
            st('VPC Peering vs Transit Gateway / Cloud Router', 'Why transitive hub-and-spoke scales beyond N*(N-1)/2 mesh peering.', 'left', 'ENTERPRISE NET', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Hybrid On-Premises Connectivity', 'IPsec VPN with BGP dynamic routing vs dedicated fiber interconnects.', 'left', 'ENTERPRISE NET', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Centralized Inspection & DNS Forwarding', 'Routing egress through central firewall VPCs and split-horizon DNS.', 'left', 'ENTERPRISE NET', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a Hub-and-Spoke Network Diagram', 'Connect 4 spoke VPCs with centralized egress and DNS resolver.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Simulate BGP Route Failover', 'Verify asymmetric routing prevention across dual VPN tunnels.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Landing Zones & Platform Guardrails',
          'Account vending, Control Tower / Landing Zones, OUs, Service Control Policies, and baseline Terraform.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'LANDING ZONES',
          [
            st('Account Vending & Baseline Automation', 'Provisioning standardized accounts with logging, security, and VPCs.', 'left', 'LANDING ZONES', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Preventive vs Detective Guardrails', 'Blocking unencrypted buckets via SCPs while alerting via Config/Policy.', 'left', 'LANDING ZONES', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Centralized Security & Log Archive Accounts', 'Write-once log aggregation isolated from workload admins.', 'left', 'LANDING ZONES', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Write Preventive SCP / Org Policy Rules', 'Deny public S3, root keys, and launching outside approved regions.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Build a Terraform Account Baseline Module', 'Auto-enable CloudTrail, budget alerts, and IAM password policy.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Code-First IaC (AWS CDK, Pulumi, Crossplane)',
          'Comparing HCL vs TypeScript/Python CDK constructs, unit testing infra, and Kubernetes-native Crossplane.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'MODERN IAC',
          [
            st('Declarative HCL vs Imperative CDK / Pulumi', 'Abstraction power, type safety, and hidden CloudFormation/diff tradeoffs.', 'left', 'MODERN IAC', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Testing Infrastructure Code', 'Snapshot tests, fine-grained assertions, and OPA/Checkov policy checks.', 'left', 'MODERN IAC', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Crossplane Control Planes', 'Managing cloud RDS/S3 via Kubernetes CRDs with continuous reconciliation.', 'left', 'MODERN IAC', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Deploy a Stack with AWS CDK or Pulumi', 'Write unit assertions verifying encryption and private subnets.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Add Checkov / tfsec Policy Gate', 'Fail CI on public security groups or unencrypted storage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Serverless Orchestration (Step Functions / Workflows)',
          'State machines, saga compensations, fan-out/map, long-running callbacks, and idempotency.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'WORKFLOWS',
          [
            st('Orchestration vs Choreography', 'Visual state machines with retries/backoff vs decoupled event chains.', 'left', 'WORKFLOWS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Saga Pattern & Compensating Actions', 'Rolling back multi-service workflows when step 3 fails.', 'left', 'WORKFLOWS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Human Approval & Wait-for-Callback Tokens', 'Pausing serverless workflows up to days without compute billing.', 'left', 'WORKFLOWS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build an Order Saga State Machine', 'Implement retry, catch, and compensation refund step.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Process 1,000 S3 Files via Map State', 'Run bounded parallel workers with failure tolerance.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Cloud Data Lakes & Streaming Foundations',
          'S3/GCS data lakehouse, Iceberg/Parquet, Athena/BigQuery, Kinesis/Kafka, and Glue/Data Catalog.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'CLOUD DATA',
          [
            st('Serverless Lakehouse Querying', 'Partitioning Parquet/Iceberg on object storage for Athena/BigQuery.', 'left', 'CLOUD DATA', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Streaming Ingestion (Kinesis / Event Hubs)', 'Shards, retention, Firehose batching, and schema evolution.', 'left', 'CLOUD DATA', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Cost Control on Pay-Per-Scan Engines', 'Columnar projection, partition pruning, and query byte limits.', 'left', 'CLOUD DATA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Query Partitioned Parquet with Athena/DuckDB', 'Measure 10x cost/speed drop vs unpartitioned JSON.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Set Up Streaming Delivery to Object Storage', 'Buffer events into 5-minute Parquet batches cleanly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Production Cloud Architecture Capstone',
          'Provision a complete multi-AZ private web platform with Terraform, OIDC CI/CD, TLS edge, observability, and DR plan.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Network, IAM & Data Foundation', 'Multi-AZ VPC, private subnets, OIDC deploy role, and encrypted managed DB.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Compute, Edge TLS & Observability', 'Managed containers behind ALB + CDN, OTel traces, and symptom alerts.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('FinOps & DR Verification', 'Resource tags, budget alarm, and documented/tested DB restore.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy Full Terraform Cloud Platform', 'Apply cleanly from scratch, run smoke test, and destroy cleanly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Run Failure & Recovery GameDay', 'Simulate task crash and verify zero-downtime healthcheck recovery.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'devops',
    category: 'Infrastructure',
    title: 'DevOps Engineering',
    shortTitle: 'DevOps',
    description: 'Complete DevOps Engineering roadmap divided into 3 priority tiers covering Git workflows, CI/CD pipelines, containers, Terraform IaC, observability, DevSecOps, GitOps, and incident response.',
    difficulty: 'intermediate',
    tags: ['devops', 'ci-cd', 'github-actions', 'terraform', 'observability', 'gitops', 'devsecops'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority DevOps core: DORA metrics & culture, Git branching & releases, CI/CD pipelines, artifact/image registries, IaC, reverse proxies/TLS, and logging/metrics.', [
        tp(
          '1. DevOps Culture, DORA Metrics & SDLC',
          'Deployment frequency, lead time, change failure rate, MTTR, blameless postmortems, and small-batch delivery.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'FOUNDATIONS',
          [
            st('Four Key DORA Metrics', 'Balancing delivery speed (DF, Lead Time) with stability (CFR, MTTR).', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Small Batches & Trunk-Based Mindset', 'Why frequent small merges reduce merge hell and blast radius.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('You Build It, You Run It & Blameless Culture', 'Shared ownership between dev and ops with systemic postmortems.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Instrument DORA Metrics from Git & Deploys', 'Compute lead time and deployment frequency from repo tags/PRs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write a Blameless Postmortem Template', 'Include timeline, contributing factors, and systemic action items.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Git Workflows, Semantic Versioning & Releases',
          'Trunk-based development, feature flags, conventional commits, SemVer, and automated changelogs.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'SOURCE CONTROL',
          [
            st('Trunk-Based Dev vs GitFlow', 'Short-lived PR branches, protected main, and decoupling deploy from release.', 'left', 'SOURCE CONTROL', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Feature Flags & Dark Launches', 'Shipping incomplete code safely behind runtime/config toggles.', 'left', 'SOURCE CONTROL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('SemVer & Conventional Commits', 'Automating version bumps, git tags, and release notes cleanly.', 'left', 'SOURCE CONTROL', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure Protected Main + Automated Release', 'Require status checks, squash merge, and tag vX.Y.Z on release.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Wrap a New Endpoint Behind a Feature Flag', 'Toggle rollout percentage without redeploying the binary.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. CI Pipelines (Build, Test, Cache, Matrix)',
          'GitHub Actions / GitLab CI, dependency caching, matrix builds, fail-fast stages, and reproducible builds.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CI PIPELINES',
          [
            st('Pipeline Stages & Fail-Fast Ordering', 'Lint -> unit tests -> build -> security scan -> integration tests.', 'left', 'CI PIPELINES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Dependency & Docker Layer Caching', 'Cutting CI times from 12m to 2m with cache keys and Buildx GHA cache.', 'left', 'CI PIPELINES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Immutable Build Artifacts', 'Building once and promoting the exact same image/SHA across envs.', 'left', 'CI PIPELINES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Fast Multi-Job GitHub Actions Workflow', 'Include lint, test matrix, Docker Buildx cache, and artifact upload.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Pin Actions by Full Commit SHA', 'Harden workflow supply chain against mutable tag hijacks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. CD Strategies & Zero-Downtime Deployments',
          'Rolling updates, Blue-Green, Canary, graceful shutdown (SIGTERM), and backward-compatible DB migrations.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CD STRATEGIES',
          [
            st('Rolling vs Blue-Green vs Canary', 'Tradeoffs in double-capacity cost, instant rollback, and blast radius.', 'left', 'CD STRATEGIES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Graceful Shutdown & Readiness Probes', 'Draining in-flight HTTP requests on SIGTERM before killing containers.', 'left', 'CD STRATEGIES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Expand-and-Contract DB Migrations', 'Keeping schema backward-compatible so old & new code run together safely.', 'left', 'CD STRATEGIES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Graceful Shutdown + /readyz', 'Drain active requests during rolling deploy with zero 502 errors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write an Expand-Contract Column Rename', 'Split migration across two safe deploys without downtime.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Reverse Proxies, TLS & Ingress (Nginx / Caddy)',
          'Reverse proxying, Let’s Encrypt ACME TLS, security headers, rate limiting, and upstream healthchecks.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'REVERSE PROXY',
          [
            st('Nginx & Caddy Reverse Proxy Mechanics', 'Upstream pools, X-Forwarded-For/Proto headers, and WebSocket upgrades.', 'left', 'REVERSE PROXY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Automated TLS with ACME / Let’s Encrypt', 'HTTP-01 vs DNS-01 challenges, HSTS, and TLS 1.2/1.3 ciphers.', 'left', 'REVERSE PROXY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Rate Limiting & Compression', 'Protecting backends from bursts with limit_req and gzip/brotli.', 'left', 'REVERSE PROXY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure Caddy / Nginx with Auto-TLS', 'Proxy two services with security headers and rate limits.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Verify TLS Chain & Headers', 'Test certificate renewal dry-run and HSTS/CSP headers via curl.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Infrastructure as Code (Terraform & State Hygiene)',
          'Providers, remote state, workspaces vs directory isolation, modules, and drift prevention.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'IAC',
          [
            st('Declarative State & Plan/Apply Discipline', 'Never running apply blindly from laptops; reviewing PR plans.', 'left', 'IAC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Module Design & Environment Parity', 'Sharing versioned modules across staging and prod with minimal diffs.', 'left', 'IAC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Preventing Blast Radius', 'Splitting stateful DBs from fast-changing app layers.', 'left', 'IAC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Automate Terraform Plan/Apply in CI', 'Comment plan output on PRs and apply on merge to main.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Set Up Scheduled Drift Detection', 'Run daily terraform plan -detailed-exitcode and alert on drift.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Observability: Prometheus, Grafana & Logs',
          'RED/USE metrics, PromQL basics, structured JSON logs (Loki), OpenTelemetry, and alert routing.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'OBSERVABILITY',
          [
            st('Three Pillars & RED Method', 'Rate, Errors, Duration for services; avoiding high-cardinality label explosions.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Prometheus Scraping & PromQL', 'Counters (rate/increase), Histograms (histogram_quantile), and recording rules.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Structured JSON Logs & Correlation IDs', 'Joining request_id/trace_id across proxy, app logs, and Loki/ELK.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Stand Up Prometheus + Grafana + Loki Stack', 'Scrape app /metrics and build a RED dashboard.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write PromQL Latency & Error Alerts', 'Alert on sustained 5xx > 1% for 5m without paging on 1-second blips.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important DevOps breadth: DevSecOps supply chain, secrets management, Ansible/Packer, GitOps, and incident response.', [
        tp(
          '8. DevSecOps & Software Supply Chain Security',
          'SAST (Semgrep), secret scanning (Gitleaks), SCA/Trivy CVE gates, SBOMs, and Cosign signing.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DEVSECOPS',
          [
            st('Shift-Left Security Gates in CI', 'Gitleaks for secrets, Semgrep for SAST, and Trivy for OS/library CVEs.', 'left', 'DEVSECOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('SBOM Generation (Syft) & Image Signing (Cosign)', 'Generating CycloneDX/SPDX bills of materials and keyless OIDC signing.', 'left', 'DEVSECOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Triaging CVEs Without Blocking Everything', 'Filtering fixable HIGH/CRITICAL CVEs vs unexploitable noise.', 'left', 'DEVSECOPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add Gitleaks + Trivy + Semgrep to CI', 'Block PRs with leaked secrets or critical fixable CVEs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Sign & Verify an Image with Cosign', 'Generate SBOM and verify signature before deploy.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Secrets Management & Zero-Trust CI/CD',
          'OIDC federation, SOPS + Age, HashiCorp Vault, dynamic DB credentials, and secret rotation.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SECRETS',
          [
            st('Eliminating Long-Lived Static Secrets', 'Replacing static cloud keys in CI with OIDC short-lived tokens.', 'left', 'SECRETS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Encrypted Secrets in Git (SOPS + Age/KMS)', 'Committing encrypted env files safely in GitOps repositories.', 'left', 'SECRETS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Dynamic Secrets & Lease Rotation (Vault)', 'Issuing short-TTL database credentials per pod/job automatically.', 'left', 'SECRETS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Encrypt Staging Secrets with SOPS + Age', 'Decrypt cleanly in CI/CD without exposing plaintext in logs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Configure Dynamic Postgres Leases in Vault', 'Verify automatic credential expiration and renewal.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Configuration Management (Ansible) & Golden Images (Packer)',
          'Immutable vs mutable infra, Packer VM images, Ansible inventory/roles, and idempotency.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CONFIG MGMT',
          [
            st('Immutable Infra vs Mutable Configuration', 'Baking OS + runtime into Packer AMIs vs patching live servers.', 'left', 'CONFIG MGMT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Ansible Playbooks, Roles & Handlers', 'Writing idempotent YAML tasks, templates, and notify handlers.', 'left', 'CONFIG MGMT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Dynamic Inventories & Check Mode', 'Targeting cloud tags and running --check --diff before applying.', 'left', 'CONFIG MGMT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Hardened VM Image with Packer + Ansible', 'Bake Docker, hardened SSH, and monitoring agent into an AMI/VM.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Verify Ansible Idempotency', 'Run playbook twice and confirm changed=0 on the second run.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. GitOps & Continuous Delivery (ArgoCD / Flux)',
          'Pull-based reconciliation vs push CI, App-of-Apps, drift auto-heal, and environment promotion.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'GITOPS',
          [
            st('Push CI vs Pull GitOps', 'Why pull-based controllers eliminate cluster-admin credentials in CI.', 'left', 'GITOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('ArgoCD / Flux Reconciliation Loop', 'Detecting out-of-sync cluster state and auto-healing manual kubectl edits.', 'left', 'GITOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Multi-Environment Promotion (Kustomize/Helm)', 'Promoting image tags across dev -> staging -> prod via Git PRs.', 'left', 'GITOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy an App to Kind via ArgoCD', 'Configure sync waves, health checks, and test self-heal on manual delete.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Set Up Image Updater / PR Promotion', 'Automate staging tag bump PR when CI pushes a new SHA.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Artifact & Container Registry Management',
          'OCI registries (GHCR/ECR/Harbor), immutable tags, retention/GC policies, and pull-through caches.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'REGISTRIES',
          [
            st('Immutable Tags vs Mutable :latest', 'Deploying by sha-XXXX or @sha256 digest for exact rollbacks.', 'left', 'REGISTRIES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Registry Cleanup & Retention Policies', 'Expiring untagged manifests and old PR preview images automatically.', 'left', 'REGISTRIES', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Pull-Through Proxy Caches', 'Avoiding Docker Hub rate limits and speeding up cluster pulls.', 'left', 'REGISTRIES', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Configure Registry Lifecycle Policy', 'Keep last 10 release tags and delete untagged images after 7 days.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Deploy by Immutable Image Digest', 'Update deployment manifest with @sha256 digest in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Incident Management, Runbooks & On-Call Hygiene',
          'Severity tiers, IC/Comms roles, actionable runbooks, alert fatigue reduction, and GameDays.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'INCIDENTS',
          [
            st('Incident Command & Roles', 'Incident Commander, Ops Lead, and Comms Lead preventing chaotic dogpiling.', 'left', 'INCIDENTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Every Alert Must Have a Runbook', 'Linking alerts directly to triage dashboards, mitigation steps, and owners.', 'left', 'INCIDENTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Pruning Noisy Alerts', 'Auditing alert-to-incident ratio and deleting unactionable pages.', 'left', 'INCIDENTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Concrete Service Runbook', 'Cover 5xx spike, DB pool exhaustion, and bad-deploy rollback commands.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run a 30-Minute Tabletop Incident Drill', 'Walk through detection, mitigation, status updates, and postmortem.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced DevOps: Platform Engineering (IDPs), Policy-as-Code, Chaos Engineering, progressive delivery, and capstone.', [
        tp(
          '14. Internal Developer Platforms (IDPs) & Golden Paths',
          'Self-service templates (Backstage/Cookiecutter), paved roads, cognitive load reduction, and platform SLAs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'PLATFORM ENG',
          [
            st('Platform-as-a-Product Mindset', 'Treating app developers as customers with paved golden paths.', 'left', 'PLATFORM ENG', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Golden Path Service Templates', 'Scaffolding repo + Dockerfile + CI + Terraform + alerts in one click.', 'left', 'PLATFORM ENG', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Self-Service Ephemeral Environments', 'Spinning up per-PR preview stacks and tearing them down on close.', 'left', 'PLATFORM ENG', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Golden-Path Service Template', 'Include CI, healthchecks, Prometheus metrics, and Helm/Terraform.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Automate PR Ephemeral Previews', 'Deploy per-PR namespace on open and destroy on PR close.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Policy as Code (OPA, Kyverno, Conftest)',
          'Rego/Kyverno policies, validating Terraform plans and K8s manifests in CI and admission controllers.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'POLICY AS CODE',
          [
            st('Shift-Left CI Policy Checks (Conftest/OPA)', 'Validating Terraform JSON plans and Dockerfiles before deploy.', 'left', 'POLICY AS CODE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Kubernetes Admission Policies (Kyverno)', 'Enforcing non-root, resource limits, and trusted registries in-cluster.', 'left', 'POLICY AS CODE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Audit Mode Before Enforce Mode', 'Measuring existing violations safely before blocking deployments.', 'left', 'POLICY AS CODE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Write a Conftest/OPA Policy for Terraform', 'Block public S3 buckets and missing cost-center tags in CI.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Enforce Non-Root Pods with Kyverno', 'Test policy in audit mode then switch to enforce.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Progressive Delivery (Argo Rollouts / Flagger)',
          'Automated canary analysis against Prometheus metrics, traffic shifting, and instant auto-rollback.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'PROGRESSIVE',
          [
            st('Metric-Driven Canary Analysis', 'Querying error rate & p95 latency during 5% -> 25% -> 50% steps.', 'left', 'PROGRESSIVE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Header-Based & Shadow Canary Routing', 'Testing internal QA traffic on new version before public exposure.', 'left', 'PROGRESSIVE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Automated Abort & Rollback', 'Reverting traffic automatically when AnalysisRun thresholds breach.', 'left', 'PROGRESSIVE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Configure an Argo Rollouts Canary Pipeline', 'Step 20% -> 50% -> 100% gated by Prometheus success-rate query.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Inject 500s to Verify Auto-Rollback', 'Confirm rollout aborts and restores 100% stable pods.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Chaos Engineering & Resilience Testing',
          'Steady-state hypotheses, fault injection (latency, packet loss, pod kill), and blast-radius limits.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'CHAOS',
          [
            st('Hypothesis-Driven Chaos Experiments', 'Defining steady-state metrics before injecting controlled faults.', 'left', 'CHAOS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Network & Dependency Fault Injection', 'Testing timeouts, retries, and circuit breakers under 500ms/5% loss.', 'left', 'CHAOS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Blast-Radius & Abort Controls', 'Starting in staging/game-days with instant kill-switches.', 'left', 'CHAOS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run a Controlled Fault-Injection Test', 'Kill a worker or inject Redis latency and verify graceful degradation.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Fix a Missing Timeout / Retry Storm', 'Add jittered exponential backoff after observing cascading failure.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Distributed Tracing & Profiling at Scale',
          'OpenTelemetry Collector pipelines, tail-based sampling, span-metrics, and continuous profiling.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'TRACING',
          [
            st('OTel Collector Architecture', 'Receivers, processors (batch/PII scrub), and exporters decoupled from apps.', 'left', 'TRACING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Head vs Tail-Based Sampling', 'Keeping 100% of errors and slow traces while sampling healthy 1%.', 'left', 'TRACING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Continuous Profiling (Pyroscope / Parca)', 'Always-on low-overhead flamegraphs correlated to traces.', 'left', 'TRACING', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Deploy OTel Collector with Tail Sampling', 'Keep all error/slow (>500ms) traces and sample normal traffic.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Correlate Logs, Metrics & Traces in Grafana', 'Click from p95 latency spike directly to culprit trace span.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. FinOps Automation & Green/Efficient Infra',
          'Right-sizing pipelines, off-hours dev shutdowns, CI runner optimization, and carbon/cost telemetry.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'EFFICIENCY',
          [
            st('CI Runner & Build Cost Optimization', 'Spot self-hosted runners, warm caches, and skipping docs-only builds.', 'left', 'EFFICIENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Off-Hours Environment Scheduling', 'Scaling dev/staging clusters down nights and weekends automatically.', 'left', 'EFFICIENCY', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Right-Sizing Requests vs Limits', 'Using VPA/Prometheus p99 usage to eliminate 3x over-provisioned RAM.', 'left', 'EFFICIENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Cut CI Pipeline Time & Cost by 40%', 'Add path filters, caching, and concurrency cancel-in-progress.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Audit & Rightsize Pod Requests', 'Compare requested CPU/RAM vs actual 14-day p99 usage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. End-to-End DevOps Delivery Platform Capstone',
          'Full automated delivery pipeline: Terraform + CI/DevSecOps + signed OCI image + GitOps/K8s + Prometheus/Grafana + runbook.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('CI + DevSecOps + Signed Artifacts', 'Lint, tests, Gitleaks, Trivy, Semgrep, Cosign, and immutable SHA deploy.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('IaC + Zero-Downtime CD / GitOps', 'Terraform-provisioned infra + rolling/canary deploy with graceful shutdown.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Observability & Incident Readiness', 'Prometheus/Grafana RED dashboard, alerts, and tested rollback runbook.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship Complete End-to-End DevOps Repo', 'Demonstrate code commit -> CI scan -> auto-deploy -> live metrics.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Execute Rollback & Postmortem Drill', 'Ship an intentional regression, alert fires, rollback cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'docker',
    category: 'Infrastructure',
    title: 'Docker & Containers',
    shortTitle: 'Docker & Containers',
    description: 'Complete Docker & Containers roadmap divided into 3 priority tiers covering container internals, Dockerfiles, multi-stage builds, Compose, networking, storage, security, and debugging.',
    difficulty: 'beginner',
    tags: ['docker', 'containers', 'dockerfile', 'compose', 'buildx', 'oci', 'security'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority container core: images vs containers, writing clean Dockerfiles, multi-stage builds, layer caching, volumes, networking, and Docker Compose.', [
        tp(
          '1. Containers vs VMs & OCI Architecture',
          'Shared host kernel, namespaces/cgroups, OCI images & layers, containerd/runc, and lifecycle commands.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FUNDAMENTALS',
          [
            st('Containers vs Virtual Machines', 'Process isolation on a shared Linux kernel vs full guest OS hypervisors.', 'left', 'FUNDAMENTALS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Images, Layers & Copy-on-Write', 'Read-only image layers plus a thin ephemeral writable container layer.', 'left', 'FUNDAMENTALS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Docker Engine, containerd & runc', 'How CLI talks to dockerd -> containerd -> OCI runtime runc.', 'left', 'FUNDAMENTALS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect Image Layers with docker history', 'Compare writable container diff using docker diff.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Master Daily Container Lifecycle CLI', 'Run, exec, logs -f, inspect, stats, and system prune cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Writing Clean, Deterministic Dockerfiles',
          'FROM pinning, WORKDIR, COPY vs ADD, ENV vs ARG, CMD vs ENTRYPOINT (exec form), and .dockerignore.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'DOCKERFILE',
          [
            st('Exec Form vs Shell Form (PID 1 Signals)', 'Why CMD ["node","app.js"] receives SIGTERM while shell form swallows it.', 'left', 'DOCKERFILE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('COPY vs ADD & .dockerignore Hygiene', 'Excluding .git, node_modules, .env, and build artifacts from build context.', 'left', 'DOCKERFILE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('ENV vs ARG & Pinning Base Tags', 'Build-time args vs runtime env vars and pinning minor/digest tags.', 'left', 'DOCKERFILE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Combining RUN Steps & Cleaning Caches', 'Removing apt lists and pip caches in the same RUN layer.', 'left', 'DOCKERFILE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fix a Bloated, Signal-Broken Dockerfile', 'Add .dockerignore, exec-form ENTRYPOINT, and non-root USER.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Verify SIGTERM Graceful Shutdown', 'Run docker stop and confirm exit code 0 under 1 second.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Build Cache & Multi-Stage Builds',
          'Instruction order for cache hits, BuildKit mount caches, separating builder from runtime, and distroless/alpine.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'MULTI-STAGE',
          [
            st('Layer Cache Invalidation Rules', 'Copying lockfiles and installing deps before copying application source.', 'left', 'MULTI-STAGE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Multi-Stage Builds (Builder -> Runtime)', 'Leaving compilers, SDKs, and dev deps behind for 5-20x smaller images.', 'left', 'MULTI-STAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Distroless, Alpine & Slim Tradeoffs', 'musl vs glibc quirks in Alpine vs Debian-slim vs zero-shell distroless.', 'left', 'MULTI-STAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('BuildKit Cache Mounts', 'Using --mount=type=cache for npm/pip/cargo/go caches across rebuilds.', 'left', 'MULTI-STAGE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Convert a 900MB Image to <80MB Multi-Stage', 'Compile Go/Node/Python wheels in builder and copy to slim/distroless.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Speed Up Rebuilds with BuildKit Cache Mount', 'Benchmark cold vs warm dependency rebuild times.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Persistent Storage: Volumes, Bind Mounts & tmpfs',
          'Named volumes vs bind mounts, permissions/UID mismatches, read-only mounts, and backup/restore.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'STORAGE',
          [
            st('Named Volumes vs Bind Mounts vs tmpfs', 'Managed DB persistence vs live dev code mounts vs RAM-only secrets.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Fixing Bind-Mount UID/GID Permissions', 'Matching container user UID with host ownership cleanly.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Read-Only Rootfs & Selective Mounts', 'Running --read-only containers with explicit /tmp tmpfs mounts.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Persist & Migrate a Postgres Named Volume', 'Back up volume data to a tarball and restore into a fresh volume.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run an App with --read-only Filesystem', 'Mount only writable cache/tmp paths and verify startup.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Container Networking & DNS',
          'Default vs user-defined bridge, embedded DNS, port publishing (-p), host/none networks, and cross-container debug.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'NETWORKING',
          [
            st('User-Defined Bridge & Service DNS', 'Why containers resolve each other by service name on custom bridges.', 'left', 'NETWORKING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Port Publishing (-p 127.0.0.1:8080:80)', 'Binding to localhost vs 0.0.0.0 and why UFW can be bypassed by Docker.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Network Isolation (internal: true)', 'Keeping backend databases unreachable from the internet.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Isolate Frontend & Backend Networks', 'Put DB on an internal-only network reachable only by the API.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Debug Connectivity with nicolaka/netshoot', 'Inspect DNS, TCP sockets, and routes inside a target container netns.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Docker Compose for Local & Single-Host Stacks',
          'compose.yaml, depends_on + service_healthy, profiles, watch/develop, env_file, and overrides.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'COMPOSE',
          [
            st('Services, Networks & Volumes in compose.yaml', 'Declarative multi-service stacks with clean resource naming.', 'left', 'COMPOSE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Startup Ordering with healthcheck + service_healthy', 'Why depends_on alone doesn’t wait for Postgres/Redis readiness.', 'left', 'COMPOSE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Profiles, Overrides & Compose Watch', 'Splitting dev hot-reload overrides from production-like compose files.', 'left', 'COMPOSE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 3-Tier Compose Stack (Proxy + API + DB)', 'Wire healthchecks so API starts only after Postgres is ready.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Add Optional Debug Profile (Adminer/Grafana)', 'Keep dev tools off by default via profiles: ["debug"].', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Healthchecks, Logging & Resource Limits',
          'HEALTHCHECK, memory/CPU limits, OOM behavior, json-file log rotation, and zombie reaping (--init).',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'RELIABILITY',
          [
            st('Container HEALTHCHECK Discipline', 'Interval, timeout, retries, start_period, and lightweight curl/binary checks.', 'left', 'RELIABILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('CPU & Memory Limits (--memory, --cpus)', 'Preventing one leaky container from OOM-killing the entire host.', 'left', 'RELIABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Log Rotation & Zombie Reaping (--init)', 'Setting max-size/max-file on json-file logs and using tini for PID 1.', 'left', 'RELIABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure Log Rotation & Resource Caps', 'Prevent disk exhaustion and verify cgroup limits via docker stats.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Test Zombie Process Reaping with --init', 'Compare ps output with and without tini PID 1.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important container breadth: security hardening, Buildx multi-arch, CI image pipelines, debugging, and rootless/Podman.', [
        tp(
          '8. Container Security Hardening',
          'Non-root USER, --cap-drop=ALL, no-new-privileges, avoiding docker.sock mounts, and Trivy scanning.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SECURITY',
          [
            st('Non-Root Execution & User Namespaces', 'Running as UID > 10000 and why container root is dangerous.', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Dropping Capabilities & no-new-privileges', '--cap-drop=ALL, --security-opt=no-new-privileges, and seccomp defaults.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('The /var/run/docker.sock Danger', 'Why mounting docker.sock equals full host root access.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Vulnerability Scanning (Trivy / Docker Scout)', 'Scanning base images in CI and patching OS packages early.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Harden a Container to Pass CIS/Trivy Checks', 'Add non-root USER, cap-drop ALL, read-only rootfs, and zero HIGH CVEs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Audit Secrets in Image Layers', 'Check docker history and BuildKit --mount=type=secret usage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. BuildKit Secrets, SSH Mounts & Multi-Arch (Buildx)',
          'Buildx builders, QEMU/native multi-platform (amd64/arm64), --mount=type=secret, and SBOM/provenance.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'BUILDX',
          [
            st('BuildKit Secret & SSH Mounts', 'Using private npm/pip tokens at build time without baking them into layers.', 'left', 'BUILDX', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Multi-Platform Images (linux/amd64, linux/arm64)', 'Building single manifest lists for Mac M-series and Graviton/x86 servers.', 'left', 'BUILDX', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Attestations (SBOM & SLSA Provenance)', 'Embedding build metadata directly into OCI image manifests.', 'left', 'BUILDX', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build with --mount=type=secret Safely', 'Verify secret never appears in docker history or final image.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build & Inspect a Multi-Arch Manifest', 'Create amd64+arm64 image with docker buildx imagetools inspect.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Debugging Distroless & Failing Containers',
          'docker debug / ephemeral containers, docker cp, inspect formatting, nsenter, and exit code triage (137/139/143).',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DEBUGGING',
          [
            st('Decoding Exit Codes (1, 126, 127, 137, 139, 143)', 'Distinguishing OOM kill (137) from SIGTERM (143) and segfault (139).', 'left', 'DEBUGGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Debugging Shell-Less Distroless Containers', 'Using docker debug or sharing pid/net namespaces with a toolbox container.', 'left', 'DEBUGGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Inspecting OOMKilled & Restart Loops', 'Reading docker inspect State.OOMKilled and last logs before crash.', 'left', 'DEBUGGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Debug a Distroless Container Without Adding sh', 'Attach a busybox/netshoot sidecar via --net=container:<id>.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Reproduce & Diagnose Exit Code 137', 'Trigger memory limit OOM and verify State.OOMKilled=true.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Docker in CI/CD & Testcontainers',
          'Registry auth, GHA layer caching, DinD vs sibling socket tradeoffs, and Testcontainers for real DB tests.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CI & TESTING',
          [
            st('CI Layer Caching (type=gha / registry cache)', 'Persisting intermediate BuildKit layers across ephemeral CI runners.', 'left', 'CI & TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Testcontainers for Integration Testing', 'Spinning up real ephemeral Postgres/Redis/Kafka inside unit/integration suites.', 'left', 'CI & TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Docker-in-Docker vs Rootless BuildKit', 'Running builds securely in CI without privileged host exposure.', 'left', 'CI & TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an Integration Test Using Testcontainers', 'Test migrations and queries against real Postgres in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Configure Registry Cache in GitHub Actions', 'Cut CI Docker build time by >50% on incremental PRs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Rootless Docker, Podman & Alternatives',
          'Rootless user namespaces, Podman daemonless architecture, systemd Quadlets, and Lima/Colima.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'ALTERNATIVES',
          [
            st('Rootless Docker & Subuid/Subgid', 'Running the daemon unprivileged so container escapes stay unprivileged.', 'left', 'ALTERNATIVES', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Podman Daemonless & Pod Support', 'Fork-exec model, drop-in docker alias, and systemd Quadlet integration.', 'left', 'ALTERNATIVES', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Mac/Windows VMs (OrbStack, Colima, WSL2)', 'Understanding VirtioFS/bind-mount performance differences off Linux.', 'left', 'ALTERNATIVES', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Run a Compose Stack Under Rootless / Podman', 'Verify non-root daemon PID and port >1024 / unprivileged ping rules.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Generate a Systemd Unit with Podman Quadlet', 'Manage a container cleanly via systemctl.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '13. Development Containers (Devcontainers)',
          'devcontainer.json, reproducible onboarding, VS Code / JetBrains remote containers, and Compose dev stacks.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'DEVEX',
          [
            st('Reproducible Team Onboarding', 'Pinning compilers, linters, and CLI tools in .devcontainer/devcontainer.json.', 'left', 'DEVEX', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Bind-Mount & Non-Root Dev User Alignment', 'Avoiding root-owned generated files in host workspaces.', 'left', 'DEVEX', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Features & Post-Create Hooks', 'Composing Node, Python, Terraform, and Docker-outside-of-Docker cleanly.', 'left', 'DEVEX', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Create a .devcontainer Setup for a Fullstack Repo', 'Auto-install deps and forward app + DB ports on startup.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Benchmark Named Volume vs Bind Mount Speed', 'Optimize node_modules/venv I/O inside devcontainers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced container topics: OCI image internals, Swarm/Nomad/K8s sizing, GPU containers, and production capstone.', [
        tp(
          '14. OCI Image Internals & Registry Mirrors',
          'Manifest lists, image config JSON, content-addressable blobs (sha256), crane/skopeo, and air-gapped bundles.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'OCI INTERNALS',
          [
            st('Image Manifests, Indexes & Content Addressing', 'How OCI registries store deduplicated tar+zstd/gzip blobs by sha256.', 'left', 'OCI INTERNALS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Inspecting & Copying Without Docker (crane/skopeo)', 'Mirroring multi-arch images between registries without pulling to disk.', 'left', 'OCI INTERNALS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('eStargz / Lazy Image Pulling', 'Streaming only needed file chunks to cut multi-GB ML container cold starts.', 'left', 'OCI INTERNALS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Inspect Remote Image Manifests with crane', 'Read architecture list, layer digests, and config env without pulling.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Mirror an Image Between Registries with skopeo', 'Copy multi-arch tags directly registry-to-registry.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Orchestration Sizing: Compose vs Swarm vs Nomad vs K8s',
          'Single-VM Compose + reverse proxy, Docker Swarm simplicity, HashiCorp Nomad, and when Kubernetes is warranted.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'ORCHESTRATION',
          [
            st('When Single-VM Compose Wins', 'Serving 90% of early/mid apps cleanly with Caddy + Compose + backups.', 'left', 'ORCHESTRATION', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Docker Swarm & HashiCorp Nomad', 'Low-ops multi-node scheduling before paying the Kubernetes complexity tax.', 'left', 'ORCHESTRATION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Signals You Outgrew Single-Host Compose', 'Multi-region HA, strict tenant isolation, custom operators, or 20+ teams.', 'left', 'ORCHESTRATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Deploy a Single-VM Compose Stack Behind Caddy', 'Configure auto-TLS, watchtower/CI SSH deploy, and volume backups.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Compare Swarm Stack vs Kubernetes YAML', 'Translate a 3-service compose file to see operational tradeoffs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. GPU Containers (NVIDIA Container Toolkit)',
          'CUDA base images, host driver vs container toolkit coupling, Compose device reservations, and VRAM sharing.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'GPU CONTAINERS',
          [
            st('Host Driver vs Container CUDA Toolkit', 'Why containers share the host NVIDIA kernel driver via CDI/toolkit.', 'left', 'GPU CONTAINERS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Reserving GPUs in Docker & Compose', 'deploy.resources.reservations.devices and NVIDIA_VISIBLE_DEVICES.', 'left', 'GPU CONTAINERS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Keeping ML/CUDA Images Under Control', 'Using runtime vs devel images and caching model weights on volumes.', 'left', 'GPU CONTAINERS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Configure Compose GPU Reservation', 'Expose GPU to PyTorch/vLLM service and verify nvidia-smi inside.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Shrink an ML Image by Separating Weights', 'Mount HuggingFace cache volume instead of baking 10GB into layers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Windows Containers & Cross-OS Quirks',
          'Linux containers on Windows (WSL2), native Windows Server containers, and CRLF/case-sensitivity bugs.',
          { difficulty: 'beginner', hours: 1.5, badge: 'alternative' },
          'CROSS-OS',
          [
            st('CRLF Line Endings & Shebang Failures', 'Why Windows checkouts cause "exec: no such file" on #!/bin/sh scripts.', 'left', 'CROSS-OS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Case-Sensitive Linux vs Case-Insensitive Hosts', 'Catching import Foo vs foo.js bugs that pass on Mac/Windows.', 'left', 'CROSS-OS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('.gitattributes * text=auto eol=lf', 'Enforcing LF endings for shell scripts across developer laptops.', 'left', 'CROSS-OS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Add .gitattributes for Cross-OS Builds', 'Verify entrypoint scripts keep LF endings on Windows and Linux.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Diagnose a Broken Entrypoint Shebang', 'Spot \\r\\n with file/cat -A and fix cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Running Databases & Stateful Workloads in Containers',
          'When to containerize DBs vs managed RDS, shared memory (/dev/shm), fsync durability, and graceful shutdown.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'STATEFUL',
          [
            st('Postgres /dev/shm & Memory Tuning', 'Increasing shm_size for parallel queries and avoiding container OOMs.', 'left', 'STATEFUL', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Volume Durability & Backup Discipline', 'Never relying on container restarts; scheduling pg_dump/wal-g backups.', 'left', 'STATEFUL', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Major Version Upgrades in Containers', 'Why bumping image postgres:15 -> 16 breaks data dir without pg_upgrade.', 'left', 'STATEFUL', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Configure Postgres with Custom shm_size & Backups', 'Run automated pg_dump cron sidecar and test restore.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Simulate a Postgres Major-Version Pitfall', 'Pin exact major tags and document pg_upgrade volume migration.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Custom Docker Networks, Macvlan & Traffic Shaping',
          'IPvlan/Macvlan L2 networks, DNS round-robin, and tc/Toxiproxy fault simulation in Compose.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'ADVANCED NET',
          [
            st('Bridge vs Host vs Macvlan/IPvlan', 'Assigning LAN IPs directly to containers vs host-port performance.', 'left', 'ADVANCED NET', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Simulating Network Latency in Compose', 'Using Toxiproxy sidecars to test app timeouts and retries locally.', 'left', 'ADVANCED NET', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('MTU Mismatches in Overlay/VPN Networks', 'Diagnosing stalled TLS handshakes caused by 1500 vs 1420 MTU.', 'left', 'ADVANCED NET', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Inject 300ms Latency via Toxiproxy in Compose', 'Verify API circuit breaker trips cleanly instead of hanging.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Inspect Bridge veth Pairs & iptables/nftables', 'Trace packet path from container eth0 to docker0 bridge.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Production Container Platform Capstone',
          'Ship a hardened multi-stage Compose stack with Caddy TLS, healthchecks, non-root read-only services, Trivy scan, and automated backups.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Hardened Multi-Stage Images', 'Distroless/slim runtime, non-root UID, BuildKit cache, and zero HIGH CVEs.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Isolated Compose Topology', 'Caddy TLS edge, internal DB network, healthchecks, and resource limits.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Operational Hygiene', 'Log rotation, automated DB backup + restore test, and CI multi-arch build.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy & Stress-Test Complete Container Stack', 'Verify zero-downtime restart, OOM protection, and internal isolation.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Run Full Security & Backup Audit', 'Confirm Trivy clean, non-root UID, and successful volume restore.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'kubernetes',
    category: 'Infrastructure',
    title: 'Kubernetes',
    shortTitle: 'Kubernetes',
    description: 'Complete Kubernetes roadmap divided into 3 priority tiers covering control plane architecture, Pods/Deployments, Services/Ingress, Config/Secrets, StatefulSets/Storage, RBAC, Helm/Kustomize, and production troubleshooting.',
    difficulty: 'intermediate',
    tags: ['kubernetes', 'k8s', 'helm', 'ingress', 'rbac', 'argocd', 'observability'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Kubernetes core: architecture, Pods & Probes, Deployments & Rollouts, Services & DNS, Ingress/Gateway API, ConfigMaps & Secrets, Requests/Limits, and kubectl triage.', [
        tp(
          '1. Control Plane, Nodes & Reconciliation Loop',
          'API Server, etcd, kube-scheduler, controller-manager, kubelet, kube-proxy, and declarative desired state.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'ARCHITECTURE',
          [
            st('Control Plane Components', 'API Server as single source of truth, etcd Raft store, scheduler, and controllers.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Worker Node Components', 'kubelet pod lifecycle, containerd CRI runtime, and kube-proxy/CNI networking.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Declarative Reconciliation Loops', 'Level-triggered controllers continuously driving actual state toward spec.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Spin Up Local Kind / k3d Cluster', 'Inspect kube-system pods, node conditions, and API resources.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Trace a Pod Creation Flow', 'Watch kubectl get events -w from Pending -> Scheduled -> ContainerCreating -> Running.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Pods, Multi-Container Patterns & Probes',
          'Pod lifecycle, initContainers, sidecars, startup/readiness/liveness probes, and graceful termination.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'PODS',
          [
            st('Pod Lifecycle & Phase Transitions', 'Pending, Running, Succeeded, Failed, CrashLoopBackOff, and ImagePullBackOff.', 'left', 'PODS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Readiness vs Liveness vs Startup Probes', 'Stopping traffic (readiness) vs restarting stuck processes (liveness) without probe storms.', 'left', 'PODS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Init Containers & Native Sidecars', 'Pre-flight dependency checks and restartable sidecars (log/proxy agents).', 'left', 'PODS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Graceful Shutdown (preStop & terminationGracePeriodSeconds)', 'Draining connections before SIGKILL during pod eviction.', 'left', 'PODS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure Readiness + Startup + preStop Hook', 'Verify zero dropped requests during pod deletion under load.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Debug CrashLoopBackOff & OOMKilled', 'Use kubectl describe, logs --previous, and exit code inspection.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Deployments, ReplicaSets & Rolling Updates',
          'maxSurge, maxUnavailable, revisionHistoryLimit, rollback, and DaemonSets/Jobs/CronJobs.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'WORKLOADS',
          [
            st('Deployment -> ReplicaSet -> Pod Hierarchy', 'How Deployments orchestrate zero-downtime ReplicaSet transitions.', 'left', 'WORKLOADS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('RollingUpdate Tuning & Rollbacks', 'maxSurge, maxUnavailable, minReadySeconds, and kubectl rollout undo.', 'left', 'WORKLOADS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Jobs, CronJobs & DaemonSets', 'Batch completion, concurrencyPolicy (Forbid/Replace), and node-per-pod agents.', 'left', 'WORKLOADS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Execute Rolling Update & Instant Rollback', 'Deploy bad image tag, observe readiness gate, and rollout undo.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write a CronJob with History & Deadline Limits', 'Set startingDeadlineSeconds and successfulJobsHistoryLimit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Services, Endpoints & CoreDNS',
          'ClusterIP, NodePort, LoadBalancer, Headless Services, EndpointSlices, and CoreDNS service discovery.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SERVICES',
          [
            st('ClusterIP, NodePort & LoadBalancer', 'Virtual service IPs, kube-proxy iptables/IPVS/eBPF rules, and cloud LB provisioning.', 'left', 'SERVICES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('CoreDNS & Cross-Namespace Resolution', 'service.namespace.svc.cluster.local and ndots:5 DNS lookup behavior.', 'left', 'SERVICES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('EndpointSlices & Headless Services', 'Direct pod A-record discovery for StatefulSets and client-side load balancing.', 'left', 'SERVICES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Test Service DNS & EndpointSlice Failover', 'Verify pod readiness removal immediately drops pod IP from EndpointSlice.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Debug a Broken Service Selector', 'Diagnose empty Endpoints when label selectors mismatch pod labels.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Ingress & Gateway API',
          'Ingress controllers (NGINX/Traefik), TLS termination with cert-manager, path/host routing, and Gateway API.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TRAFFIC EDGE',
          [
            st('Ingress Resources & Controllers', 'Host/path routing, TLS secrets, and controller-specific annotations.', 'left', 'TRAFFIC EDGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Kubernetes Gateway API', 'Role-oriented GatewayClass, Gateway, and HTTPRoute with native traffic splitting.', 'left', 'TRAFFIC EDGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Automated TLS with cert-manager', 'ClusterIssuer, ACME HTTP-01/DNS-01, and automatic Secret renewal.', 'left', 'TRAFFIC EDGE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Expose Two Services via HTTPRoute / Ingress', 'Route /api and /web with TLS termination and header matching.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Configure 90/10 Weighted Canary Split', 'Split traffic cleanly using Gateway API HTTPRoute weights.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. ConfigMaps, Secrets & External Secrets',
          'Env vars vs volume mounts, immutable ConfigMaps, Secret base64/encryption-at-rest, and External Secrets Operator.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CONFIGURATION',
          [
            st('ConfigMaps & Secrets Injection', 'envFrom vs subPath volume mounts and automatic kubelet volume sync.', 'left', 'CONFIGURATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Why Base64 Secrets Are Not Encrypted', 'Etcd KMS encryption at rest and RBAC scoping for Secret reads.', 'left', 'CONFIGURATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('External Secrets Operator & Sealed Secrets', 'Syncing AWS/Vault/GCP secrets into cluster Secrets without Git leaks.', 'left', 'CONFIGURATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Mount ConfigMap + Secret Cleanly', 'Trigger safe rollout restart on config hash change via Kustomize/Helm.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Audit Secret Access in Namespace', 'Restrict Secret get/list to specific ServiceAccounts only.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Resource Requests, Limits, QoS & Scheduling',
          'CPU throttling vs Memory OOMKill, QoS classes (Guaranteed/Burstable/BestEffort), taints/tolerations, and affinity.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SCHEDULING',
          [
            st('CPU Requests/Limits vs Memory Requests/Limits', 'Why CPU is compressible (throttled) while memory overage triggers OOMKill.', 'left', 'SCHEDULING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('QoS Classes & Eviction Order', 'Guaranteed, Burstable, and BestEffort priority under node memory pressure.', 'left', 'SCHEDULING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('NodeSelector, Affinity & Taints/Tolerations', 'Pinning GPU/spot workloads and spreading replicas via topologySpreadConstraints.', 'left', 'SCHEDULING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add TopologySpreadConstraints for Multi-AZ HA', 'Ensure replicas never stack onto a single node or availability zone.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Diagnose Pending Pod Scheduling Failures', 'Read FailedScheduling events for insufficient CPU/memory or taints.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. kubectl Troubleshooting & Ephemeral Debuggers',
          'events, logs, exec, port-forward, kubectl debug ephemeral containers, and systematic triage.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TROUBLESHOOTING',
          [
            st('Systematic Pod & Network Triage', 'describe -> events -> logs -> endpoints -> exec/netshoot.', 'left', 'TROUBLESHOOTING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Ephemeral Debug Containers (kubectl debug)', 'Attaching a netshoot/busybox container to a distroless pod without restart.', 'left', 'TROUBLESHOOTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('jsonpath & Custom Columns Productivity', 'Querying node capacity, pod IPs, and restart counts across namespaces.', 'left', 'TROUBLESHOOTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Debug a Distroless Crash with kubectl debug', 'Inspect filesystem and network sockets in a failing pod.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Triage 5 Broken Manifests in Kind', 'Fix bad probe path, missing PVC, typo selector, OOM limit, and taint.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important Kubernetes breadth: StatefulSets & Storage, Autoscaling (HPA/KEDA/Karpenter), RBAC & NetworkPolicies, Helm/Kustomize, and PodDisruptionBudgets.', [
        tp(
          '9. Persistent Volumes, StorageClasses & StatefulSets',
          'PV/PVC binding, CSI drivers, dynamic provisioning, volumeClaimTemplates, and ordered stable identities.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'STORAGE & STATE',
          [
            st('PV, PVC & StorageClass Lifecycle', 'Dynamic CSI provisioning, ReclaimPolicy (Retain vs Delete), and WaitForFirstConsumer.', 'left', 'STORAGE & STATE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('StatefulSet Guarantees', 'Stable pod hostnames (app-0, app-1), Headless DNS, and per-pod PVCs.', 'left', 'STORAGE & STATE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Volume Expansion & Snapshots', 'Online PVC resizing and CSI VolumeSnapshot backups.', 'left', 'STORAGE & STATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy a 3-Replica StatefulSet with Storage', 'Verify stable DNS names and data persistence after pod deletion.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test WaitForFirstConsumer AZ Binding', 'Confirm PVC binds in the same AZ as the scheduled pod.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Autoscaling: HPA, VPA, KEDA & Node Scaling',
          'HorizontalPodAutoscaler, metrics-server, KEDA queue scaling, and Cluster Autoscaler / Karpenter.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'AUTOSCALING',
          [
            st('HPA & Stabilization Windows', 'Scaling on CPU/memory/custom metrics and avoiding thrashing.', 'left', 'AUTOSCALING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Event-Driven Scaling with KEDA', 'Scaling workers from 0 to N on SQS/Kafka lag or Prometheus queries.', 'left', 'AUTOSCALING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Node Provisioning (Karpenter / Cluster Autoscaler)', 'Right-sizing nodes quickly on Pending pods and consolidating idle nodes.', 'left', 'AUTOSCALING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure HPA with Load Test Verification', 'Drive traffic with hey/k6 and watch replicas scale out and back in.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write a KEDA ScaledObject for Queue Depth', 'Scale consumer pods on Redis/RabbitMQ list length.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. RBAC, ServiceAccounts & Pod Security Standards',
          'Roles/ClusterRoles, Bindings, projected SA tokens, Pod Security Admission (Restricted), and SecurityContext.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SECURITY',
          [
            st('RBAC Least-Privilege Design', 'Role vs ClusterRole, avoiding wildcards, and kubectl auth can-i verification.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Workload ServiceAccounts & OIDC/IRSA', 'Disabling automountServiceAccountToken when pods don’t call the K8s API.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Pod Security Standards (Restricted Profile)', 'runAsNonRoot, allowPrivilegeEscalation: false, capabilities drop ALL, seccomp.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Enforce Restricted Pod Security on Namespace', 'Update Deployment securityContext until admission accepts it cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test RBAC Permissions with kubectl auth can-i', 'Create a read-only CI viewer Role and verify denied mutations.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. NetworkPolicies & Zero-Trust Pod Networking',
          'CNI enforcement (Cilium/Calico), default-deny ingress/egress, namespace/pod selectors, and DNS egress.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'NETPOL',
          [
            st('Default-Deny Ingress & Egress Baseline', 'Why all pods talk freely by default until a NetworkPolicy selects them.', 'left', 'NETPOL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Allowing Explicit App-to-DB & CoreDNS Traffic', 'Never forgetting UDP/TCP port 53 egress to kube-system CoreDNS.', 'left', 'NETPOL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cilium eBPF L7 & Hubble Observability', 'Inspecting live pod-to-pod flows and DNS drops.', 'left', 'NETPOL', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Lock Down a Namespace with Default-Deny', 'Allow only Ingress -> API -> DB + CoreDNS and verify blocked lateral curls.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Debug a Broken NetworkPolicy', 'Fix missing port 53 DNS egress causing app timeouts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Helm & Kustomize Packaging',
          'Kustomize bases/overlays vs Helm charts/values/templates, helm diff/upgrade --atomic, and OCI chart registries.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'PACKAGING',
          [
            st('Kustomize Overlays & ConfigMapGenerator', 'Patching dev/staging/prod YAML without template syntax + auto rollout hashes.', 'left', 'PACKAGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Helm Charts, Values & Hooks', 'Templating reusable apps, values schema validation, and helm upgrade --atomic.', 'left', 'PACKAGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('When to Choose Kustomize vs Helm', 'Using Helm for third-party add-ons and Kustomize (or post-rendering) for apps.', 'left', 'PACKAGING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Base + Staging/Prod Kustomize Overlays', 'Verify rendered manifests with kubectl kustomize and kubeconform.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Package & Lint a Custom Helm Chart', 'Run helm lint, helm template, and test --atomic rollback.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '14. Availability: PodDisruptionBudgets & Upgrades',
          'Voluntary vs involuntary disruptions, PDB minAvailable/maxUnavailable, node drains, and cluster upgrades.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'AVAILABILITY',
          [
            st('PodDisruptionBudgets (PDBs)', 'Protecting multi-replica services during kubectl drain and node upgrades.', 'left', 'AVAILABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Safe PDB Math (Avoiding Drain Deadlocks)', 'Why minAvailable: 1 on a 1-replica deployment blocks node maintenance forever.', 'left', 'AVAILABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cluster Upgrade Discipline', 'Control plane first, one minor version at a time, and checking deprecated APIs.', 'left', 'AVAILABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Test PDB Protection During Node Drain', 'Cordon and drain a Kind worker node while running curl availability check.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Scan Manifests for Deprecated APIs (pluto)', 'Catch removed API versions before upgrading Kubernetes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced K8s: Operators/CRDs, Service Mesh, Multi-Cluster/GitOps, Observability stacks, and Capstone.', [
        tp(
          '15. Custom Resource Definitions (CRDs) & Operators',
          'Extending the K8s API, controller-runtime reconcile loops, finalizers, and operator patterns.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'EXTENSIBILITY',
          [
            st('CRDs & OpenAPI Schema Validation', 'Defining custom API kinds with structural schemas and status subresources.', 'left', 'EXTENSIBILITY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Operator Reconciliation & Finalizers', 'Idempotent level-triggered controllers and safe external cleanup.', 'left', 'EXTENSIBILITY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Using Mature Operators (CNPG, Strimzi)', 'Running Postgres/Kafka safely via battle-tested community operators.', 'left', 'EXTENSIBILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Deploy CloudNativePG Operator in Kind', 'Provision a primary+replica Postgres cluster with automated backup.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Inspect CRD Status & Finalizers', 'Trace how an operator updates status conditions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Service Mesh (Istio Ambient / Linkerd / Cilium)',
          'mTLS identity (SPIFFE), L7 retries/timeouts, sidecar vs sidecarless ambient/eBPF, and when to skip a mesh.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'SERVICE MESH',
          [
            st('Automatic mTLS & Workload Identity', 'Zero-config encrypted pod-to-pod traffic with SPIFFE certificates.', 'left', 'SERVICE MESH', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Sidecar vs Sidecarless (Ambient / Cilium)', 'Reducing RAM/CPU proxy overhead per pod with node-level ztunnel/eBPF.', 'left', 'SERVICE MESH', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Do You Actually Need a Service Mesh?', 'Evaluating Ingress/Gateway API + OTel before taking on mesh complexity.', 'left', 'SERVICE MESH', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Enable Linkerd / Istio mTLS on Two Services', 'Verify encrypted pod-to-pod traffic and inspect golden L7 metrics.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Configure Mesh Circuit Breaking & Timeout', 'Fail fast on flaky upstream dependency without code changes.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Cluster Observability (kube-prometheus-stack)',
          'kube-state-metrics, cAdvisor, node-exporter, ServiceMonitors, and Kubernetes-specific alerts.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'OBSERVABILITY',
          [
            st('Cluster Metrics Sources', 'kube-state-metrics (desired vs ready) + cAdvisor (CPU/RAM) + node-exporter.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('ServiceMonitor & PodMonitor CRDs', 'Declarative Prometheus scrape discovery for application namespaces.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Actionable K8s Alerts', 'KubePodCrashLooping, KubeDeploymentReplicasMismatch, and PVC near-full.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy kube-prometheus-stack via Helm', 'Add a ServiceMonitor for your app and view Pod CPU throttling dashboard.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Query CPU Throttling Ratio in PromQL', 'Identify pods starved by overly tight CPU limits.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '18. Admission Control & Supply Chain Policy (Kyverno)',
          'Validating/Mutating webhooks, Kyverno policies, cosign image verification, and PSS enforcement.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'ADMISSION',
          [
            st('Mutating vs Validating Admission Webhooks', 'Order of execution and avoiding webhook failure deadlocks on kube-system.', 'left', 'ADMISSION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Kyverno ClusterPolicies', 'Blocking :latest tags, requiring resource limits, and verifying Cosign signatures.', 'left', 'ADMISSION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Policy Exceptions & Audit Reports', 'Tracking violations cleanly without breaking emergency hotfixes.', 'left', 'ADMISSION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Write a Kyverno Policy Blocking :latest Tags', 'Verify pod creation fails on :latest and succeeds on @sha256.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Verify Cosign Image Signature at Admission', 'Block unsigned container images from entering prod namespace.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. etcd Backup, Disaster Recovery & Multi-Cluster',
          'etcd snapshots, Velero cluster/PV backups, and multi-cluster DNS/failover patterns.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'DR & BACKUP',
          [
            st('etcd Snapshot & Restore Mechanics', 'Backing up cluster state and restoring quorum safely.', 'left', 'DR & BACKUP', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Velero for Namespaces & Persistent Volumes', 'Scheduled backup of manifests + CSI snapshots to object storage.', 'left', 'DR & BACKUP', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Stateless Multi-Cluster Active-Active', 'Global DNS/Anycast routing across independent regional clusters.', 'left', 'DR & BACKUP', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Backup & Restore a Namespace with Velero', 'Delete a StatefulSet + PVC and restore from Velero snapshot.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Practice etcdctl Snapshot Save & Verify', 'Inspect snapshot status and hash integrity.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Production Kubernetes Platform Capstone',
          'Deploy a full production-grade stack on Kind/Cloud K8s with GitOps (ArgoCD), Restricted PSS, NetworkPolicies, HPA, PDB, and Prometheus.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Hardened Workloads & Zero-Trust Network', 'Restricted SecurityContext, PDB, topology spread, and default-deny NetPol.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('GitOps + Gateway + Autoscaling', 'ArgoCD Kustomize/Helm sync, Gateway API TLS route, and HPA/KEDA.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Observability & Chaos Verification', 'ServiceMonitor + Grafana dashboard + live node drain resilience test.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship Full GitOps Kubernetes Repo', 'Bootstrap entire cluster state from zero using ArgoCD App-of-Apps.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Run Node Drain & Crash Recovery Drill', 'Verify zero 5xx errors during load test + worker node drain.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'sre',
    category: 'Infrastructure',
    title: 'Site Reliability Engineering (SRE)',
    shortTitle: 'SRE',
    description: 'Complete SRE roadmap divided into 3 priority tiers covering SLIs/SLOs, error budgets, observability, incident command, blameless postmortems, capacity planning, toil automation, and chaos engineering.',
    difficulty: 'intermediate',
    tags: ['sre', 'slo', 'sli', 'observability', 'incidents', 'reliability', 'chaos'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority SRE core: SLIs/SLOs/SLAs, error budgets, symptom-based alerting, incident command, blameless postmortems, and distributed system failure modes.', [
        tp(
          '1. SLIs, SLOs, SLAs & Error Budgets',
          'User-centric availability/latency SLIs, realistic SLO targets, error budget policy, and release velocity balance.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'SLO CORE',
          [
            st('Choosing Meaningful User-Facing SLIs', 'Availability (good/valid requests) and latency (p95/p99) measured near the user.', 'left', 'SLO CORE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Setting SLOs vs Contractual SLAs', 'Why 100% is the wrong target and keeping SLO tighter than external SLA.', 'left', 'SLO CORE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Error Budgets & Consequence Policies', 'Spending budget on velocity vs freezing risky launches when budget burns out.', 'left', 'SLO CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an SLO Spec for an API Service', 'Define numerator/denominator SLIs, 28-day target, and budget freeze policy.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Calculate Remaining Error Budget', 'Convert 99.9% and 99.95% monthly SLOs into allowed bad minutes/requests.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Multi-Window Burn-Rate Alerting',
          'Why threshold alerts fail, fast vs slow burn rates, multi-window pairs (1h/5m, 6h/30m), and zero-noise paging.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ALERTING',
          [
            st('Symptom-Based vs Cause-Based Alerts', 'Paging on user error-budget burn instead of transient CPU spikes.', 'left', 'ALERTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Error Budget Burn Rate Math', 'How 14.4x burn exhausts a 30-day budget in 50 hours (2% in 1 hour).', 'left', 'ALERTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Multi-Window Pairing (Short + Long)', 'Requiring both 1h and 5m windows to fire so alerts resolve rapidly after fix.', 'left', 'ALERTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement PromQL Burn-Rate Alert Rules', 'Write Sloth/Prometheus fast-burn (page) and slow-burn (ticket) rules.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Audit & Delete Noisy Legacy Alerts', 'Classify past 30 days of pages into actionable vs false-positive.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Observability Architecture (Metrics, Logs, Traces)',
          'High-cardinality tracing, RED/USE methods, exemplar linking, and tail sampling.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'OBSERVABILITY',
          [
            st('Metrics vs Structured Logs vs Traces', 'Aggregatable counters/histograms vs rich high-cardinality event context.', 'left', 'OBSERVABILITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Histograms, Quantiles & Exemplars', 'Why averaging p95 across pods is mathematically wrong; using PromQL histograms.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Distributed Context Propagation', 'W3C traceparent headers across HTTP, gRPC, and async message queues.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Instrument OpenTelemetry Metrics + Traces', 'Connect Prometheus exemplars directly to Grafana Tempo/Jaeger traces.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fix a Broken Avg-of-Percentiles Dashboard', 'Replace client-side p95 averages with histogram_quantile.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Incident Command & Live Triage',
          'ICS roles (IC, Ops, Comms, Scribe), severity definitions, war-room hygiene, and mitigation-first mindset.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'INCIDENTS',
          [
            st('Mitigate First, Root-Cause Later', 'Rolling back or shedding load to stop customer bleeding before deep forensics.', 'left', 'INCIDENTS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Incident Command System (ICS) Roles', 'Clear IC authority, dedicated Comms Lead, and structured handoffs.', 'left', 'INCIDENTS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Status Pages & Stakeholder Cadence', 'Writing clear, honest, time-boxed updates without internal jargon.', 'left', 'INCIDENTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Team Incident Response Playbook', 'Define SEV1-SEV3 criteria, Slack/PagerDuty escalation, and role checklists.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Lead a Simulated SEV1 War-Room Drill', 'Practice 15-minute triage, rollback decision, and customer status update.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Blameless Postmortems & Systemic Fixes',
          'Psychological safety, timeline reconstruction, 5-whys alternatives (contributing factors), and tracked action items.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'POSTMORTEMS',
          [
            st('Why "Human Error" Is Never a Root Cause', 'Designing guardrails, automation, and safer UX instead of blaming operators.', 'left', 'POSTMORTEMS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Accurate Timelines & Detection/Mitigation Gaps', 'Measuring TTD, TTM, and TTR to find where tooling slowed recovery.', 'left', 'POSTMORTEMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Action Items With Owners & SLO Priority', 'Ensuring P0 reliability fixes actually get scheduled and completed.', 'left', 'POSTMORTEMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Complete Blameless Postmortem', 'Analyze a real or simulated outage with timeline, impact, and 4 concrete fixes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Review & Rewrite a Blame-Heavy Postmortem', 'Convert "engineer ran wrong command" into missing guardrails/dry-run checks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Resilience Patterns (Timeouts, Retries, Circuit Breakers)',
          'Deadline propagation, exponential backoff with jitter, retry storms, circuit breakers, and bulkheads.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'RESILIENCE',
          [
            st('Timeouts & Deadline Propagation', 'Bounding every network call and cancelling downstream work when caller times out.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Retry Amplification & Jittered Backoff', 'Why naive retries cause 10x retry storms during partial brownouts.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Circuit Breakers & Bulkheads', 'Failing fast on unhealthy dependencies and isolating thread/connection pools.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simulate a Retry Storm & Fix It', 'Add full-jitter exponential backoff + circuit breaker and measure recovery.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Audit HTTP/DB Clients for Missing Timeouts', 'Enforce explicit connect, read, and total request deadlines.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Load Shedding, Rate Limiting & Graceful Degradation',
          'Token bucket/leaky bucket, priority-based load shedding, adaptive concurrency, and static fallbacks.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'OVERLOAD',
          [
            st('Little’s Law & Queueing Collapse', 'Why unbounded queues spike tail latency to infinity during overload.', 'left', 'OVERLOAD', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Priority-Based Load Shedding', 'Dropping non-critical background/cheap traffic early to save core checkout.', 'left', 'OVERLOAD', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Graceful Degradation & Stale-While-Error', 'Serving cached/default responses when personalization/recommendations fail.', 'left', 'OVERLOAD', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Priority Load Shedding Middleware', 'Reject low-priority requests with 503 + Retry-After above concurrency cap.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a Stale-Cache Fallback', 'Return cached catalog data seamlessly when upstream DB times out.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important SRE breadth: toil reduction & automation, capacity planning & load testing, release engineering, on-call health, and DR.', [
        tp(
          '8. Eliminating Toil & Safe Automation',
          'Defining toil vs engineering, 50% engineering cap, self-service tooling, and automation safety guards.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'TOIL & AUTO',
          [
            st('Identifying & Measuring Toil', 'Manual, repetitive, automatable, tactical work scaling linearly with traffic.', 'left', 'TOIL & AUTO', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Automation Safety (Dry-Run, Rate Limits, Canary)', 'Preventing an automated script from wiping 100% of prod in 2 seconds.', 'left', 'TOIL & AUTO', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Self-Service Runbooks & ChatOps', 'Empowering developers to run safe diagnostics without paging SRE.', 'left', 'TOIL & AUTO', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Track & Rank Top 5 Toil Tasks', 'Estimate weekly hours saved and automate the highest-ROI repeatable fix.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Add Dry-Run & Blast-Radius Caps to a Script', 'Require confirmation when impacting >10% of fleet.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Capacity Planning & Load Testing',
          'Demand forecasting, headroom for N+1/AZ failures, k6/Locust load tests, and bottleneck saturation.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CAPACITY',
          [
            st('Headroom Math (N+1 & Single-AZ Loss)', 'Sizing clusters to survive peak traffic minus an entire availability zone.', 'left', 'CAPACITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Realistic Load Testing (Open vs Closed Loops)', 'Avoiding coordinated omission with open-arrival-rate k6/Locust scenarios.', 'left', 'CAPACITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Finding the First Breaking Bottleneck', 'DB connections, NAT ports, DNS conntrack, and lock contention under stress.', 'left', 'CAPACITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a Soak & Spike Load Test with k6', 'Ramp to 3x expected peak and pinpoint the first saturation point.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a Quarterly Capacity Forecast Sheet', 'Model CPU, RAM, DB IOPS, and connection pool headroom vs growth.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Release Engineering & Progressive Rollouts',
          'Canary analysis, feature flags, automated rollback triggers, and change-correlation dashboards.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'RELEASES',
          [
            st('Correlating Deployments with Regressions', 'Overlaying deploy markers on latency/error Grafana panels.', 'left', 'RELEASES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Automated Canary Verification', 'Comparing baseline vs canary error rate and p99 before promoting.', 'left', 'RELEASES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Safe Config & Feature Flag Rollouts', 'Gradual percentage rollouts and schema validation on dynamic config.', 'left', 'RELEASES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Overlay Deploy Annotations in Grafana', 'Send CI deploy events to Grafana and correlate with latency shifts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write an Automated Canary Gate Script', 'Abort rollout if canary 5xx > 2x baseline or p99 degrades > 20%.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. On-Call Sustainability & Cognitive Load',
          'Rotation fairness, handoff rituals, maximum pages-per-shift targets, and runbook quality.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'ON-CALL',
          [
            st('Healthy On-Call Metrics', 'Measuring pages-per-shift (<2), off-hours interruptions, and sleep disruption.', 'left', 'ON-CALL', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Effective Shift Handoffs', 'Reviewing active alerts, ongoing incidents, and risky upcoming deploys.', 'left', 'ON-CALL', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Escalation Paths & Shadowing', 'Onboarding new engineers with shadowed shifts before primary rotation.', 'left', 'ON-CALL', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Design a Weekly On-Call Handoff Template', 'Include open incidents, noisy alerts muted, and error budget status.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Audit Runbooks for Top 5 Pages', 'Ensure every alert links to exact queries and one-command mitigations.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Disaster Recovery, Backups & GameDays',
          'RPO/RTO validation, regional failover drills, split-brain prevention, and GameDay exercises.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DR & GAMEDAYS',
          [
            st('Designing & Testing Failover Runbooks', 'Avoiding hidden dependencies on the failed region (auth, DNS, CI, secrets).', 'left', 'DR & GAMEDAYS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Automated Backup Restore Verification', 'Continuously restoring backups into staging and running data integrity checks.', 'left', 'DR & GAMEDAYS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Running Quarterly GameDays', 'Scheduled realistic failure drills during business hours with clear abort.', 'left', 'DR & GAMEDAYS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Execute a Live DB Backup Restore Drill', 'Measure actual RTO from trigger to verified healthy query.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Plan a 1-Hour Team GameDay Scenario', 'Script dependency outage, expected alerts, and observer checklist.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Dependency Mapping & Blast Radius Reduction',
          'Critical path analysis, hard vs soft dependencies, bulkhead isolation, and cellular architectures.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'ARCHITECTURE',
          [
            st('Hard vs Soft Dependency Audits', 'Ensuring an analytics/email outage can never block login or checkout.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cell-Based & Sharded Isolation', 'Capping blast radius to 1 cell (e.g., 5% of tenants) per failure.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Single Points of Failure (SPOFs)', 'Hunting shared NATs, single-AZ caches, and global config pushes.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Map Critical Path Dependencies for Your App', 'Classify every downstream call as hard or soft and add fallback for soft.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Eliminate a Single Point of Failure', 'Move a single-instance dependency to multi-AZ or async queue.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced SRE: Chaos Engineering, Distributed Consensus reliability, Production Readiness Reviews, and Capstone.', [
        tp(
          '14. Chaos Engineering & Continuous Verification',
          'Steady-state metrics, fault injection (Chaos Mesh/Litmus/Gremlin), blast-radius guards, and game-days.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'CHAOS ENG',
          [
            st('Principles of Chaos Engineering', 'Defining steady state, forming hypotheses, and minimizing blast radius.', 'left', 'CHAOS ENG', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Injecting Latency, Packet Drop & Clock Skew', 'Uncovering missing timeouts, split-brain bugs, and pool leaks early.', 'left', 'CHAOS ENG', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Automating Chaos in Staging CI', 'Running continuous resilience regressions alongside functional tests.', 'left', 'CHAOS ENG', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run a Chaos Mesh / Toxiproxy Experiment', 'Inject 20% packet loss to cache and verify SLO stays green.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Document & Fix an Uncovered Failure Mode', 'Patch missing timeout or pool exhaustion discovered during chaos.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Production Readiness Reviews (PRR)',
          'Pre-launch checklists covering SLOs, monitoring, backups, security, capacity, and rollback.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'PRR',
          [
            st('PRR Consultation Before Launch', 'Reviewing architecture, failure modes, and runbooks early—not the night before.', 'left', 'PRR', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Launch Gate Criteria', 'Verifying load test, alerts, dashboards, secrets, and tested rollback.', 'left', 'PRR', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Graduating Services to SRE Support', 'Shared ownership contracts and error budget governance.', 'left', 'PRR', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Create a Concise 1-Page PRR Checklist', 'Cover SLOs, observability, overload protection, DR, and runbooks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Conduct a Mock PRR on a Sample Service', 'Identify 5 production readiness gaps and prioritize fixes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Distributed Consensus & Split-Brain Reliability',
          'Raft/Paxos intuition, fencing tokens, distributed locks (Redlock pitfalls), and clock skew.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'DISTRIBUTED',
          [
            st('Quorum & Split-Brain Prevention', 'Odd-numbered consensus nodes (3/5), leader leases, and network partitions.', 'left', 'DISTRIBUTED', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Fencing Tokens Over Naive Locks', 'Why GC pauses break lease-only locks without monotonic fencing tokens.', 'left', 'DISTRIBUTED', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Clock Skew & Monotonic Time', 'Why NTP jumps break wall-clock ordering; using monotonic clocks & logical time.', 'left', 'DISTRIBUTED', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Simulate a Network Partition on 3-Node Quorum', 'Verify minority partition refuses writes while majority elects new leader.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Implement Fencing-Token Validation', 'Reject stale lock-holder writes on the storage layer.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Synthetic Monitoring & Global Probing',
          'Blackbox exporter, multi-region canary checks, TLS expiry probes, and user-journey synthetics.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SYNTHETICS',
          [
            st('Blackbox HTTP/DNS/TLS Probing', 'Detecting external DNS/CDN/TLS failures even when internal pods look green.', 'left', 'SYNTHETICS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Multi-Step User Journey Synthetics', 'Running headless login/checkout probes every 5 minutes from edge regions.', 'left', 'SYNTHETICS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Avoiding Synthetic Alert Noise', 'Requiring 2+ regions to fail before paging on external probes.', 'left', 'SYNTHETICS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Deploy Blackbox Exporter + TLS Expiry Alert', 'Alert 14 days before certificate expiration and on external 5xx.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Build a Playwright Synthetic Check', 'Measure end-to-end login + API response time from outside the VPC.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Database & Queue Reliability Engineering',
          'Connection pool exhaustion (PgBouncer), replication lag, vacuum/bloat, and Kafka consumer lag.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'DATA RELIABILITY',
          [
            st('Connection Pool Sizing & PgBouncer', 'Why 500 app pods opening 20 connections each kills Postgres.', 'left', 'DATA RELIABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Replication Lag & Stale Reads', 'Monitoring replica lag and falling back to primary for read-your-writes.', 'left', 'DATA RELIABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Queue Backlogs & Poison Messages', 'Detecting consumer lag growth rate and isolating poison pills to DLQs.', 'left', 'DATA RELIABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Configure PgBouncer Transaction Pooling', 'Benchmark connection overhead under 500 concurrent clients.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Build a Queue Lag Time-to-Drain Alert', 'Alert when estimated drain time exceeds SLA rather than raw message count.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. FinOps & Reliability-Cost Tradeoffs',
          'Cost per nine of availability, multi-region cost multipliers, and telemetry cardinality budgets.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'COST & NINES',
          [
            st('The Exponential Cost of Extra Nines', 'Why 99.99% costs ~3-5x more than 99.9% and when business value justifies it.', 'left', 'COST & NINES', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Observability Cost & Cardinality Control', 'Dropping noisy debug logs and high-cardinality labels before ingestion.', 'left', 'COST & NINES', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Reliability ROI Framing', 'Translating downtime cost/hour into concrete engineering investment.', 'left', 'COST & NINES', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Audit Telemetry Cardinality & Log Volume', 'Cut observability ingestion cost by 30% without losing SLI visibility.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Present a Reliability vs Cost Proposal', 'Compare 99.9% Single-Region vs 99.99% Multi-Region TCO.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Production SRE Reliability Capstone',
          'Build & stress-test a resilient service with SLO burn-rate alerts, OTel tracing, circuit breakers, load shedding, and a postmortem.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('SLOs, Burn-Rate Alerts & OTel Dashboards', '28-day error budget, multi-window PromQL alerts, and trace-linked panels.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Overload & Dependency Protection', 'Timeouts, jittered retries, circuit breaker, and priority load shedding.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('GameDay, Chaos & Postmortem', 'Inject dependency failure + 3x load spike, recover cleanly, and document.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Full SRE Chaos + Load GameDay', 'Verify burn-rate alert fires, shedding protects core API, and SLO holds.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Publish Complete PRR + Postmortem Pack', 'Deliver SLO spec, runbook, dashboard JSON, and drill postmortem.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'database-administration',
    category: 'Infrastructure',
    title: 'Database Administration (DBA)',
    shortTitle: 'DBA',
    description: 'Complete Database Administration roadmap divided into 3 priority tiers covering Postgres/MySQL internals, indexing, query tuning, transactions/locks, replication, backups/PITR, zero-downtime migrations, and HA.',
    difficulty: 'intermediate',
    tags: ['dba', 'postgresql', 'mysql', 'indexing', 'replication', 'backup', 'performance'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority DBA core: storage & MVCC internals, B-tree/composite indexes, EXPLAIN ANALYZE tuning, locks & isolation, connection pooling, backups/PITR, and safe schema migrations.', [
        tp(
          '1. Relational Engine Architecture, WAL & MVCC',
          'Pages/buffers, shared_buffers/InnoDB buffer pool, Write-Ahead Logging (WAL), and MVCC tuple visibility.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'INTERNALS',
          [
            st('Buffer Pool, Dirty Pages & Checkpoints', 'How reads/writes hit memory first and checkpoints flush safely to disk.', 'left', 'INTERNALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write-Ahead Logging (WAL / Redo Log)', 'Guaranteeing crash recovery and durability before data-page writes.', 'left', 'INTERNALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('MVCC (Multi-Version Concurrency Control)', 'Why readers don’t block writers, dead tuples, and Postgres vacuum vs MySQL undo.', 'left', 'INTERNALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect Buffer Hit Ratio & WAL Activity', 'Query pg_stat_bgwriter / pg_stat_database on a running workload.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Observe MVCC Dead Tuples & Vacuum', 'Run bulk updates, check pg_stat_user_tables n_dead_tup, and vacuum.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Indexing Mastery (B-Tree, Composite, Partial, GIN)',
          'Index selectivity, leftmost prefix rule, covering indexes (INCLUDE), partial indexes, and write amplification.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'INDEXING',
          [
            st('B-Tree Structure & Leftmost Prefix Rule', 'Column ordering in composite indexes (equality first, then range).', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Covering Indexes (INCLUDE) & Index-Only Scans', 'Avoiding heap fetches completely when visibility map is clean.', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Partial, Expression & GIN/JSONB Indexes', 'Indexing only active rows (WHERE deleted_at IS NULL) and JSONB/FTS.', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Index Write Penalty & Unused Index Cleanup', 'Why over-indexing slows INSERT/UPDATE and wastes RAM.', 'left', 'INDEXING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Optimize 5 Slow Queries with Composite/Partial Indexes', 'Verify Index Only Scan and >10x latency drop in EXPLAIN ANALYZE.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Find Unused & Duplicate Indexes', 'Query pg_stat_user_indexes to safely identify bloat indexes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Query Plans & EXPLAIN (ANALYZE, BUFFERS)',
          'Seq Scan vs Index Scan, Nested Loop vs Hash Join vs Merge Join, cardinality misestimates, and pg_stat_statements.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'QUERY TUNING',
          [
            st('Reading EXPLAIN (ANALYZE, BUFFERS)', 'Distinguishing estimated vs actual rows, shared hit/read blocks, and loops.', 'left', 'QUERY TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Join Algorithms: Nested Loop, Hash, Merge', 'When planner picks Hash Join vs Nested Loop and work_mem spills to disk.', 'left', 'QUERY TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Top-Offender Mining (pg_stat_statements)', 'Finding queries consuming 80% of total_exec_time and I/O.', 'left', 'QUERY TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Diagnose a Bad Planner Estimate & Disk Spill', 'Inspect Buffers temp read/written and fix with ANALYZE/work_mem/index.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Rank Top 10 Queries by Total Time', 'Use pg_stat_statements to prioritize highest-impact query rewrites.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Transactions, Isolation Levels & Locking',
          'Read Committed vs Repeatable Read vs Serializable, row locks, table locks, deadlocks, and lock timeouts.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CONCURRENCY',
          [
            st('Isolation Levels & Anomalies', 'Dirty/non-repeatable/phantom reads, snapshot isolation, and write skew.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Row Locks, Advisory Locks & Deadlocks', 'SELECT ... FOR UPDATE SKIP LOCKED and consistent lock ordering.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Lock Queueing & statement_timeout / lock_timeout', 'Preventing an ALTER TABLE waiting on a long query from blocking all reads.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Reproduce & Resolve a Deadlock', 'Inspect pg_locks / pg_stat_activity blocking tree and fix lock order.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a Safe Job Queue with SKIP LOCKED', 'Verify concurrent workers never double-claim rows.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Connection Pooling & Memory Tuning',
          'Why too many DB connections thrash CPU, PgBouncer transaction vs session pooling, and memory parameters.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'POOLING',
          [
            st('Connection Overhead & Sizing Formula', 'Why max_connections=2000 kills throughput vs optimal active pool sizing.', 'left', 'POOLING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('PgBouncer Pooling Modes', 'Session vs Transaction vs Statement pooling and prepared statement caveats.', 'left', 'POOLING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Core Memory Parameters', 'Tuning shared_buffers, effective_cache_size, work_mem, and maintenance_work_mem.', 'left', 'POOLING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy PgBouncer in Front of Postgres', 'Run pgbench with 400 clients via 25 pooled backend connections.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Tune Postgres Config for a 16GB RAM Host', 'Calculate safe shared_buffers and work_mem without OOM risk.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Backups, WAL Archiving & Point-in-Time Recovery (PITR)',
          'Logical (pg_dump) vs physical (pgBackRest/Barman) backups, WAL archiving, and restoring to exact timestamps.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'BACKUP & PITR',
          [
            st('Logical vs Physical Backups', 'pg_dump/mysqldump portability vs fast physical block-level backups.', 'left', 'BACKUP & PITR', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Continuous WAL Archiving & PITR', 'Replaying WAL segments after base backup to recover 1 second before DROP TABLE.', 'left', 'BACKUP & PITR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Backup Verification & Offsite Immutability', 'Testing restores automatically and protecting backups from ransomware.', 'left', 'BACKUP & PITR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Perform a Full PITR Restore Drill', 'Take base backup, insert rows, accidentally delete table, restore prior state.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Automate Nightly Backup + Restore Smoke Test', 'Verify row counts and checksums in an isolated restore container.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Zero-Downtime Schema Migrations',
          'CONCURRENTLY index creation, NOT VALID constraints, lock_timeout retries, and expand-and-contract.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MIGRATIONS',
          [
            st('Lock-Free Index & Constraint Creation', 'CREATE INDEX CONCURRENTLY and ADD CONSTRAINT ... NOT VALID + VALIDATE.', 'left', 'MIGRATIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Safe Column Additions, Defaults & Drops', 'Metadata-only defaults (PG 11+) vs dangerous full-table rewrites.', 'left', 'MIGRATIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Expand-and-Contract Multi-Step Changes', 'Dual-writing, backfilling in small batches, and dropping old columns last.', 'left', 'MIGRATIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a Live Migration Under Traffic', 'Add index CONCURRENTLY and constraint NOT VALID with lock_timeout.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Batch-Backfill 1M Rows Without Lock/Bloat', 'Update in 5,000-row chunks with sleep and vacuum headroom.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important DBA breadth: replication & HA failover, vacuum & bloat control, partitioning, security/auditing, and monitoring.', [
        tp(
          '8. Replication & High Availability (Patroni / Read Replicas)',
          'Physical streaming vs logical replication, async vs sync commit, replication slots, and automatic failover.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'REPLICATION',
          [
            st('Streaming Physical vs Logical Replication', 'Byte-identical hot standbys vs selective table/major-version CDC.', 'left', 'REPLICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Async vs Synchronous Replication Tradeoffs', 'Zero data loss latency penalty vs fast async with tiny RPO.', 'left', 'REPLICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Replication Slot Bloat Hazards', 'How an offline replica with an active slot can fill primary WAL disk.', 'left', 'REPLICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Patroni & Automated Failover', 'Leader election via etcd/Consul and fencing split-brain primaries.', 'left', 'REPLICATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Set Up Primary + Streaming Standby', 'Verify replication lag, promote standby, and inspect timeline switch.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Configure Read-Only Replica Routing', 'Send heavy analytics queries to replica with lag awareness.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Autovacuum Tuning, Bloat & Wraparound Prevention',
          'Dead tuple cleanup, autovacuum cost/scale-factor tuning, transaction ID wraparound, and pg_repack.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MAINTENANCE',
          [
            st('Tuning Autovacuum for High-Churn Tables', 'Lowering scale_factor per-table so huge tables vacuum often enough.', 'left', 'MAINTENANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Transaction ID (XID) Wraparound', 'Monitoring age(relfrozenxid) so the DB never halts in emergency mode.', 'left', 'MAINTENANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Online Bloat Removal (pg_repack)', 'Reclaiming bloated table/index space without VACUUM FULL exclusive locks.', 'left', 'MAINTENANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Tune Per-Table Autovacuum Settings', 'Configure aggressive scale_factor=0.02 on a high-update queue table.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Monitor XID Age & Table Bloat', 'Build a query alerting on wraparound > 50% and bloat > 40%.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Table Partitioning & Archival Lifecycle',
          'Declarative range/list/hash partitioning, partition pruning, fast DROP/DETACH archival, and cold-tiering.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'PARTITIONING',
          [
            st('When to Partition (and When Not To)', 'Managing 100GB+ time-series/event tables for fast drops and smaller indexes.', 'left', 'PARTITIONING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Partition Pruning & Key Selection', 'Ensuring queries include partition key in WHERE to avoid scanning all partitions.', 'left', 'PARTITIONING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Zero-Bloat Retention with DETACH/DROP', 'Dropping old monthly partitions in milliseconds instead of massive DELETEs.', 'left', 'PARTITIONING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Convert an Events Table to Monthly Partitions', 'Verify partition pruning in EXPLAIN and detach an old month cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Export Detached Partition to Parquet/S3', 'Archive cold history cheaply before dropping from primary.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Database Security, RBAC & Audit Logging',
          'Least-privilege roles, pg_hba.conf/TLS, Row-Level Security (RLS), pgaudit, and PII masking.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SECURITY',
          [
            st('Role Separation (Admin vs Migrator vs App)', 'App runtime role with DML-only (no CREATE/DROP/TRUNCATE).', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('TLS Enforcement & pg_hba.conf', 'scram-sha-256 auth, hostssl rules, and client certificate verification.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Row-Level Security (RLS) & Auditing', 'Tenant isolation policies in Postgres and pgaudit compliance trails.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Separate App, ReadOnly & Migrator Roles', 'Verify app user cannot ALTER tables or read other schemas.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement Multi-Tenant RLS Policy', 'Enforce tenant_id isolation automatically via session setting.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. DBA Observability & Incident Triage',
          'postgres_exporter, pg_stat_activity, wait events, lock trees, IOPS/CPU correlation, and slow-query logs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MONITORING',
          [
            st('Wait Event Analysis', 'Distinguishing CPU-bound vs Lock vs IO/WALWrite wait bottlenecks.', 'left', 'MONITORING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Active Query & Blocker Diagnostics', 'Finding idle-in-transaction zombies holding locks and snapshots.', 'left', 'MONITORING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Key DBA Dashboards', 'Connections, TPS, cache hit, replication lag, checkpoint spikes, and disk.', 'left', 'MONITORING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a 1-File DBA Emergency Triage Script', 'Show blockers, long-running queries, idle-in-tx, and XID age.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Stand Up postgres_exporter + Grafana', 'Visualize wait events, cache hit ratio, and dead tuples.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. MySQL / InnoDB & NoSQL Operational Parity',
          'InnoDB clustered PKs, gap locks, Redis persistence (RDB/AOF) & eviction, and MongoDB replica sets.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'MULTI-ENGINE',
          [
            st('InnoDB Clustered Primary Key & Gap Locks', 'Why random UUID PKs fragment InnoDB B-trees and how next-key locks work.', 'left', 'MULTI-ENGINE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Redis Operations (Eviction, RDB/AOF, Big Keys)', 'Avoiding KEYS *, tuning maxmemory-policy, and spotting hot/big keys.', 'left', 'MULTI-ENGINE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Document Store Ops (MongoDB)', 'Replica set writeConcerns, oplog sizing, and index RAM fit.', 'left', 'MULTI-ENGINE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Benchmark Sequential vs Random UUIDv4 in InnoDB', 'Measure page splits, size bloat, and insert throughput.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Audit Redis Memory & Slowlog', 'Use SCAN/MEMORY USAGE safely to find oversized keys.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced DBA: major upgrades, CDC/Debezium, sharding/Citus, data masking, and production capstone.', [
        tp(
          '14. Major Version Upgrades & Logical Migration',
          'pg_upgrade (--link), logical replication zero-downtime major upgrades, and post-upgrade ANALYZE.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'UPGRADES',
          [
            st('In-Place pg_upgrade --link', 'Fast hard-link metadata upgrade with mandatory pre-check and backup.', 'left', 'UPGRADES', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Zero-Downtime Logical Replication Upgrade', 'Streaming changes from PG 14 -> PG 16 and cutting over in seconds.', 'left', 'UPGRADES', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Sequence Sync & Post-Upgrade ANALYZE', 'Remembering logical replication doesn’t sync sequence values automatically.', 'left', 'UPGRADES', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Practice Logical Replication Major Upgrade', 'Upgrade a live table from PG 15 to PG 17 and sync sequences.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Write a Pre/Post Upgrade Checklist', 'Include extension checks, ANALYZE, and rollback cutoff.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Change Data Capture (Debezium & Logical Decoding)',
          'Outbox pattern, WAL logical slots, Debezium/Kafka streaming, and replication slot safety.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'CDC',
          [
            st('WAL Logical Decoding & Publications', 'Streaming row-level inserts/updates/deletes without polling DB.', 'left', 'CDC', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Transactional Outbox Pattern', 'Atomic DB commit + event publish without dual-write inconsistency.', 'left', 'CDC', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Monitoring CDC Lag & WAL Retention', 'Alerting before a stalled Debezium connector fills primary disk.', 'left', 'CDC', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Implement Transactional Outbox + CDC', 'Stream Postgres outbox rows into Kafka/consumer cleanly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Set WAL Disk Cap (max_slot_wal_keep_size)', 'Protect primary availability when a CDC consumer goes offline.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Horizontal Sharding & Distributed SQL',
          'Vertical scaling limits, read/write splitting, Citus/Vitess sharding keys, and cross-shard query pain.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'SHARDING',
          [
            st('Exhausting Vertical + Read-Replica Scaling First', 'Why sharding is a last resort after indexing, pooling, and partitioning.', 'left', 'SHARDING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Shard Key Selection & Co-Location', 'Choosing tenant_id or user_id so 95% of queries stay single-shard.', 'left', 'SHARDING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Distributed SQL (CockroachDB / Citus / Vitess)', 'Resharding without downtime and distributed 2PC latency tradeoffs.', 'left', 'SHARDING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Shard a Multi-Tenant Schema in Citus', 'Distribute tables by tenant_id and inspect single-shard query plans.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Analyze Cross-Shard Join Impact', 'Benchmark co-located vs distributed joins.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Data Masking & Staging Sanitization',
          'Anonymizing PII before seeding dev/staging, deterministic pseudonyms, and synthetic data.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'PRIVACY',
          [
            st('Why Prod Dumps in Staging Are a Breach Risk', 'Stripping emails, tokens, and PII automatically in restore pipelines.', 'left', 'PRIVACY', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Static vs Dynamic Masking (pg_anonymizer)', 'Preserving referential integrity and data shapes while hiding PII.', 'left', 'PRIVACY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Subsetting Large Production Databases', 'Extracting a consistent 5% relational slice for fast dev environments.', 'left', 'PRIVACY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build an Automated Staging Anonymizer', 'Restore dump, mask PII columns, and verify zero real emails remain.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Subset a Multi-Table Schema Cleanly', 'Preserve all foreign keys across a 10% tenant sample.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Storage Hardware, IOPS & Filesystem Tuning',
          'NVMe vs cloud EBS/gp3, IOPS/throughput bursting, XFS/ext4 mount options, and checksums.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'HARDWARE',
          [
            st('Cloud Storage Throttling & Burst Credits', 'Why gp3/io2 provisioned IOPS prevents sudden 3pm latency cliffs.', 'left', 'HARDWARE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Data Checksums & Silent Corruption', 'Enabling data-checksums at initdb to detect storage bit-rot early.', 'left', 'HARDWARE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Linux Scheduler, Read-Ahead & HugePages', 'Configuring HugePages for large shared_buffers on dedicated DB hosts.', 'left', 'HARDWARE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Benchmark Disk Random I/O with fio', 'Measure 8k random read/write IOPS and sync latency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Verify Checksum & HugePages Status', 'Check vm.nr_hugepages and data_checksums on Postgres.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Cloud Managed DB Ops (RDS / Aurora / Cloud SQL)',
          'Parameter groups, storage autoscaling traps, blue-green upgrades, IAM DB auth, and RDS Proxy.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'CLOUD DBA',
          [
            st('Managed DBs Still Need DBA Discipline', 'Slow queries, lock storms, vacuum bloat, and connection limits still break RDS.', 'left', 'CLOUD DBA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Blue-Green Managed Upgrades & Failover Tests', 'Testing Multi-AZ failover latency and zero-downtime parameter changes.', 'left', 'CLOUD DBA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('IAM Auth & Performance Insights', 'Eliminating static DB passwords and reading wait-event flamebars.', 'left', 'CLOUD DBA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Benchmark Multi-AZ Failover Recovery', 'Measure app reconnection time during forced primary reboot.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Tune Custom RDS Parameter Group', 'Configure log_min_duration_statement, lock_timeout, and pg_stat_statements.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '20. Production DBA Operations Capstone',
          'Stand up HA Postgres + PgBouncer + automated PITR + Prometheus monitoring + zero-downtime migration & failover drill.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('HA Cluster + Pooling + Security', 'Primary/standby replication, PgBouncer pool, TLS, and least-privilege roles.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Tuning, Partitioning & Zero-Downtime DDL', 'Indexed workload, partitioned event table, and CONCURRENTLY migration.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('PITR & Failover Verification', 'Automated backup, full PITR recovery test, and Grafana DBA dashboard.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Full DBA Chaos & PITR Drill', 'Simulate accidental table drop + primary crash and recover cleanly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Deliver Query & Index Audit Report', 'Benchmark 5x p95 speedup via EXPLAIN (ANALYZE, BUFFERS).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'network-engineering',
    category: 'Infrastructure',
    title: 'Network Engineering',
    shortTitle: 'Networking',
    description: 'Complete Network Engineering roadmap divided into 3 priority tiers covering OSI/TCP-IP, IPv4/IPv6 subnetting, switching/VLANs, routing (OSPF/BGP), DNS/HTTP/TLS, NAT/firewalls, and packet analysis.',
    difficulty: 'intermediate',
    tags: ['networking', 'tcp-ip', 'bgp', 'dns', 'tls', 'wireshark', 'vlans'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority networking core: OSI/TCP-IP encapsulation, IPv4/IPv6 CIDR subnetting, ARP & Ethernet switching, TCP/UDP mechanics, DNS resolution, HTTP/TLS, and Wireshark/tcpdump.', [
        tp(
          '1. OSI & TCP/IP Models, Encapsulation & MTU',
          'L2 frames, L3 packets, L4 segments, L7 payloads, MTU/MSS, fragmentation, and Path MTU Discovery.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'MODELS & MTU',
          [
            st('Encapsulation Across Layers 2-7', 'MAC headers -> IP headers -> TCP/UDP headers -> application payload.', 'left', 'MODELS & MTU', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('MTU, MSS & Path MTU Discovery (PMTUD)', 'Why 1500-byte MTU + VPN overhead causes black-hole TLS stalls when ICMP is blocked.', 'left', 'MODELS & MTU', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Half-Duplex vs Full-Duplex & Link Speeds', 'Bandwidth vs latency vs jitter vs packet loss fundamentals.', 'left', 'MODELS & MTU', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect Full Packet Headers in Wireshark', 'Trace Ethernet, IPv4, TCP, and HTTP headers in a single frame.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Test Path MTU with ping -M do -s', 'Find exact fragmentation threshold across a VPN/tunnel path.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. IPv4 / IPv6 Addressing & CIDR Subnetting',
          'Binary masks, VLSM, private RFC1918/CGNAT ranges, IPv6 SLAAC/prefixes, and supernetting.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'IP & CIDR',
          [
            st('CIDR Notation & Binary Subnetting', 'Calculating network, broadcast, usable host range, and /24 vs /26 splits.', 'left', 'IP & CIDR', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('RFC1918, Loopback, Link-Local & CGNAT', '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16, 100.64.0.0/10.', 'left', 'IP & CIDR', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('IPv6 Fundamentals', '128-bit hex notation, :: compression, link-local fe80::, and /64 subnets.', 'left', 'IP & CIDR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a VLSM Subnet Plan for a Cloud/Office', 'Allocate non-overlapping subnets for prod, staging, DBs, and VPN.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Practice Mental /24-/30 Subnet Drills', 'Compute usable IPs and subnet membership for 10 CIDR pairs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Ethernet Switching, ARP & VLANs',
          'MAC learning tables, ARP resolution, 802.1Q VLAN tagging, trunk vs access ports, and STP loop prevention.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'LAYER 2',
          [
            st('MAC Address Tables & ARP', 'Broadcast ARP requests, gratuitous ARP, and L2 forwarding within a subnet.', 'left', 'LAYER 2', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('802.1Q VLANs (Access vs Trunk Ports)', 'Segmenting broadcast domains logically with 4-byte VLAN tags.', 'left', 'LAYER 2', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Spanning Tree Protocol (STP/RSTP)', 'Preventing L2 broadcast storms on redundant switch topologies.', 'left', 'LAYER 2', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect ARP Cache & MAC Table Behavior', 'Use ip neigh / arp -a and capture ARP broadcast in tcpdump.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Configure Segmented VLANs in Lab', 'Isolate Management, Guest, and Server VLANs with 802.1Q trunking.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. TCP, UDP & Transport Mechanics',
          '3-way handshake, sequence/ACK numbers, flow control (window), congestion control (CUBIC/BBR), and TIME_WAIT.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TRANSPORT',
          [
            st('TCP 3-Way Handshake & Teardown', 'SYN, SYN-ACK, ACK, FIN/RST, and why TIME_WAIT prevents stale packets.', 'left', 'TRANSPORT', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Sliding Window, Retransmits & Dup-ACKs', 'Flow control (rwnd) vs congestion window (cwnd) and fast retransmit.', 'left', 'TRANSPORT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('UDP & QUIC (HTTP/3)', 'Connectionless datagrams, head-of-line blocking elimination in QUIC.', 'left', 'TRANSPORT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Diagnose TCP Retransmissions in Wireshark', 'Filter tcp.analysis.retransmission and inspect RTT spikes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Inspect Socket States with ss -tanp', 'Observe ESTABLISHED, SYN_RECV, CLOSE_WAIT (app leak!), and TIME_WAIT.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. DNS Architecture & Resolution Troubleshooting',
          'Recursive vs authoritative, A/AAAA/CNAME/MX/TXT/SRV, TTL caching, DNSSEC, and split-horizon DNS.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DNS',
          [
            st('Recursive Resolvers -> Root -> TLD -> Authoritative', 'Full resolution chain and negative caching (NXDOMAIN SOA minimum TTL).', 'left', 'DNS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Core Record Types & Apex CNAME Limits', 'A, AAAA, CNAME, ALIAS/ANAME, TXT (SPF/DKIM), SRV, and CAA.', 'left', 'DNS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Split-Horizon DNS & Private Zones', 'Resolving internal.corp privately inside VPC/VPN while keeping public separate.', 'left', 'DNS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace Full DNS Chain with dig +trace', 'Inspect delegation, TTLs, and authoritative NS responses.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Debug a Broken DNS Migration', 'Plan low-TTL pre-cutover and diagnose stale resolver cache.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. HTTP/1.1, HTTP/2, HTTP/3 & TLS 1.3',
          'TLS handshake, X.509 certificate chains, SNI, ALPN, HTTP/2 multiplexing, and keep-alive tuning.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'HTTP & TLS',
          [
            st('TLS 1.2 vs TLS 1.3 Handshake', '1-RTT handshake, ECDHE forward secrecy, SNI, and ALPN negotiation.', 'left', 'HTTP & TLS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('PKI, Root CAs & Intermediate Chains', 'Why missing intermediate certs fail in curl/Go even if browsers cache them.', 'left', 'HTTP & TLS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('HTTP/1.1 Keep-Alive vs HTTP/2 vs HTTP/3', 'Multiplexed streams, TCP HoL blocking vs QUIC stream independence.', 'left', 'HTTP & TLS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect TLS Handshake & Chain with openssl s_client', 'Verify SANs, intermediate chain, cipher suite, and OCSP/expiry.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Profile DNS/TCP/TLS/TTFB Breakdown with curl', 'Measure per-phase milliseconds using curl -w format variables.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. NAT, Firewalls & Load Balancing Fundamentals',
          'SNAT/DNAT/PAT, conntrack tables, stateful firewalls, L4 DSR/NAT vs L7 reverse proxy load balancing.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'NAT & LB',
          [
            st('SNAT, DNAT & Port Exhaustion', 'How PAT maps 65k ephemeral ports and what happens when conntrack fills.', 'left', 'NAT & LB', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Stateful Firewalls & Asymmetric Routing', 'Why stateful firewalls drop packets when return traffic takes another path.', 'left', 'NAT & LB', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('L4 vs L7 Load Balancing & Health Checks', 'Connection-level forwarding vs HTTP path/header routing and X-Forwarded-For.', 'left', 'NAT & LB', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace SNAT/DNAT with conntrack / tcpdump', 'Observe source IP/port translation across a Linux router.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Simulate Asymmetric Routing Failure', 'Observe stateful firewall drops and fix with symmetric return.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Network Diagnostics & Packet Capture',
          'ping, traceroute/mtr, nc/nmap, ss, tcpdump filters, and Wireshark display filters.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DIAGNOSTICS',
          [
            st('Systematic Layer-by-Layer Triage', 'Link -> IP/Route -> ARP -> Firewall -> Port -> TLS -> App.', 'left', 'DIAGNOSTICS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('mtr (My Traceroute) Loss Interpretation', 'Why ICMP loss on an intermediate hop doesn’t mean loss if final hop is 0%.', 'left', 'DIAGNOSTICS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('tcpdump BPF & Wireshark Display Filters', 'Filtering host, port, tcp[tcpflags], and exporting pcaps cleanly.', 'left', 'DIAGNOSTICS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Interpret an mtr Report with Control-Plane Rate Limiting', 'Distinguish real hop congestion from router ICMP deprioritization.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Capture & Diagnose a Connection Reset', 'Spot firewall RST vs server ECONNREFUSED vs TLS alert in Wireshark.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important networking breadth: static & dynamic routing (OSPF), BGP fundamentals, VPNs (WireGuard/IPsec), wireless/campus design, and observability.', [
        tp(
          '9. IP Routing Tables & Longest Prefix Match',
          'Routing tables, default gateways, longest prefix match, administrative distance, and ECMP.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'ROUTING',
          [
            st('Longest Prefix Match (LPM)', 'Why /26 always beats /24 and /0 default route regardless of metric.', 'left', 'ROUTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Static Routes, Blackhole & ECMP', 'Equal-Cost Multi-Path hashing (5-tuple) across redundant uplinks.', 'left', 'ROUTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Policy-Based Routing (PBR)', 'Routing based on source IP/interface rather than destination alone.', 'left', 'ROUTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 3-Router Static + ECMP Lab', 'Verify failover and 5-tuple flow hashing across dual links.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Trace Route Decisions with ip route get', 'Predict exact next-hop and source IP for 5 destination CIDRs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Interior Gateway Protocols (OSPF)',
          'Link-state databases, OSPF areas, neighbor states, hello/dead timers, and cost metrics.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'OSPF',
          [
            st('Distance-Vector vs Link-State (Dijkstra SPF)', 'Why OSPF converges fast and avoids routing loops.', 'left', 'OSPF', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('OSPF Neighbor States & Areas', '2-Way -> ExStart -> Full, Area 0 backbone, and ABR summarization.', 'left', 'OSPF', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('BFD (Bidirectional Forwarding Detection)', 'Sub-second link-down detection decoupled from slow hello timers.', 'left', 'OSPF', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure OSPF Between 3 FRRouting/Containerlab Nodes', 'Verify Full adjacency, LSDB, and automatic reroute on link cut.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fix an OSPF MTU/Timer Mismatch', 'Diagnose neighbor stuck in EXSTART and resolve cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. BGP Fundamentals & Internet Routing',
          'ASNs, eBGP vs iBGP, path attributes (AS_PATH, LOCAL_PREF, MED), route filtering, and RPKI.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'BGP',
          [
            st('Autonomous Systems & Peering vs Transit', 'How the internet glues networks together via IXPs and tier-1 transit.', 'left', 'BGP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('BGP Best-Path Selection', 'Weight -> LOCAL_PREF -> AS_PATH length -> Origin -> MED -> eBGP over iBGP.', 'left', 'BGP', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Route Leaks, Prefix Hijacks & RPKI', 'Using ROAs and prefix-lists to prevent accidental BGP leaks.', 'left', 'BGP', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Lab eBGP Peering & LOCAL_PREF Traffic Engineering', 'Steer outbound traffic to primary ISP using LOCAL_PREF and AS prepend.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Inspect Public BGP Looking Glass & RPKI', 'Trace an ASN’s announcements and ROA validation status.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. VPNs & Encrypted Tunnels (WireGuard, IPsec)',
          'Site-to-site IPsec (IKEv2/ESP), WireGuard cryptokey routing, VXLAN overlays, and Tailscale/mesh VPNs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'VPNS',
          [
            st('WireGuard Architecture', 'Minimalist stateless UDP tunnels, AllowedIPs, and fast kernel performance.', 'left', 'VPNS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('IPsec (IKEv2 Phase 1/2 & ESP)', 'Site-to-site enterprise/cloud tunnels, NAT-T, and DPD.', 'left', 'VPNS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Overlay Networks (VXLAN / Geneve)', 'Encapsulating L2/L3 tenant traffic over L3 underlay fabrics.', 'left', 'VPNS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Site-to-Site WireGuard Tunnel', 'Route two private subnets securely across a public hop with MTU 1420.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Diagnose NAT-T / Firewall Block on VPN', 'Verify UDP 500/4500 or WireGuard port reachability.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Network Observability (SNMP, Streaming Telemetry, NetFlow)',
          'Interface errors/discards, sFlow/NetFlow/IPFIX, gNMI streaming telemetry, and synthetic path probes.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'TELEMETRY',
          [
            st('Interface Health Beyond Utilization', 'Monitoring CRC errors, input drops, buffer discards, and BGP flap counts.', 'left', 'TELEMETRY', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Flow Telemetry (NetFlow / sFlow / IPFIX)', 'Identifying top talkers, DDoS spikes, and cross-AZ egress culprits.', 'left', 'TELEMETRY', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('SNMPv3 vs Streaming Telemetry (gNMI)', 'Moving from 5-minute polling to push-based sub-second counters.', 'left', 'TELEMETRY', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Collect Interface Metrics via snmp_exporter', 'Build Grafana panel tracking bandwidth, drops, and errors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Analyze Top Talkers from Flow Logs', 'Pinpoint which service pair drives 80% of cross-AZ traffic.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced networking: Anycast, Linux network namespaces/VRF, QoS/traffic shaping, SD-WAN/Automation, and Capstone.', [
        tp(
          '14. Anycast, Global Load Balancing & DDoS Scrubbing',
          'BGP Anycast routing, ECMP flow pinning, GeoDNS vs Anycast, and scrubbing centers.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'EDGE & ANYCAST',
          [
            st('How BGP Anycast Works', 'Advertising the same /24 from 50 PoPs so BGP routes users to the nearest edge.', 'left', 'EDGE & ANYCAST', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('TCP Stability Under Anycast Shifts', 'Why stateless DNS/CDN edges love Anycast and how stateful TCP survives.', 'left', 'EDGE & ANYCAST', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Volumetric vs L7 DDoS Mitigation', 'BGP Flowspec, SYN cookies, and edge WAF rate limiting.', 'left', 'EDGE & ANYCAST', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Compare GeoDNS vs Anycast Traceroutes', 'Probe major Anycast DNS/CDN IPs from multiple cloud regions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Design a DDoS Defense Architecture', 'Layer L3/L4 scrubbing with L7 edge caching and origin hiding.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Linux NetNS, veth, Bridges & Traffic Control (tc)',
          'Building virtual topologies with ip netns, veth pairs, Linux bridges, and tc netem impairment.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'LINUX NET',
          [
            st('Network Namespaces & veth Pairs', 'How Docker and Kubernetes wire isolated container network stacks.', 'left', 'LINUX NET', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Linux Bridges & VRFs', 'L2 virtual switching vs L3 VRF routing table isolation.', 'left', 'LINUX NET', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Traffic Shaping & Fault Injection (tc netem)', 'Simulating 120ms RTT, 2% packet loss, and bandwidth caps on interfaces.', 'left', 'LINUX NET', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Wire Two Namespaces Through a Router NetNS', 'Create netns + veth + forwarding + NAT manually from scratch.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Simulate WAN Latency with tc qdisc netem', 'Inject 100ms +/- 20ms jitter and observe TCP throughput impact.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Network Automation (Netmiko, NAPALM, NetBox)',
          'Source of Truth (NetBox), idempotent config generation (Jinja2/Ansible), and pre/post-change validation.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'alternative' },
          'NETOPS',
          [
            st('NetBox as Network Source of Truth', 'Modeling racks, IPs, VLANs, and BGP ASNs declaratively.', 'left', 'NETOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Automated Pre/Post Validation (pyATS/Batfish)', 'Checking BGP neighbor counts and route tables before & after changes.', 'left', 'NETOPS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Commit-Confirmed & Rollback Discipline', 'Auto-reverting router config if SSH management drops after apply.', 'left', 'NETOPS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Render Router Configs from YAML + Jinja2', 'Generate consistent BGP/VLAN templates for 5 switches cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Write a Pre/Post BGP State Diff Script', 'Verify zero unexpected prefix drops after maintenance.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. QoS, Queuing & Data-Center Fabrics (Clos/EVPN)',
          'DSCP markings, tail-drop vs RED/ECN, spine-leaf Clos topologies, and BGP EVPN-VXLAN.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'FABRICS & QOS',
          [
            st('Spine-Leaf Clos Architectures', 'Predictable 2-hop east-west latency and non-blocking ECMP scale.', 'left', 'FABRICS & QOS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('BGP EVPN-VXLAN Control Plane', 'Replacing flood-and-learn L2 with BGP MAC/IP route distribution.', 'left', 'FABRICS & QOS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('QoS, Priority Queues & ECN', 'Protecting voice/control-plane packets and signaling congestion before drops.', 'left', 'FABRICS & QOS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a 2-Spine 4-Leaf Clos Fabric', 'Calculate oversubscription ratio, link counts, and ASN scheme.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Inspect ECN & DSCP Markings in Wireshark', 'Verify congestion-experienced bits during queue saturation.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Zero-Trust Network Access (ZTNA) & Microsegmentation',
          'Replacing flat castle-and-moat VPNs with identity-aware proxies, mTLS, and NAC/802.1X.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'ZERO TRUST',
          [
            st('BeyondCorp / Identity-Aware Proxies', 'Authenticating user + device posture per request instead of trusting LAN IPs.', 'left', 'ZERO TRUST', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('802.1X & Campus Segmentation', 'Preventing rogue laptops from plugging into corporate switch ports.', 'left', 'ZERO TRUST', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Egress Filtering & DNS Security', 'Blocking C2 callbacks and unauthorized outbound data exfiltration.', 'left', 'ZERO TRUST', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Put an Internal Admin App Behind Identity Proxy', 'Enforce SSO + MFA before traffic reaches the private backend.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Audit Outbound Egress Rules', 'Replace 0.0.0.0/0 allow-all with explicit domain/port allowlists.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Wireless (Wi-Fi 6/7) & Edge WAN Basics',
          '2.4/5/6 GHz channels, roaming (802.11r/k/v), dual-WAN SD-WAN failover, and cellular backup.',
          { difficulty: 'beginner', hours: 1.5, badge: 'alternative' },
          'WIRELESS & WAN',
          [
            st('Channel Planning & Co-Channel Interference', 'Non-overlapping 20/40/80 MHz channels and why 6 GHz cleans congestion.', 'left', 'WIRELESS & WAN', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Fast Roaming & WPA3-Enterprise', '802.11r/k/v seamless AP handoffs and RADIUS certificate auth.', 'left', 'WIRELESS & WAN', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Dual-WAN Failover & SD-WAN Steering', 'Health-probing fiber + LTE/5G links for brownout protection.', 'left', 'WIRELESS & WAN', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Survey Wi-Fi Spectrum & Channel Overlap', 'Map SNR, RSSI, and channel contention across rooms.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Configure Dual-WAN Failover Probes', 'Test sub-5-second failover when primary fiber is unplugged.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Virtual Network Topology Capstone (Containerlab / GNS3)',
          'Build a multi-AS BGP + OSPF + VLAN + WireGuard + Firewall virtual lab, verify failover, and capture packet proofs.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Multi-Router OSPF + eBGP Core', 'Two ISP ASNs, enterprise edge routers, and redundant OSPF core.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Segmented VLANs, NAT & Firewall', 'DMZ, App, and DB subnets with stateful firewalling and DNS.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Encrypted Branch Tunnel & Telemetry', 'WireGuard site-to-site branch link + interface/BGP monitoring.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy & Verify Full Containerlab Topology', 'Cut primary ISP link and verify BGP converges without losing branch reachability.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Produce Packet-Trace Proof Pack', 'Document Wireshark/tcpdump proofs for ARP, OSPF, BGP, NAT, and TLS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
];
