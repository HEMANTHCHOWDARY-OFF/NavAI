import { Env } from '../config';
import { getDeploymentById } from './providerConfig';
import { createAdminServiceClient } from '../services/supabaseService';
import { commitCredits, refundCredits } from './credits';

export interface InterviewTicketRecord {
  ticket: string;
  sessionId: string;
  userId: string;
  deviceId?: string;
  role: string;
  level: string;
  totalQuestions: number;
  liveModelId: string;
  creditRequestId: string;
  systemInstruction?: string;
  expiresAtMs: number;
  used: boolean;
}

export interface SessionRuntimeState {
  sessionId: string;
  userId: string;
  creditRequestId: string;
  totalQuestions: number;
  liveModelId: string;
  startedAtMs: number;
  lastActivityMs: number;
  presenceChecksSent: number;
  awaitingPresenceAckUntilMs: number | null;
  turnIndex: number;
  turnsDelivered: number;
  questionNumber: number;
  ended: boolean;
  fellBackToText: boolean;
}

const FIXED_TOTAL_QUESTIONS = 8;
const TICKET_TTL_MS = 60_000;
const INACTIVITY_MS = 120_000;
const PRESENCE_TIMEOUT_MS = 30_000;
const MAX_PRESENCE_CHECKS = 2;

export class InterviewSessionDO {
  private state: DurableObjectState;
  private env: Env;
  private clientWs: WebSocket | null = null;
  private geminiWs: WebSocket | null = null;

  constructor(state: DurableObjectState, env: Env) {
    this.state = state;
    this.env = env;
  }

  private async getTicket(): Promise<InterviewTicketRecord | null> {
    return (await this.state.storage.get<InterviewTicketRecord>('ticket')) ?? null;
  }

  private async getRuntime(): Promise<SessionRuntimeState | null> {
    return (await this.state.storage.get<SessionRuntimeState>('runtime')) ?? null;
  }

  private async saveRuntime(rt: SessionRuntimeState): Promise<void> {
    await this.state.storage.put('runtime', rt);
  }

  private sendToClient(payload: Record<string, unknown>): void {
    if (!this.clientWs) return;
    try {
      this.clientWs.send(JSON.stringify(payload));
    } catch {
      // client socket closed
    }
  }

  private async persistTranscriptTurn(
    rt: SessionRuntimeState,
    role: 'user' | 'assistant' | 'system',
    text: string
  ): Promise<void> {
    const clean = text.trim();
    if (!clean) return;
    const turnIdx = rt.turnIndex;
    rt.turnIndex += 1;
    if (role === 'assistant') {
      rt.turnsDelivered += 1;
    }
    await this.saveRuntime(rt);

    try {
      const supabase = createAdminServiceClient(this.env);
      await supabase.from('interview_transcripts').upsert(
        {
          session_id: rt.sessionId,
          user_id: rt.userId,
          turn_index: turnIdx,
          role,
          text: clean,
          question_index: rt.questionNumber,
        },
        { onConflict: 'session_id,turn_index' }
      );
    } catch (err) {
      console.error('[InterviewSessionDO] Failed to save transcript turn:', err);
    }
  }

  private async releaseQuotaReservation(sessionId: string): Promise<void> {
    if (!this.env.QUOTA_COORDINATOR) return;
    try {
      const stub = this.env.QUOTA_COORDINATOR.get(
        this.env.QUOTA_COORDINATOR.idFromName('global-quota-coordinator')
      );
      await stub.fetch('https://coordinator.internal/interview/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
    } catch {
      // non-fatal
    }
  }

  /**
   * C2 Interview Commit Rule:
   * - If >= 3 AI turns delivered on abandonment -> commit credits.
   * - If 0 AI turns delivered (outage before turn 1) -> refund credits.
   */
  private async finalizeSessionCredits(rt: SessionRuntimeState, reason: string): Promise<void> {
    if (!rt.creditRequestId) return;
    const reservation = {
      userId: rt.userId,
      requestId: rt.creditRequestId,
      feature: 'AI_INTERVIEW',
      creditsReserved: 0,
    };

    if (rt.turnsDelivered >= 3) {
      await commitCredits(this.env, reservation, {
        providerUsed: 'gemini',
        modelUsed: rt.liveModelId,
        tokensUsed: 0,
      });
    } else if (rt.turnsDelivered === 0) {
      await refundCredits(this.env, reservation, reason);
    }
  }

  private async triggerTextFallback(rt: SessionRuntimeState, reason: string): Promise<void> {
    if (rt.fellBackToText || rt.ended) return;
    rt.fellBackToText = true;
    await this.saveRuntime(rt);

    this.sendToClient({
      type: 'fallback_to_text',
      sessionId: rt.sessionId,
      questionNumber: rt.questionNumber,
      turnsDelivered: rt.turnsDelivered,
      reason,
    });

    try {
      this.geminiWs?.close(1000, 'Fallback to text mode');
    } catch {
      // ignore
    }
    this.geminiWs = null;
  }

  private async endSession(rt: SessionRuntimeState, reason: string): Promise<void> {
    if (rt.ended) return;
    rt.ended = true;
    await this.saveRuntime(rt);
    await this.releaseQuotaReservation(rt.sessionId);
    await this.finalizeSessionCredits(rt, reason);

    this.sendToClient({
      type: 'end',
      sessionId: rt.sessionId,
      reason,
      turnsDelivered: rt.turnsDelivered,
    });

    try {
      this.geminiWs?.close(1000, reason);
    } catch {
      // ignore
    }
    try {
      this.clientWs?.close(1000, reason);
    } catch {
      // ignore
    }
  }

  private async connectGeminiLive(rt: SessionRuntimeState, systemInstruction: string): Promise<void> {
    const dep = getDeploymentById(rt.liveModelId);
    const apiKey = this.env.GEMINI_API_KEY;
    if (!dep || !apiKey) {
      await this.triggerTextFallback(rt, 'LIVE_MODEL_UNAVAILABLE');
      return;
    }

    const wsUrl = `${dep.baseUrl.replace(/^wss:/, 'https:')}?key=${encodeURIComponent(apiKey)}`;
    let upstreamRes: Response;
    try {
      upstreamRes = await fetch(wsUrl, {
        headers: { Upgrade: 'websocket' },
      });
    } catch {
      await this.triggerTextFallback(rt, 'LIVE_CONNECT_FAILED');
      return;
    }

    const geminiWs = (upstreamRes as unknown as { webSocket?: WebSocket }).webSocket;
    if (!geminiWs) {
      await this.triggerTextFallback(rt, 'LIVE_UPGRADE_FAILED');
      return;
    }

    geminiWs.accept();
    this.geminiWs = geminiWs;

    // Send BidiGenerateContent setup with input + output audio transcriptions enabled
    geminiWs.send(
      JSON.stringify({
        setup: {
          model: `models/${dep.apiModelId}`,
          generationConfig: {
            responseModalities: ['AUDIO'],
          },
          systemInstruction: {
            parts: [
              {
                text:
                  systemInstruction ||
                  `You are a Senior Technical Interviewer conducting a 15-minute live voice interview. You are a human interviewer, never an AI assistant. Evaluate every answer strictly like a Google / HCLTech interviewer: never blindly praise vague or wrong answers, challenge wrong answers without teaching, probe for depth, clarify any resume/identity mismatch, never reverse roles or accept greetings as answers, and never mention question numbers.`,
              },
            ],
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      })
    );

    geminiWs.addEventListener('message', (evt) => {
      void (async () => {
        const currentRt = (await this.getRuntime()) ?? rt;
        if (currentRt.ended) return;

        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(typeof evt.data === 'string' ? evt.data : new TextDecoder().decode(evt.data as ArrayBuffer));
        } catch {
          return;
        }

        // Handle GoAway signal gracefully -> fall back to Text Mode
        if (msg.goAway) {
          await this.triggerTextFallback(currentRt, 'GEMINI_LIVE_GOAWAY');
          return;
        }

        const serverContent = msg.serverContent as Record<string, unknown> | undefined;
        if (!serverContent) return;

        if (serverContent.interrupted) {
          this.sendToClient({ type: 'interrupted' });
        }

        const inputTrans = serverContent.inputTranscription as { text?: string } | undefined;
        if (inputTrans?.text) {
          currentRt.lastActivityMs = Date.now();
          currentRt.awaitingPresenceAckUntilMs = null;
          this.sendToClient({ type: 'transcript', role: 'user', text: inputTrans.text });
          await this.persistTranscriptTurn(currentRt, 'user', inputTrans.text);
        }

        const outputTrans = serverContent.outputTranscription as { text?: string } | undefined;
        if (outputTrans?.text) {
          this.sendToClient({ type: 'transcript', role: 'assistant', text: outputTrans.text });
          await this.persistTranscriptTurn(currentRt, 'assistant', outputTrans.text);
        }

        const modelTurn = serverContent.modelTurn as { parts?: Array<{ inlineData?: { data?: string; mimeType?: string }; text?: string }> } | undefined;
        if (modelTurn?.parts) {
          for (const part of modelTurn.parts) {
            if (part.inlineData?.data) {
              this.sendToClient({
                type: 'audio',
                chunk: part.inlineData.data,
                mimeType: part.inlineData.mimeType || 'audio/pcm',
              });
            }
          }
        }
      })();
    });

    geminiWs.addEventListener('close', () => {
      void (async () => {
        const currentRt = await this.getRuntime();
        if (currentRt && !currentRt.ended && !currentRt.fellBackToText) {
          await this.triggerTextFallback(currentRt, 'LIVE_DISCONNECTED');
        }
      })();
    });

    geminiWs.addEventListener('error', () => {
      void (async () => {
        const currentRt = await this.getRuntime();
        if (currentRt && !currentRt.ended && !currentRt.fellBackToText) {
          await this.triggerTextFallback(currentRt, 'LIVE_ERROR');
        }
      })();
    });
  }

  async alarm(): Promise<void> {
    const rt = await this.getRuntime();
    if (!rt || rt.ended) return;

    const nowMs = Date.now();
    if (rt.awaitingPresenceAckUntilMs && nowMs >= rt.awaitingPresenceAckUntilMs) {
      if (rt.presenceChecksSent >= MAX_PRESENCE_CHECKS) {
        await this.endSession(rt, 'ENDED_BY_CANDIDATE_INACTIVITY');
        return;
      }
      rt.awaitingPresenceAckUntilMs = null;
      await this.saveRuntime(rt);
    }

    if (nowMs - rt.lastActivityMs >= INACTIVITY_MS && !rt.awaitingPresenceAckUntilMs) {
      rt.presenceChecksSent += 1;
      rt.awaitingPresenceAckUntilMs = nowMs + PRESENCE_TIMEOUT_MS;
      await this.saveRuntime(rt);
      this.sendToClient({
        type: 'presence_check',
        checkNumber: rt.presenceChecksSent,
        timeoutSeconds: PRESENCE_TIMEOUT_MS / 1000,
      });
    }

    await this.state.storage.setAlarm(nowMs + 15_000);
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // 1. Mint one-time ticket (called by POST /api/ai/interview/start)
    if (url.pathname === '/ticket' && request.method === 'POST') {
      const body = (await request.json()) as Omit<InterviewTicketRecord, 'ticket' | 'expiresAtMs' | 'used'>;
      const ticket = crypto.randomUUID();
      const record: InterviewTicketRecord = {
        ...body,
        ticket,
        expiresAtMs: Date.now() + TICKET_TTL_MS,
        used: false,
      };
      await this.state.storage.put('ticket', record);
      return new Response(JSON.stringify({ ticket, expiresAtMs: record.expiresAtMs }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 2. WebSocket Upgrade with one-time ticket validation (C15)
    if (url.pathname === '/ws' && request.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
      const providedTicket = url.searchParams.get('ticket')?.trim();
      const ticketRec = await this.getTicket();

      if (
        !ticketRec ||
        !providedTicket ||
        ticketRec.used ||
        ticketRec.ticket !== providedTicket ||
        Date.now() > ticketRec.expiresAtMs
      ) {
        return new Response(JSON.stringify({ error: 'Invalid or expired interview ticket' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Consume ticket immediately (one-time use)
      ticketRec.used = true;
      await this.state.storage.put('ticket', ticketRec);

      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      server.accept();
      this.clientWs = server;

      const nowMs = Date.now();
      const rt: SessionRuntimeState = {
        sessionId: ticketRec.sessionId,
        userId: ticketRec.userId,
        creditRequestId: ticketRec.creditRequestId,
        totalQuestions: FIXED_TOTAL_QUESTIONS,
        liveModelId: ticketRec.liveModelId,
        startedAtMs: nowMs,
        lastActivityMs: nowMs,
        presenceChecksSent: 0,
        awaitingPresenceAckUntilMs: null,
        turnIndex: 0,
        turnsDelivered: 0,
        questionNumber: 1,
        ended: false,
        fellBackToText: false,
      };
      await this.saveRuntime(rt);
      await this.state.storage.setAlarm(nowMs + 15_000);

      server.addEventListener('message', (evt) => {
        void (async () => {
          const currentRt = (await this.getRuntime()) ?? rt;
          if (currentRt.ended) return;

          let msg: Record<string, unknown>;
          try {
            msg = JSON.parse(typeof evt.data === 'string' ? evt.data : '{}');
          } catch {
            return;
          }

          currentRt.lastActivityMs = Date.now();
          currentRt.awaitingPresenceAckUntilMs = null;

          if (msg.type === 'presence_ack') {
            await this.saveRuntime(currentRt);
            return;
          }

          if (msg.type === 'question_advance' && typeof msg.questionNumber === 'number') {
            currentRt.questionNumber = Math.min(FIXED_TOTAL_QUESTIONS, Math.max(1, Math.round(msg.questionNumber)));
            await this.saveRuntime(currentRt);
            return;
          }

          if (msg.type === 'end') {
            await this.endSession(currentRt, 'ENDED_BY_CANDIDATE');
            return;
          }

          if (msg.type === 'audio' && typeof msg.chunk === 'string' && this.geminiWs) {
            this.geminiWs.send(
              JSON.stringify({
                realtimeInput: {
                  mediaChunks: [
                    {
                      mimeType: typeof msg.mimeType === 'string' ? msg.mimeType : 'audio/pcm;rate=16000',
                      data: msg.chunk,
                    },
                  ],
                },
              })
            );
          }

          await this.saveRuntime(currentRt);
        })();
      });

      server.addEventListener('close', () => {
        void (async () => {
          const currentRt = await this.getRuntime();
          if (currentRt && !currentRt.ended) {
            await this.endSession(currentRt, 'CLIENT_DISCONNECTED');
          }
        })();
      });

      await this.connectGeminiLive(rt, ticketRec.systemInstruction ?? '');

      return new Response(null, { status: 101, webSocket: client });
    }

    return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404 });
  }
}
