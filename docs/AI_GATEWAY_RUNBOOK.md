# NavAI AI Gateway Runbook

## Symptom: "AI services are currently at capacity" / `AI_UPSTREAM_SLOW` / `AI_UNAVAILABLE`

Note the exact error code and `Request ID` returned in the UI or logs:
- **`AI_AT_CAPACITY` (503 / 429):** Provider quota truly exhausted (RPM/RPD/TPM/TPD) or user hit the 3-failed-attempts/5m guard.
- **`AI_UPSTREAM_SLOW` (504):** Providers timed out or responded too slowly.
- **`AI_UNAVAILABLE` (503):** Providers returned hard failures (5xx / auth / 404).

Credits are **never** committed on any failure path.

### Diagnostic Checklist

1. **Check Gateway Health & Routing Explanation (Admin)**
   ```bash
   curl -H "Authorization: Bearer <ADMIN_JWT>" "https://<worker-url>/api/ai/health?task=screening"
   ```
   Inspect:
   - `missingKeyProviders`: Providers skipped because their API key secret is missing.
   - `explain.deployments`: Per-deployment `eligible`, `reason`, `quotaFactor`, `healthFactor`, `effectiveLatencyMs`, `isProven`, `coldFactorApplied`, and `weight`.
   - `health.deployments`: Circuit breaker status (`CLOSED` / `OPEN` / `HALF_OPEN`) and cooldown timers.

2. **Run Live Model Probe (`ai:doctor`)**
   ```bash
   npm --prefix worker run ai:doctor
   ```
   - Confirms which API keys are set (never prints values).
   - Sends one tiny probe per enabled model with an 8–10 s timeout.
   - Review `status`, `latencyMs`, and redacted `error` to identify hanging/400/404/429 models.

3. **Check Provider Dashboards**
   - Google AI Studio: verify RPM/RPD/TPM quota reset window (00:00 PT / 08:00 UTC).
   - Groq Console: verify RPM/TPM/RPD usage (note Dec 14 2026 limit schedule).
   - OpenRouter: confirm `OPENROUTER_API_KEY` is configured as a fallback pool.

4. **Reset Stale Local State (Local Dev Only)**
   Local Durable Object counters only reflect local requests, not real provider usage:
   ```bash
   npm --prefix worker run ai:reset-local-state
   ```
   Then restart `npm --prefix worker run dev`.

5. **Local Dev Diagnostics**
   Set `EXPOSE_DIAGNOSTICS=true` in `worker/.dev.vars` to include `attemptErrors`, `noPickDiagnostics`, and `missingCredentials` in error responses without changing `ENVIRONMENT`. Keep `EXPOSE_DIAGNOSTICS=false` (or unset) in production.
