import { Env } from './config';
import { AdminPermission } from '../../shared/types';
import { getCorsHeaders, handleOptionsPreflight } from './middleware/cors';
import { authenticateRequest } from './middleware/authentication';
import { authorizeAdmin } from './middleware/authorization';
import { checkRateLimit } from './middleware/rateLimit';

function resolveRequiredPermission(path: string, method: string): AdminPermission | undefined {
  if (path === '/api/admin/dashboard') return 'dashboard.read';
  if (path === '/api/admin/users' || path.match(/^\/api\/admin\/users\/[^/]+$/)) return 'users.read';
  if (path.match(/^\/api\/admin\/users\/[^/]+\/(suspend|reactivate)$/)) return 'users.suspend';
  if (path === '/api/admin/resumes') return 'resumes.read';
  if (path.match(/^\/api\/admin\/resumes\/[^/]+\/signed-url$/)) return 'resumes.download';
  if (path.startsWith('/api/admin/screenings')) return 'screenings.read';
  if (path.startsWith('/api/admin/interviews')) return 'interviews.read';
  if (path === '/api/admin/ai-monitoring') return 'ai.read';
  if (path === '/api/admin/payments') return 'billing.read';
  if (path === '/api/admin/analytics') return 'analytics.read';
  if (path === '/api/admin/support') return 'support.read';
  if (path === '/api/admin/audit-logs') return 'audit.read';
  if (path.startsWith('/api/admin/roles')) return 'roles.manage';
  if (path.startsWith('/api/admin/settings')) return method === 'GET' ? 'settings.read' : 'settings.update';
  if (path === '/api/admin/auth-analytics') return 'audit.read';
  return undefined;
}

// Admin route handlers
import { handleGetDashboard } from './routes/admin/dashboard';
import {
  handleGetUsers,
  handleGetUserDetail,
  handleSuspendUser,
  handleReactivateUser,
} from './routes/admin/users';
import { handleGetResumes, handleGetResumeSignedUrl } from './routes/admin/resumes';
import { handleGetScreenings, handleGetScreeningDetail } from './routes/admin/screenings';
import { handleGetInterviews, handleGetInterviewDetail } from './routes/admin/interviews';
import { handleGetAIMonitoring } from './routes/admin/aiMonitoring';
import { handleGetPayments } from './routes/admin/payments';
import { handleGetAnalytics } from './routes/admin/analytics';
import { handleGetSupport, handleUpdateSupportTicket } from './routes/admin/support';
import { handleGetAuditLogs } from './routes/admin/auditLogs';
import { handleGetRoles, handleAssignRole, handleRevokeRole } from './routes/admin/roles';
import { handleGetSettings, handleUpdateSetting } from './routes/admin/settings';
import { handleGetAuthAnalytics } from './routes/admin/authAnalytics';
import {
  handleClaimSession,
  handleHeartbeatSession,
  handleValidateSession,
  handleLogoutSession,
} from './routes/authSession';
import {
  handleInterviewStart,
  handleInterviewLiveWs,
  handleInterviewTurn,
  handleInterviewJudge,
  handleInterviewSpeaker,
  handleInterviewEvaluate,
  handleStt,
  handleTts,
} from './routes/ai-interview';
import { AI_ROUTES } from '../../shared/aiRoutes.js';
import {
  handleScreening,
  handleQuestions,
  handleBuilder,
  handleRoadmapGenerate,
  handleRoadmapOutline,
  handleRoadmapExpandBatch,
  handleRoadmapEnhance,
  handleClassify,
  handleAiHealth,
} from './routes/ai-routes';
export { QuotaCoordinator } from './ai-gateway/coordinator';
export { InterviewSessionDO } from './ai-gateway/interviewSessionDo';

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const corsHeaders = getCorsHeaders(request, env);

    // 1. CORS Preflight
    if (request.method === 'OPTIONS') {
      return handleOptionsPreflight(request, env);
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // Helper to append CORS + baseline security headers to any response
    const withSecurityHeaders = (res: Response): Response => {
      const newHeaders = new Headers(res.headers);
      newHeaders.set('X-Content-Type-Options', 'nosniff');
      newHeaders.set('X-Frame-Options', 'DENY');
      newHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      newHeaders.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      newHeaders.set('Permissions-Policy', 'camera=(self), microphone=(self), autoplay=(self)');
      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers: newHeaders,
      });
    };

    const withCors = (res: Response): Response => {
      const secured = withSecurityHeaders(res);
      const newHeaders = new Headers(secured.headers);
      corsHeaders.forEach((val, key) => {
        newHeaders.set(key, val);
      });
      return new Response(secured.body, {
        status: secured.status,
        statusText: secured.statusText,
        headers: newHeaders,
      });
    };

    // 2. Health check route
    if (path === '/health' || path === '/api/health') {
      return withCors(
        new Response(
          JSON.stringify({
            status: 'healthy',
            service: 'NavAI Worker API',
            environment: env.ENVIRONMENT || 'development',
            timestamp: new Date().toISOString(),
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
    }

    // 2.5 Single-Device Session Management (/api/auth/session/*)
    if (path.startsWith('/api/auth/session')) {
      const rl = await checkRateLimit(request, env);
      if (rl.limited && rl.response) {
        return withCors(rl.response);
      }

      const authResult = await authenticateRequest(request, env, {
        skipDeviceSessionCheck: path === '/api/auth/session/claim',
      });
      if (authResult.errorResponse || !authResult.user || !authResult.accessToken) {
        return withCors(authResult.errorResponse!);
      }

      try {
        if (path === '/api/auth/session/claim' && request.method === 'POST') {
          return withCors(
            await handleClaimSession(request, env, authResult.user, authResult.accessToken)
          );
        }
        if (path === '/api/auth/session/heartbeat' && request.method === 'POST') {
          return withCors(
            await handleHeartbeatSession(request, env, authResult.user, authResult.accessToken)
          );
        }
        if (path === '/api/auth/session/validate' && request.method === 'GET') {
          return withCors(
            await handleValidateSession(request, env, authResult.user, authResult.accessToken)
          );
        }
        if (path === '/api/auth/session/logout' && request.method === 'POST') {
          return withCors(
            await handleLogoutSession(request, env, authResult.user, authResult.accessToken)
          );
        }
        return withCors(
          new Response(
            JSON.stringify({ error: 'Not Found', message: `Session route '${path}' does not exist.` }),
            { status: 404, headers: { 'Content-Type': 'application/json' } }
          )
        );
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Internal Server Error';
        return withCors(
          new Response(JSON.stringify({ error: 'Internal Error', message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          })
        );
      }
    }

    // 2.6 AI Gateway Interview & STT Routes (manifest-driven from shared/aiRoutes.js)
    if (path === AI_ROUTES.INTERVIEW_LIVE) {
      return handleInterviewLiveWs(request, env);
    }
    if (path === AI_ROUTES.INTERVIEW_START && request.method === 'POST') {
      return withCors(await handleInterviewStart(request, env));
    }
    if (path === AI_ROUTES.INTERVIEW_TURN && request.method === 'POST') {
      return withCors(await handleInterviewTurn(request, env));
    }
    if (path === AI_ROUTES.INTERVIEW_JUDGE && request.method === 'POST') {
      return withCors(await handleInterviewJudge(request, env));
    }
    if (path === AI_ROUTES.INTERVIEW_SPEAKER && request.method === 'POST') {
      return withCors(await handleInterviewSpeaker(request, env));
    }
    if (path === AI_ROUTES.EVALUATE && request.method === 'POST') {
      return withCors(await handleInterviewEvaluate(request, env));
    }
    if (path === AI_ROUTES.STT && request.method === 'POST') {
      return withCors(await handleStt(request, env));
    }
    if (path === '/api/tts' && request.method === 'POST') {
      return withCors(await handleTts(request, env));
    }
    if (path === AI_ROUTES.SCREENING && request.method === 'POST') {
      return withCors(await handleScreening(request, env));
    }
    if (path === AI_ROUTES.QUESTIONS && request.method === 'POST') {
      return withCors(await handleQuestions(request, env));
    }
    if (path === AI_ROUTES.BUILDER && request.method === 'POST') {
      return withCors(await handleBuilder(request, env));
    }
    if (path === AI_ROUTES.ROADMAP_GENERATE && request.method === 'POST') {
      return withCors(await handleRoadmapGenerate(request, env));
    }
    if (path === AI_ROUTES.ROADMAP_OUTLINE && request.method === 'POST') {
      return withCors(await handleRoadmapOutline(request, env));
    }
    if (path === AI_ROUTES.ROADMAP_EXPAND_BATCH && request.method === 'POST') {
      return withCors(await handleRoadmapExpandBatch(request, env));
    }
    if (path === AI_ROUTES.ROADMAP_ENHANCE && request.method === 'POST') {
      return withCors(await handleRoadmapEnhance(request, env));
    }
    if (path === AI_ROUTES.CLASSIFY && request.method === 'POST') {
      return withCors(await handleClassify(request, env));
    }
    if (path === AI_ROUTES.HEALTH && request.method === 'GET') {
      return withCors(await handleAiHealth(request, env));
    }

    // 3. Administrative API Namespace (/api/admin/*)
    if (path.startsWith('/api/admin')) {
      // 3.1 Rate limit check
      const rl = await checkRateLimit(request, env);
      if (rl.limited && rl.response) {
        return withCors(rl.response);
      }

      // 3.2 Authentication verification
      const authResult = await authenticateRequest(request, env, {
        skipDeviceSessionCheck: path === '/api/auth/session/claim',
      });
      if (authResult.errorResponse || !authResult.user) {
        return withCors(authResult.errorResponse!);
      }

      // 3.3 Authorization verification with route-level RBAC permission
      const requiredPermission = resolveRequiredPermission(path, request.method);
      const authzResult = await authorizeAdmin(authResult.user, env, requiredPermission);
      if (authzResult.errorResponse || !authzResult.context) {
        return withCors(authzResult.errorResponse!);
      }

      const adminCtx = authzResult.context;

      try {
        // --- Overview Dashboard ---
        if (path === '/api/admin/dashboard' && request.method === 'GET') {
          return withCors(await handleGetDashboard(request, env, adminCtx));
        }

        // --- User Management ---
        if (path === '/api/admin/users' && request.method === 'GET') {
          return withCors(await handleGetUsers(request, env, adminCtx));
        }

        const userDetailMatch = path.match(/^\/api\/admin\/users\/([a-zA-Z0-9_-]+)$/);
        if (userDetailMatch && request.method === 'GET') {
          return withCors(await handleGetUserDetail(request, env, adminCtx, userDetailMatch[1]));
        }

        const userSuspendMatch = path.match(/^\/api\/admin\/users\/([a-zA-Z0-9_-]+)\/suspend$/);
        if (userSuspendMatch && request.method === 'POST') {
          return withCors(await handleSuspendUser(request, env, adminCtx, userSuspendMatch[1]));
        }

        const userReactivateMatch = path.match(/^\/api\/admin\/users\/([a-zA-Z0-9_-]+)\/reactivate$/);
        if (userReactivateMatch && request.method === 'POST') {
          return withCors(await handleReactivateUser(request, env, adminCtx, userReactivateMatch[1]));
        }

        // --- Resume Management ---
        if (path === '/api/admin/resumes' && request.method === 'GET') {
          return withCors(await handleGetResumes(request, env, adminCtx));
        }

        const resumeSignedUrlMatch = path.match(/^\/api\/admin\/resumes\/([a-zA-Z0-9_-]+)\/signed-url$/);
        if (resumeSignedUrlMatch && request.method === 'GET') {
          return withCors(await handleGetResumeSignedUrl(request, env, adminCtx, resumeSignedUrlMatch[1]));
        }

        // --- Resume Screenings ---
        if (path === '/api/admin/screenings' && request.method === 'GET') {
          return withCors(await handleGetScreenings(request, env, adminCtx));
        }

        const screeningDetailMatch = path.match(/^\/api\/admin\/screenings\/([a-zA-Z0-9_-]+)$/);
        if (screeningDetailMatch && request.method === 'GET') {
          return withCors(await handleGetScreeningDetail(request, env, adminCtx, screeningDetailMatch[1]));
        }

        // --- AI Interviews ---
        if (path === '/api/admin/interviews' && request.method === 'GET') {
          return withCors(await handleGetInterviews(request, env, adminCtx));
        }

        const interviewDetailMatch = path.match(/^\/api\/admin\/interviews\/([a-zA-Z0-9_-]+)$/);
        if (interviewDetailMatch && request.method === 'GET') {
          return withCors(await handleGetInterviewDetail(request, env, adminCtx, interviewDetailMatch[1]));
        }

        // --- AI Monitoring ---
        if (path === '/api/admin/ai-monitoring' && request.method === 'GET') {
          return withCors(await handleGetAIMonitoring(request, env, adminCtx));
        }

        // --- Payments & Transactions ---
        if (path === '/api/admin/payments' && request.method === 'GET') {
          return withCors(await handleGetPayments(request, env, adminCtx));
        }

        // --- Analytics & Reports ---
        if (path === '/api/admin/analytics' && request.method === 'GET') {
          return withCors(await handleGetAnalytics(request, env, adminCtx));
        }

        // --- Support & Feedback ---
        if (path === '/api/admin/support' && request.method === 'GET') {
          return withCors(await handleGetSupport(request, env, adminCtx));
        }

        const supportUpdateMatch = path.match(/^\/api\/admin\/support\/([a-zA-Z0-9_-]+)$/);
        if (supportUpdateMatch && request.method === 'PATCH') {
          return withCors(await handleUpdateSupportTicket(request, env, adminCtx, supportUpdateMatch[1]));
        }

        // --- Audit Logs ---
        if (path === '/api/admin/audit-logs' && request.method === 'GET') {
          return withCors(await handleGetAuditLogs(request, env, adminCtx));
        }

        // --- Role & Admin Management ---
        if (path === '/api/admin/roles' && request.method === 'GET') {
          return withCors(await handleGetRoles(request, env, adminCtx));
        }

        if (path === '/api/admin/roles' && request.method === 'POST') {
          return withCors(await handleAssignRole(request, env, adminCtx));
        }

        const roleRevokeMatch = path.match(/^\/api\/admin\/roles\/([a-zA-Z0-9_-]+)$/);
        if (roleRevokeMatch && request.method === 'DELETE') {
          return withCors(await handleRevokeRole(request, env, adminCtx, roleRevokeMatch[1]));
        }

        // --- System Settings ---
        if (path === '/api/admin/settings' && request.method === 'GET') {
          return withCors(await handleGetSettings(request, env, adminCtx));
        }

        const settingUpdateMatch = path.match(/^\/api\/admin\/settings\/([a-zA-Z0-9_-]+)$/);
        if (settingUpdateMatch && request.method === 'PUT') {
          return withCors(await handleUpdateSetting(request, env, adminCtx, settingUpdateMatch[1]));
        }

        // --- Login & Session Analytics ---
        if (path === '/api/admin/auth-analytics' && request.method === 'GET') {
          return withCors(await handleGetAuthAnalytics(request, env, adminCtx));
        }

        // 404 for unknown admin routes
        return withCors(
          new Response(
            JSON.stringify({ error: 'Not Found', message: `Admin route '${path}' does not exist.` }),
            { status: 404, headers: { 'Content-Type': 'application/json' } }
          )
        );
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Internal Server Error';
        return withCors(
          new Response(
            JSON.stringify({ error: 'Internal Error', message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
    }

    // Serve unified static frontends when ASSETS binding is available
    //   /admin & /admin/* -> admin-app SPA
    //   everything else   -> user-app SPA
    if (!path.startsWith('/api/') && env.ASSETS && (request.method === 'GET' || request.method === 'HEAD')) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404) {
        return withSecurityHeaders(assetRes);
      }

      // SPA fallback for client-side routes (skip obvious missing static assets)
      // Fetch '/' or '/admin/' (not '/index.html') so Cloudflare Assets serves 200 OK without 307/308 redirecting to '/'
      const isFileRequest = /\.[a-zA-Z0-9]+$/.test(path);
      if (!isFileRequest) {
        const fallbackPath = path === '/admin' || path.startsWith('/admin/') ? '/admin/' : '/';
        const fallbackUrl = new URL(fallbackPath, url.origin);
        return withSecurityHeaders(
          await env.ASSETS.fetch(
            new Request(fallbackUrl.toString(), {
              method: request.method,
              headers: request.headers,
            })
          )
        );
      }
      return withSecurityHeaders(assetRes);
    }

    return withCors(
      new Response(JSON.stringify({ error: 'Not Found', message: 'Endpoint not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      })
    );
  },
};
