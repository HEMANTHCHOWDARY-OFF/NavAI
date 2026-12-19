/**
 * Hand-written DevOps Graph Roadmap Sample (Phase 2)
 * Contains 17 main topics, 85+ subtopics, labelled group boxes, badges,
 * curated official documentation links, related roadmaps, and FAQ.
 */

const topic = (id, order, title, level, hours, description, badge = 'recommended', resources = []) => ({
  id,
  type: 'topic',
  title,
  parentId: null,
  order,
  side: 'center',
  badge,
  level,
  estimatedHours: hours,
  description,
  resources,
  notes: '',
  status: 'not_started',
});

const group = (id, parentId, order, side, title) => ({
  id,
  type: 'group',
  title,
  parentId,
  order,
  side,
  badge: null,
  level: 'beginner',
  estimatedHours: 0,
  description: '',
  resources: [],
  notes: '',
  status: 'not_started',
});

const sub = (id, parentId, order, side, title, badge = 'recommended', hours = 2, description = '', resources = []) => ({
  id,
  type: 'subtopic',
  title,
  parentId,
  order,
  side,
  badge,
  level: 'beginner',
  estimatedHours: hours,
  description: description || `Learn and apply ${title} in production DevOps workflows.`,
  resources,
  notes: '',
  status: 'not_started',
});

export const DEVOPS_SAMPLE_ROADMAP = {
  id: 'devops-sample-graph',
  title: 'DevOps Engineering',
  description:
    'End-to-end DevOps roadmap covering programming, OS internals, networking, containers, CI/CD, IaC, Kubernetes, observability, and cloud architecture.',
  version: 2,
  level: 'intermediate',
  related: [
    { id: 'linux', slug: 'linux', title: 'Linux Administration', category: 'Infrastructure' },
    { id: 'docker', slug: 'docker', title: 'Docker & Containers', category: 'Infrastructure' },
    { id: 'kubernetes', slug: 'kubernetes', title: 'Kubernetes', category: 'Infrastructure' },
    { id: 'aws', slug: 'aws', title: 'Cloud Computing', category: 'Infrastructure' },
    { id: 'cybersecurity', slug: 'cybersecurity', title: 'DevSecOps & Security', category: 'Security' },
  ],
  faq: [
    {
      question: 'What skills are required to become a DevOps Engineer?',
      answer:
        'A strong DevOps engineer combines Linux and networking fundamentals, at least one scripting/programming language (Python or Go), Git workflows, CI/CD automation, Infrastructure as Code (Terraform), containers (Docker/Kubernetes), and observability.',
    },
    {
      question: 'Do I need to learn every tool shown in this roadmap?',
      answer:
        'No. Purple "Recommended" badges mark the primary path to learn first. Olive "Alternative" badges are interchangeable options—pick one per category. Gray "Learn anytime" topics can be picked up as needed.',
    },
    {
      question: 'How long does it take to become job-ready in DevOps?',
      answer:
        'With 8–12 focused hours per week, most learners build solid foundational fluency in 4–6 months by pairing each topic with a hands-on deployment project.',
    },
  ],
  nodes: [
    // 1. Programming Language (5 subtopics)
    topic('t-lang', 0, 'Programming Language', 'beginner', 18, 'Pick one general-purpose language for automation, tooling, and CLI utilities.', 'recommended', [
      { title: 'Python Official Docs', url: 'https://docs.python.org/3/' },
      { title: 'Go Documentation', url: 'https://go.dev/doc/' },
    ]),
    sub('s-lang-py', 't-lang', 0, 'right', 'Python', 'recommended', 6, 'Widely used for automation, boto3/cloud SDKs, and Ansible modules.', [{ title: 'Python Tutorial', url: 'https://docs.python.org/3/tutorial/' }]),
    sub('s-lang-go', 't-lang', 1, 'right', 'Go', 'recommended', 6, 'Dominant language behind Docker, Kubernetes, Terraform, and Prometheus.', [{ title: 'Tour of Go', url: 'https://go.dev/tour/' }]),
    sub('s-lang-js', 't-lang', 2, 'right', 'JavaScript / Node.js', 'alternative', 4, 'Useful for web tooling, serverless functions, and CDK scripts.'),
    sub('s-lang-rb', 't-lang', 3, 'right', 'Ruby', 'alternative', 3, 'Used in Chef, Vagrant, and legacy automation scripts.'),
    sub('s-lang-rs', 't-lang', 4, 'right', 'Rust', 'learn_anytime', 4, 'High-performance systems CLI tooling.'),

    // 2. Operating Systems (6 subtopics in 2 groups + 1 standalone)
    topic('t-os', 1, 'Operating Systems', 'beginner', 16, 'Understand processes, filesystems, permissions, package managers, and systemd.', 'recommended'),
    sub('s-os-win', 't-os', 0, 'right', 'Windows Server', 'alternative', 3, 'Active Directory, PowerShell DSC, and IIS administration.'),
    group('g-os-linux', 't-os', 0, 'left', 'Linux Distributions'),
    sub('s-os-ubuntu', 'g-os-linux', 0, 'left', 'Ubuntu / Debian', 'recommended', 5, 'APT package management and server LTS administration.'),
    sub('s-os-rhel', 'g-os-linux', 1, 'left', 'RHEL / Rocky / Alma', 'alternative', 4, 'DNF/RPM, SELinux, and enterprise Linux operations.'),
    sub('s-os-alpine', 'g-os-linux', 2, 'left', 'Alpine Linux', 'learn_anytime', 2, 'Minimal musl-based distro standard in container images.'),
    group('g-os-unix', 't-os', 1, 'left', 'Unix'),
    sub('s-os-freebsd', 'g-os-unix', 0, 'left', 'FreeBSD', 'alternative', 2),
    sub('s-os-openbsd', 'g-os-unix', 1, 'left', 'OpenBSD', 'alternative', 2),

    // 3. Terminal & Scripting (6 subtopics)
    topic('t-term', 2, 'Terminal & Shell Scripting', 'beginner', 14, 'Automate repetitive tasks and inspect live Linux hosts from the command line.', 'recommended'),
    group('g-term-shell', 't-term', 0, 'left', 'Scripting'),
    sub('s-term-bash', 'g-term-shell', 0, 'left', 'Bash Scripting', 'recommended', 5, 'Pipelines, exit codes, traps, cron, and POSIX shell scripts.', [{ title: 'GNU Bash Manual', url: 'https://www.gnu.org/software/bash/manual/' }]),
    sub('s-term-ps', 'g-term-shell', 1, 'left', 'PowerShell', 'alternative', 3, 'Object-oriented shell for Windows and cross-platform cloud CLIs.'),
    group('g-term-tools', 't-term', 1, 'right', 'System Diagnostics'),
    sub('s-term-proc', 'g-term-tools', 0, 'right', 'Process Monitoring (htop, ps)', 'recommended', 2),
    sub('s-term-perf', 'g-term-tools', 1, 'right', 'Performance (vmstat, iostat)', 'recommended', 2),
    sub('s-term-net', 'g-term-tools', 2, 'right', 'Networking Tools (ss, dig, curl)', 'recommended', 2),
    sub('s-term-text', 'g-term-tools', 3, 'right', 'Text Tools (awk, sed, jq)', 'recommended', 3),

    // 4. Version Control (5 subtopics)
    topic('t-vcs', 3, 'Version Control & Hosting', 'beginner', 10, 'Collaborate cleanly with Git branching, rebasing, signed commits, and PR workflows.', 'recommended', [
      { title: 'Pro Git Book', url: 'https://git-scm.com/book/en/v2' },
    ]),
    sub('s-vcs-git', 't-vcs', 0, 'left', 'Git Internals & Branching', 'recommended', 4),
    sub('s-vcs-trunk', 't-vcs', 1, 'left', 'Trunk-Based Development', 'learn_anytime', 2),
    group('g-vcs-host', 't-vcs', 0, 'right', 'VCS Hosting'),
    sub('s-vcs-gh', 'g-vcs-host', 0, 'right', 'GitHub', 'recommended', 2),
    sub('s-vcs-gl', 'g-vcs-host', 1, 'right', 'GitLab', 'alternative', 2),
    sub('s-vcs-bb', 'g-vcs-host', 2, 'right', 'Bitbucket', 'alternative', 1),

    // 5. Containers (4 subtopics)
    topic('t-cont', 4, 'Containers', 'beginner', 14, 'Package applications reproducibly with namespaces, cgroups, and multi-stage Dockerfiles.', 'recommended', [
      { title: 'Docker Docs', url: 'https://docs.docker.com/' },
    ]),
    sub('s-cont-docker', 't-cont', 0, 'left', 'Docker & BuildKit', 'recommended', 6),
    sub('s-cont-compose', 't-cont', 1, 'left', 'Docker Compose', 'recommended', 3),
    sub('s-cont-podman', 't-cont', 0, 'right', 'Podman', 'alternative', 3),
    sub('s-cont-lxc', 't-cont', 1, 'right', 'LXC / containerd', 'learn_anytime', 2),

    // 6. Web Servers & Reverse Proxies (6 subtopics)
    topic('t-web', 5, 'Web Servers & Proxies', 'intermediate', 12, 'Terminate TLS, route traffic, cache responses, and balance load across upstreams.', 'recommended'),
    group('g-web-srv', 't-web', 0, 'left', 'Web Servers'),
    sub('s-web-nginx', 'g-web-srv', 0, 'left', 'Nginx', 'recommended', 4, 'High-performance reverse proxy, static server, and L7 load balancer.', [{ title: 'Nginx Docs', url: 'https://nginx.org/en/docs/' }]),
    sub('s-web-caddy', 'g-web-srv', 1, 'left', 'Caddy', 'alternative', 2, 'Automatic HTTPS and clean Caddyfile syntax.'),
    sub('s-web-apache', 'g-web-srv', 2, 'left', 'Apache HTTP Server', 'alternative', 2),
    group('g-web-proxy', 't-web', 0, 'right', 'Traffic & Edge'),
    sub('s-web-rev', 'g-web-proxy', 0, 'right', 'Reverse Proxy & Load Balancer', 'recommended', 3),
    sub('s-web-fwd', 'g-web-proxy', 1, 'right', 'Forward Proxy & Firewall', 'learn_anytime', 2),
    sub('s-web-cache', 'g-web-proxy', 2, 'right', 'Caching Server (Varnish / CDN)', 'learn_anytime', 2),

    // 7. Networking & Protocols (7 subtopics in 2 groups)
    topic('t-net', 6, 'Networking & Protocols', 'intermediate', 16, 'Diagnose DNS, TCP/UDP, TLS handshakes, subnets, and email authentication.', 'recommended'),
    group('g-net-core', 't-net', 0, 'left', 'Core Protocols'),
    sub('s-net-dns', 'g-net-core', 0, 'left', 'DNS & Record Types', 'recommended', 3),
    sub('s-net-http', 'g-net-core', 1, 'left', 'HTTP / HTTPS / HTTP3', 'recommended', 3),
    sub('s-net-tls', 'g-net-core', 2, 'left', 'SSL / TLS & PKI', 'recommended', 4),
    sub('s-net-ssh', 'g-net-core', 3, 'left', 'SSH & Port Forwarding', 'recommended', 2),
    sub('s-net-osi', 'g-net-core', 4, 'left', 'OSI Model & Subnetting', 'learn_anytime', 3),
    group('g-net-mail', 't-net', 0, 'right', 'Email Protocols'),
    sub('s-net-smtp', 'g-net-mail', 0, 'right', 'SMTP / IMAP', 'learn_anytime', 2),
    sub('s-net-dkim', 'g-net-mail', 1, 'right', 'SPF / DKIM / DMARC', 'learn_anytime', 2),

    // 8. Cloud Providers (5 subtopics)
    topic('t-cloud', 7, 'Cloud Providers', 'intermediate', 24, 'Provision compute, VPC networking, IAM, object storage, and managed databases.', 'recommended'),
    sub('s-cloud-aws', 't-cloud', 0, 'left', 'AWS (EC2, VPC, IAM, S3)', 'recommended', 12, 'Amazon Web Services core infrastructure.', [{ title: 'AWS Documentation', url: 'https://docs.aws.amazon.com/' }]),
    sub('s-cloud-gcp', 't-cloud', 1, 'left', 'Google Cloud (GCP)', 'alternative', 8),
    sub('s-cloud-azure', 't-cloud', 2, 'left', 'Microsoft Azure', 'alternative', 8),
    sub('s-cloud-do', 't-cloud', 0, 'right', 'DigitalOcean / Hetzner', 'learn_anytime', 4),
    sub('s-cloud-cf', 't-cloud', 1, 'right', 'Cloudflare Workers & Edge', 'learn_anytime', 4),

    // 9. Serverless (4 subtopics)
    topic('t-svl', 8, 'Serverless & Managed Runtime', 'intermediate', 8, 'Run event-driven functions and edge workloads without managing host OS patches.', 'learn_anytime'),
    sub('s-svl-lambda', 't-svl', 0, 'left', 'AWS Lambda', 'recommended', 3),
    sub('s-svl-gcf', 't-svl', 1, 'left', 'Cloud Run / GCP Functions', 'alternative', 3),
    sub('s-svl-cfw', 't-svl', 0, 'right', 'Cloudflare Workers', 'alternative', 2),
    sub('s-svl-vercel', 't-svl', 1, 'right', 'Vercel / Netlify Edge', 'learn_anytime', 2),

    // 10. Infrastructure Provisioning (IaC) (4 subtopics)
    topic('t-iac', 9, 'Infrastructure Provisioning (IaC)', 'intermediate', 16, 'Declare reproducible cloud infrastructure with versioned state and drift detection.', 'recommended', [
      { title: 'Terraform Docs', url: 'https://developer.hashicorp.com/terraform/docs' },
    ]),
    sub('s-iac-tf', 't-iac', 0, 'right', 'Terraform / OpenTofu', 'recommended', 8),
    sub('s-iac-pulumi', 't-iac', 1, 'right', 'Pulumi', 'alternative', 4),
    sub('s-iac-cdk', 't-iac', 2, 'right', 'AWS CDK', 'alternative', 4),
    sub('s-iac-cfn', 't-iac', 3, 'right', 'CloudFormation', 'learn_anytime', 3),

    // 11. Configuration Management (4 subtopics)
    topic('t-cfg', 10, 'Configuration Management', 'intermediate', 10, 'Configure hosts idempotently and enforce golden image baselines.', 'recommended'),
    sub('s-cfg-ansible', 't-cfg', 0, 'left', 'Ansible', 'recommended', 5, 'Agentless SSH-based playbooks and roles.', [{ title: 'Ansible Docs', url: 'https://docs.ansible.com/' }]),
    sub('s-cfg-packer', 't-cfg', 1, 'left', 'Packer (Golden Images)', 'learn_anytime', 3),
    sub('s-cfg-puppet', 't-cfg', 0, 'right', 'Puppet / Chef', 'alternative', 2),
    sub('s-cfg-salt', 't-cfg', 1, 'right', 'SaltStack', 'alternative', 2),

    // 12. CI / CD Pipelines (6 subtopics)
    topic('t-cicd', 11, 'CI / CD Pipelines', 'intermediate', 16, 'Automate builds, tests, security scans, and progressive rollouts on every commit.', 'recommended'),
    group('g-cicd-tools', 't-cicd', 0, 'left', 'CI / CD Tools'),
    sub('s-cicd-gha', 'g-cicd-tools', 0, 'left', 'GitHub Actions', 'recommended', 5, 'Workflow YAML, runners, OIDC cloud auth, and caching.', [{ title: 'GitHub Actions Docs', url: 'https://docs.github.com/actions' }]),
    sub('s-cicd-glci', 'g-cicd-tools', 1, 'left', 'GitLab CI', 'recommended', 4),
    sub('s-cicd-jenkins', 'g-cicd-tools', 2, 'left', 'Jenkins', 'alternative', 4),
    sub('s-cicd-circle', 'g-cicd-tools', 3, 'left', 'CircleCI / Buildkite', 'alternative', 3),
    group('g-cicd-strat', 't-cicd', 0, 'right', 'Release Strategies'),
    sub('s-cicd-bg', 'g-cicd-strat', 0, 'right', 'Blue-Green & Canary', 'recommended', 3),
    sub('s-cicd-ff', 'g-cicd-strat', 1, 'right', 'Feature Flags & Rollbacks', 'learn_anytime', 2),

    // 13. Secret Management (4 subtopics)
    topic('t-sec', 12, 'Secret Management', 'intermediate', 10, 'Store, rotate, and inject credentials without committing secrets to Git.', 'recommended'),
    sub('s-sec-vault', 't-sec', 0, 'right', 'HashiCorp Vault', 'recommended', 4),
    sub('s-sec-sops', 't-sec', 1, 'right', 'SOPS / age', 'alternative', 2),
    sub('s-sec-eso', 't-sec', 2, 'right', 'External Secrets Operator', 'recommended', 2),
    sub('s-sec-kms', 't-sec', 3, 'right', 'AWS Secrets Manager / KMS', 'alternative', 2),

    // 14. Container Orchestration (5 subtopics)
    topic('t-k8s', 13, 'Container Orchestration', 'advanced', 26, 'Schedule, scale, and heal containerized workloads across clusters.', 'recommended', [
      { title: 'Kubernetes Official Docs', url: 'https://kubernetes.io/docs/home/' },
    ]),
    sub('s-k8s-core', 't-k8s', 0, 'left', 'Kubernetes (Pods, Deployments, Services)', 'recommended', 12),
    sub('s-k8s-helm', 't-k8s', 1, 'left', 'Helm & Kustomize', 'recommended', 5),
    sub('s-k8s-managed', 't-k8s', 0, 'right', 'EKS / GKE / AKS', 'recommended', 6),
    sub('s-k8s-ecs', 't-k8s', 1, 'right', 'AWS ECS / Fargate', 'alternative', 4),
    sub('s-k8s-nomad', 't-k8s', 2, 'right', 'HashiCorp Nomad', 'alternative', 3),

    // 15. GitOps & Artifact Management (5 subtopics)
    topic('t-gitops', 14, 'GitOps & Artifacts', 'advanced', 12, 'Continuously reconcile cluster state from Git and sign/store container artifacts.', 'recommended'),
    group('g-gitops-cd', 't-gitops', 0, 'left', 'GitOps Controllers'),
    sub('s-gitops-argo', 'g-gitops-cd', 0, 'left', 'ArgoCD', 'recommended', 5, 'Declarative GitOps continuous delivery for Kubernetes.', [{ title: 'Argo CD Docs', url: 'https://argo-cd.readthedocs.io/' }]),
    sub('s-gitops-flux', 'g-gitops-cd', 1, 'left', 'FluxCD', 'alternative', 4),
    group('g-gitops-art', 't-gitops', 0, 'right', 'Artifact Registries'),
    sub('s-gitops-ghcr', 'g-gitops-art', 0, 'right', 'GHCR / ECR / Docker Hub', 'recommended', 2),
    sub('s-gitops-artif', 'g-gitops-art', 1, 'right', 'JFrog Artifactory / Nexus', 'alternative', 2),
    sub('s-gitops-cosign', 'g-gitops-art', 2, 'right', 'Image Signing (Cosign / SBOM)', 'learn_anytime', 2),

    // 16. Observability, Monitoring & Logs (8 subtopics in 2 groups)
    topic('t-obs', 15, 'Observability, Metrics & Logs', 'advanced', 18, 'Instrument applications and infrastructure with metrics, centralized logs, and traces.', 'recommended'),
    group('g-obs-metrics', 't-obs', 0, 'left', 'Metrics & Tracing'),
    sub('s-obs-prom', 'g-obs-metrics', 0, 'left', 'Prometheus', 'recommended', 5, 'Pull-based time-series metrics and PromQL.', [{ title: 'Prometheus Docs', url: 'https://prometheus.io/docs/introduction/overview/' }]),
    sub('s-obs-graf', 'g-obs-metrics', 1, 'left', 'Grafana', 'recommended', 4),
    sub('s-obs-otel', 'g-obs-metrics', 2, 'left', 'OpenTelemetry', 'recommended', 4),
    sub('s-obs-jaeger', 'g-obs-metrics', 3, 'left', 'Jaeger / Tempo', 'alternative', 3),
    group('g-obs-logs', 't-obs', 0, 'right', 'Logs Management'),
    sub('s-obs-loki', 'g-obs-logs', 0, 'right', 'Grafana Loki', 'recommended', 3),
    sub('s-obs-elk', 'g-obs-logs', 1, 'right', 'Elastic Stack (ELK)', 'alternative', 4),
    sub('s-obs-dd', 'g-obs-logs', 2, 'right', 'Datadog / New Relic', 'alternative', 3),
    sub('s-obs-splunk', 'g-obs-logs', 3, 'right', 'Splunk / Graylog', 'learn_anytime', 2),

    // 17. Service Mesh & Cloud Design Patterns (6 subtopics)
    topic('t-arch', 16, 'Service Mesh & Cloud Patterns', 'advanced', 14, 'Apply resilience, circuit breaking, mTLS, and distributed architecture patterns at scale.', 'learn_anytime'),
    group('g-arch-mesh', 't-arch', 0, 'left', 'Service Mesh'),
    sub('s-arch-istio', 'g-arch-mesh', 0, 'left', 'Istio', 'recommended', 4),
    sub('s-arch-linkerd', 'g-arch-mesh', 1, 'left', 'Linkerd', 'alternative', 3),
    sub('s-arch-envoy', 'g-arch-mesh', 2, 'left', 'Envoy Proxy', 'learn_anytime', 3),
    group('g-arch-pat', 't-arch', 0, 'right', 'Cloud Design Patterns'),
    sub('s-arch-avail', 'g-arch-pat', 0, 'right', 'Availability & Circuit Breakers', 'recommended', 3),
    sub('s-arch-data', 'g-arch-pat', 1, 'right', 'Data Replication & Sharding', 'recommended', 3),
    sub('s-arch-slo', 'g-arch-pat', 2, 'right', 'SLIs, SLOs & Incident Runbooks', 'recommended', 3),
  ],
};
