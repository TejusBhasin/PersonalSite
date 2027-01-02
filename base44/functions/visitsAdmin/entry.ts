import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { clearAttempts, clientIp, isRateLimited, matches, noteAttempt } from '../../shared/guard.ts';

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

// Visitor logs and ban controls behind one access code. The code is compared in constant
// time and each caller address is throttled, so the log cannot be brute-forced open.
export default async function(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const code = typeof body?.code === 'string' ? body.code : '';
    const expected = (secrets.get('VISITS_ACCESS_CODE') || '').trim();
    if (!expected) {
      return Response.json({ error: 'Access code is not configured' }, { status: 500 });
    }

    const base44 = createClientFromRequest(req);
    const throttleKey = `visits:${clientIp(req)}`;
    if (
      await isRateLimited(base44, throttleKey, {
        max: MAX_ATTEMPTS,
        windowMs: WINDOW_MS,
        globalMax: 40,
        scope: 'visits',
      })
    ) {
      return Response.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
    }
    if (!matches(code.trim(), expected)) {
      await noteAttempt(base44, throttleKey, { windowMs: WINDOW_MS, scope: 'visits' });
      return Response.json({ error: 'Incorrect password' }, { status: 401 });
    }
    await clearAttempts(base44, throttleKey);

    const action = typeof body?.action === 'string' ? body.action : 'list';

    if (action === 'list') {
      const page = await base44.asServiceRole.entities.VisitLog.list({ sort: '-created_date', limit: 150 });
      const rows = Array.isArray(page) ? page : (page?.items || []);
      const visits = rows.map((v) => ({
          id: v.id,
          created_date: v.created_date,
          ip: v.ip,
          client_ip: v.client_ip,
          device_id: v.device_id,
          path: v.path,
          user_agent: (v.user_agent || '').slice(0, 120)
        }))
        .sort((a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime());
      return Response.json({ ok: true, visits });
    }

    if (action === 'banDevice') {
      const deviceId = typeof body?.device_id === 'string' ? body.device_id.trim() : '';
      if (!deviceId) return Response.json({ error: 'device_id is required' }, { status: 400 });
      const existing = await base44.asServiceRole.entities.Banned.filter({ device_id: deviceId });
      if (!existing || existing.length === 0) {
        await base44.asServiceRole.entities.Banned.create({
          device_id: deviceId,
          notes: typeof body?.notes === 'string' ? body.notes : 'Blocked from Visits page'
        });
      }
      return Response.json({ ok: true });
    }

    if (action === 'rssList') {
      const page = await base44.asServiceRole.entities.RssFeed.list({ sort: 'sort_order', limit: 100 });
      const feeds = Array.isArray(page) ? page : (page?.items || []);
      return Response.json({ ok: true, feeds });
    }

    if (action === 'rssSave') {
      const label = String(body?.label || '').trim().slice(0, 80);
      let url = String(body?.url || '').trim().slice(0, 500);
      if (!label) return Response.json({ error: 'A name is required' }, { status: 400 });
      // A pasted "example.com/feed.xml" is the feed they meant, so fill in the scheme.
      if (url && !/^[a-z][a-z0-9+.-]*:\/\//i.test(url) && /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(url)) {
        url = `https://${url}`;
      }
      if (!/^https?:\/\//i.test(url)) {
        return Response.json({ error: 'The feed URL must start with http:// or https://' }, { status: 400 });
      }
      const color = ['lime', 'cyan', 'magenta', 'orange', 'violet', 'blue'].includes(body?.color)
        ? body.color
        : 'cyan';
      const payload = {
        label,
        url,
        color,
        category: String(body?.category || '').trim().slice(0, 60),
        enabled: body?.enabled !== false,
        sort_order: Number(body?.sort_order) || 0,
      };
      const id = typeof body?.id === 'string' ? body.id : '';
      const feed = id
        ? await base44.asServiceRole.entities.RssFeed.update(id, payload)
        : await base44.asServiceRole.entities.RssFeed.create(payload);
      return Response.json({ ok: true, feed });
    }

    if (action === 'rssToggle') {
      const id = typeof body?.id === 'string' ? body.id : '';
      if (!id) return Response.json({ error: 'id is required' }, { status: 400 });
      await base44.asServiceRole.entities.RssFeed.update(id, { enabled: body?.enabled === true });
      return Response.json({ ok: true });
    }

    if (action === 'rssDelete') {
      const id = typeof body?.id === 'string' ? body.id : '';
      if (!id) return Response.json({ error: 'id is required' }, { status: 400 });
      await base44.asServiceRole.entities.RssFeed.delete(id);
      return Response.json({ ok: true });
    }

    if (action === 'banNetwork') {
      const ip = typeof body?.ip === 'string' ? body.ip.trim() : '';
      if (!ip) return Response.json({ error: 'ip is required' }, { status: 400 });
      const existing = await base44.asServiceRole.entities.BlockedNetwork.filter({ ip });
      if (!existing || existing.length === 0) {
        await base44.asServiceRole.entities.BlockedNetwork.create({
          ip,
          label: typeof body?.label === 'string' ? body.label : 'Blocked from Visits page',
          notes: typeof body?.notes === 'string' ? body.notes : 'Blocked from Visits page'
        });
      }
      return Response.json({ ok: true });
    }

    if (action === 'contactLog') {
      const page = await base44.asServiceRole.entities.ContactAccess.list({ sort: '-created_date', limit: 150 });
      const rows = Array.isArray(page) ? page : (page?.items || []);
      const contacts = rows.map((r) => ({
          id: r.id,
          created_date: r.created_date,
          email: r.email,
          contacts: Array.isArray(r.contacts) ? r.contacts : [],
          client_ip: r.client_ip || '',
          device_id: r.device_id || '',
          page: r.page || ''
        }))
        .sort((a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime());
      return Response.json({ ok: true, contacts });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}