/**
 * Curated Official Documentation Allowlist
 * AI never invents resource URLs; links are matched deterministically from this verified list
 * or omitted completely when no verified match exists.
 */

const CURATED_DOCS = [
  { keywords: ['python'], title: 'Python Official Docs', url: 'https://docs.python.org/3/' },
  { keywords: ['golang', 'go ', 'go(', 'go/'], title: 'Go Documentation', url: 'https://go.dev/doc/' },
  { keywords: ['rust', 'cargo'], title: 'The Rust Book', url: 'https://doc.rust-lang.org/book/' },
  { keywords: ['typescript'], title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/' },
  { keywords: ['javascript', 'dom', 'ecmascript'], title: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  { keywords: ['node.js', 'nodejs'], title: 'Node.js Docs', url: 'https://nodejs.org/en/docs' },
  { keywords: ['react'], title: 'React Official Docs', url: 'https://react.dev/learn' },
  { keywords: ['html', 'css', 'flexbox', 'grid', 'accessibility', 'aria'], title: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/docs/Web' },
  { keywords: ['linux', 'ubuntu', 'debian', 'systemd', 'rhel'], title: 'Linux Kernel & Admin Docs', url: 'https://docs.kernel.org/' },
  { keywords: ['bash', 'shell scripting'], title: 'GNU Bash Manual', url: 'https://www.gnu.org/software/bash/manual/' },
  { keywords: ['git', 'version control'], title: 'Pro Git Book', url: 'https://git-scm.com/book/en/v2' },
  { keywords: ['github actions'], title: 'GitHub Actions Docs', url: 'https://docs.github.com/actions' },
  { keywords: ['gitlab ci'], title: 'GitLab CI/CD Docs', url: 'https://docs.gitlab.com/ee/ci/' },
  { keywords: ['docker', 'container'], title: 'Docker Documentation', url: 'https://docs.docker.com/' },
  { keywords: ['kubernetes', 'k8s', 'pods', 'helm'], title: 'Kubernetes Official Docs', url: 'https://kubernetes.io/docs/home/' },
  { keywords: ['terraform', 'opentofu'], title: 'Terraform Documentation', url: 'https://developer.hashicorp.com/terraform/docs' },
  { keywords: ['ansible'], title: 'Ansible Documentation', url: 'https://docs.ansible.com/' },
  { keywords: ['nginx'], title: 'Nginx Documentation', url: 'https://nginx.org/en/docs/' },
  { keywords: ['caddy'], title: 'Caddy Documentation', url: 'https://caddyserver.com/docs/' },
  { keywords: ['prometheus'], title: 'Prometheus Docs', url: 'https://prometheus.io/docs/introduction/overview/' },
  { keywords: ['grafana', 'loki'], title: 'Grafana Documentation', url: 'https://grafana.com/docs/' },
  { keywords: ['opentelemetry'], title: 'OpenTelemetry Docs', url: 'https://opentelemetry.io/docs/' },
  { keywords: ['argocd', 'argo cd'], title: 'Argo CD Docs', url: 'https://argo-cd.readthedocs.io/' },
  { keywords: ['vault'], title: 'HashiCorp Vault Docs', url: 'https://developer.hashicorp.com/vault/docs' },
  { keywords: ['postgresql', 'postgres', 'sql'], title: 'PostgreSQL Docs', url: 'https://www.postgresql.org/docs/' },
  { keywords: ['redis'], title: 'Redis Documentation', url: 'https://redis.io/docs/' },
  { keywords: ['aws', 'ec2', 's3', 'lambda', 'iam'], title: 'AWS Documentation', url: 'https://docs.aws.amazon.com/' },
  { keywords: ['cloudflare'], title: 'Cloudflare Docs', url: 'https://developers.cloudflare.com/' },
  { keywords: ['owasp', 'security', 'xss', 'csrf'], title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
  { keywords: ['istio'], title: 'Istio Documentation', url: 'https://istio.io/latest/docs/' },
  { keywords: ['playwright'], title: 'Playwright Docs', url: 'https://playwright.dev/docs/intro' },
];

/**
 * Return up to `limit` verified official documentation links matching `title`, or `[]`.
 */
export function findCuratedResources(title = '', limit = 2) {
  const hay = ` ${String(title || '').toLowerCase()} `;
  const matches = [];
  const seenUrls = new Set();

  for (const entry of CURATED_DOCS) {
    if (entry.keywords.some((kw) => hay.includes(kw))) {
      if (!seenUrls.has(entry.url)) {
        seenUrls.add(entry.url);
        matches.push({ title: entry.title, url: entry.url });
        if (matches.length >= limit) break;
      }
    }
  }
  return matches;
}
