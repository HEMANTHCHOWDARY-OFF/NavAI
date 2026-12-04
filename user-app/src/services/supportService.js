import { supabase } from '../utils/supabaseClient';

const STORAGE_KEY_PREFIX = 'navai_user_support_tickets_';

const isUuid = (val) =>
  typeof val === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);

const getLocalKey = (userId) => `${STORAGE_KEY_PREFIX}${userId || 'guest'}`;

const readLocalTickets = (userId) => {
  try {
    const raw = localStorage.getItem(getLocalKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeLocalTickets = (userId, tickets) => {
  try {
    localStorage.setItem(getLocalKey(userId), JSON.stringify(tickets.slice(0, 100)));
  } catch {
    // ignore storage quota errors
  }
};

const syncTicketToLocalServer = async (ticket) => {
  try {
    await fetch('/__navai_local_state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'support_ticket',
        payload: ticket,
      }),
    });
  } catch {
    // non-fatal if running in production build without Vite middleware
  }
};

export const submitSupportTicket = async ({
  user,
  type = 'ticket',
  category = 'Technical Issue',
  subject,
  description,
  priority = 'medium',
}) => {
  const cleanSubject = String(subject || '').trim();
  const cleanDescription = String(description || '').trim();

  if (cleanSubject.length < 3) {
    throw new Error('Please enter a subject (at least 3 characters).');
  }
  if (cleanDescription.length < 10) {
    throw new Error('Please describe your problem or feedback (at least 10 characters).');
  }

  const now = new Date().toISOString();
  const ticketId = `TKT-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

  const ticket = {
    id: ticketId,
    user_id: isUuid(user?.id) ? user.id : null,
    user_email: user?.email || 'anonymous@navai.app',
    user_name: user?.name || user?.email?.split('@')[0] || 'NavAI User',
    type: type === 'feedback' ? 'feedback' : 'ticket',
    category: category || 'General',
    subject: cleanSubject,
    description: cleanDescription,
    priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
    status: 'open',
    admin_notes: '',
    created_at: now,
    updated_at: now,
  };

  // 1. Persist to Supabase if table exists and user is authenticated
  if (isUuid(user?.id) && !user?.isDemo) {
    try {
      const { error } = await supabase.from('support_tickets').insert(ticket);
      if (error) {
        console.info('[supportService] Supabase insert note:', error.message);
      }
    } catch (err) {
      console.info('[supportService] Supabase fallback active:', err.message);
    }
  }

  // 2. Sync to shared local runtime state so Admin Support Desk sees it immediately
  await syncTicketToLocalServer(ticket);

  // 3. Cache locally for the user's "My Tickets" list
  const existing = readLocalTickets(user?.id);
  writeLocalTickets(user?.id, [ticket, ...existing]);

  return ticket;
};

export const fetchUserSupportTickets = async (user) => {
  const localTickets = readLocalTickets(user?.id);
  const mergedMap = new Map();

  // Check shared local runtime state for any admin status updates
  try {
    const res = await fetch('/__navai_local_state');
    if (res.ok) {
      const state = await res.json();
      const serverTickets = Array.isArray(state?.supportTickets) ? state.supportTickets : [];
      for (const t of serverTickets) {
        if (
          (user?.id && t.user_id === user.id) ||
          (user?.email && t.user_email === user.email) ||
          localTickets.some((lt) => lt.id === t.id)
        ) {
          mergedMap.set(t.id, t);
        }
      }
    }
  } catch {
    // ignore
  }

  // Also query Supabase if authenticated
  if (isUuid(user?.id) && !user?.isDemo) {
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        for (const t of data) {
          mergedMap.set(t.id, t);
        }
      }
    } catch {
      // ignore
    }
  }

  for (const t of localTickets) {
    if (!mergedMap.has(t.id)) {
      mergedMap.set(t.id, t);
    }
  }

  return Array.from(mergedMap.values()).sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
};
