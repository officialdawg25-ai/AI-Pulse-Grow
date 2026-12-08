/**
 * Cloudflare Pages Function: POST /api/enquiry
 *
 * Authoritative server-side validation for the business assessment and
 * quotation forms. Validated enquiries are forwarded to ENQUIRY_WEBHOOK_URL
 * (a CRM, automation platform or email relay chosen by the business).
 *
 * If no destination is configured the function returns 503 and the page
 * tells the visitor plainly that the enquiry was NOT sent. It never pretends
 * a submission was processed.
 *
 * Optional KV binding RATE_LIMIT enables a simple per-IP limit.
 */
import { validateEnquiry } from '../../src/lib/enquiry.ts';

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}
interface Env {
  ENQUIRY_WEBHOOK_URL?: string;
  ENQUIRY_WEBHOOK_TOKEN?: string;
  RATE_LIMIT?: KV;
}
type Ctx = { request: Request; env: Env };

const MAX_BODY = 20_000;
const LIMIT = 5; // submissions per IP per hour

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  const origin = request.headers.get('origin');
  if (origin) {
    let sameHost = false;
    try { sameHost = new URL(origin).host === new URL(request.url).host; } catch { /* "null" or malformed */ }
    if (!sameHost) return json(403, { ok: false, message: 'Cross-origin submissions are not accepted.' });
  }
  if (!(request.headers.get('content-type') || '').includes('application/json')) {
    return json(415, { ok: false, message: 'Unsupported content type.' });
  }
  const length = Number(request.headers.get('content-length') || 0);
  if (length > MAX_BODY) return json(413, { ok: false, message: 'Submission too large.' });

  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return json(413, { ok: false, message: 'Submission too large.' });
    body = JSON.parse(text);
  } catch {
    return json(400, { ok: false, message: 'Invalid submission.' });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (typeof body.company_url === 'string' && body.company_url.length > 0) {
    return json(400, { ok: false, message: 'Submission rejected.' });
  }

  if (env.RATE_LIMIT) {
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const key = `enquiry:${ip}:${new Date().toISOString().slice(0, 13)}`;
    const count = Number((await env.RATE_LIMIT.get(key)) || 0);
    if (count >= LIMIT) return json(429, { ok: false, message: 'Too many submissions. Please try again later.' });
    await env.RATE_LIMIT.put(key, String(count + 1), { expirationTtl: 3600 });
  }

  const result = validateEnquiry(body);
  if (!result.ok) return json(422, { ok: false, message: 'Please correct the highlighted fields.', errors: result.errors });

  if (!env.ENQUIRY_WEBHOOK_URL) {
    return json(503, {
      ok: false,
      code: 'not_configured',
      message: 'Our enquiry service is not connected yet, so your details were not sent or stored.',
    });
  }

  const reference = `APG-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
  try {
    const res = await fetch(env.ENQUIRY_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(env.ENQUIRY_WEBHOOK_TOKEN ? { authorization: `Bearer ${env.ENQUIRY_WEBHOOK_TOKEN}` } : {}),
      },
      body: JSON.stringify({ reference, receivedAt: new Date().toISOString(), source: 'website', enquiry: result.data }),
    });
    if (!res.ok) throw new Error(`Destination responded ${res.status}`);
  } catch {
    return json(502, { ok: false, code: 'delivery_failed', message: 'We could not deliver your enquiry just now. Nothing was stored. Please try again shortly.' });
  }

  return json(200, { ok: true, reference });
};

export const onRequest = async () => json(405, { ok: false, message: 'Method not allowed.' });
