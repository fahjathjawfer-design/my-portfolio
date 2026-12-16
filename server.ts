import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const RECIPIENT_EMAIL = (process.env.CONTACT_TO_EMAIL || 'fahjathjawfer01@gmail.com').trim();

// Simple in-memory rate limiter for /api/contact (5 requests per 15 minutes per IP)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();

  // Periodic cleanup of expired entries
  if (rateLimitStore.size > 500) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }

  const current = rateLimitStore.get(ip);
  if (!current || current.resetAt <= now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  current.count += 1;
  return { allowed: true };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function containsHeaderInjection(value: string): boolean {
  return /[\r\n]/.test(value);
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

async function sendViaSmtp(payload: ContactPayload): Promise<void> {
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const smtpSecure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.toLowerCase() === 'true'
    : smtpPort === 465;
  const smtpFrom = (process.env.SMTP_FROM || `"Portfolio Contact" <${smtpUser}>`).trim();

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const safeName = sanitizeHeaderValue(payload.name);
  const safeSubject = sanitizeHeaderValue(payload.subject || 'Portfolio Contact Inquiry');
  const sentAt = new Date().toISOString();

  const textBody = [
    `New Portfolio Contact Message`,
    `=============================`,
    `From: ${payload.name} <${payload.email}>`,
    `Subject: ${safeSubject}`,
    `Sent At: ${sentAt}`,
    ``,
    `Message:`,
    payload.message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; border-radius: 12px; overflow: hidden; border: 1px solid #1e293b;">
      <div style="background: linear-gradient(135deg, #0b1120 0%, #19243e 100%); padding: 24px 28px; border-bottom: 1px solid #334155;">
        <p style="margin: 0 0 4px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #38bdf8; font-weight: 700;">Portfolio Contact Form</p>
        <h2 style="margin: 0; font-size: 20px; color: #f8fafc;">${escapeHtml(safeSubject)}</h2>
      </div>
      <div style="padding: 24px 28px; background: #111a2e;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #94a3b8; width: 90px;"><strong>Sender:</strong></td>
            <td style="padding: 6px 0; color: #f8fafc;">${escapeHtml(payload.name)}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>Email:</strong></td>
            <td style="padding: 6px 0;"><a href="mailto:${escapeHtml(payload.email)}" style="color: #38bdf8; text-decoration: none;">${escapeHtml(payload.email)}</a></td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>Received:</strong></td>
            <td style="padding: 6px 0; color: #cbd5e1;">${escapeHtml(sentAt)}</td>
          </tr>
        </table>
        <div style="padding: 16px 18px; background: #0b1120; border: 1px solid #1e293b; border-radius: 8px; white-space: pre-wrap; line-height: 1.6; color: #e2e8f0; font-size: 14px;">${escapeHtml(payload.message)}</div>
      </div>
      <div style="padding: 14px 28px; background: #0b1120; border-top: 1px solid #1e293b; font-size: 12px; color: #64748b;">
        Reply directly to this email to respond to ${escapeHtml(payload.name)}.
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: smtpFrom,
    to: RECIPIENT_EMAIL,
    replyTo: `"${safeName.replace(/"/g, '')}" <${payload.email}>`,
    subject: `[Portfolio] ${safeSubject} — ${safeName}`,
    text: textBody,
    html: htmlBody,
  });
}

async function sendViaResend(payload: ContactPayload): Promise<void> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const fromAddress = (process.env.RESEND_FROM || 'Portfolio Contact <onboarding@resend.dev>').trim();
  const safeName = sanitizeHeaderValue(payload.name);
  const safeSubject = sanitizeHeaderValue(payload.subject || 'Portfolio Contact Inquiry');
  const sentAt = new Date().toISOString();

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [RECIPIENT_EMAIL],
      reply_to: payload.email,
      subject: `[Portfolio] ${safeSubject} — ${safeName}`,
      text: `From: ${payload.name} <${payload.email}>\nSubject: ${safeSubject}\nSent: ${sentAt}\n\n${payload.message}`,
      html: `<p><strong>From:</strong> ${escapeHtml(payload.name)} (${escapeHtml(payload.email)})</p><p><strong>Subject:</strong> ${escapeHtml(safeSubject)}</p><hr><pre style="font-family:inherit;white-space:pre-wrap;">${escapeHtml(payload.message)}</pre>`,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Resend API request failed');
    throw new Error(`Resend API error (${response.status}): ${errorText}`);
  }
}

function isMailerConfigured(): boolean {
  const hasSmtp = Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  return hasSmtp || hasResend;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rateCheck = checkRateLimit(clientIp);
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSec ?? 60));
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Too many messages sent recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ ok: false, code: 'INVALID_BODY', error: 'Invalid request payload.' });
      return;
    }

    // Honeypot check (bots often fill hidden fields)
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true, message: 'Message received.' });
      return;
    }

    const rawName = typeof body.name === 'string' ? body.name.trim() : '';
    const rawEmail = typeof body.email === 'string' ? body.email.trim() : '';
    const rawSubject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (rawName.length < 2 || rawName.length > 100 || containsHeaderInjection(rawName)) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter a valid name (2–100 characters).',
      });
      return;
    }

    if (
      rawEmail.length < 5 ||
      rawEmail.length > 254 ||
      containsHeaderInjection(rawEmail) ||
      !EMAIL_REGEX.test(rawEmail)
    ) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter a valid email address.',
      });
      return;
    }

    if (rawSubject.length > 150 || containsHeaderInjection(rawSubject)) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Subject must be 150 characters or fewer on a single line.',
      });
      return;
    }

    if (rawMessage.length < 10 || rawMessage.length > 3000) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please write a message between 10 and 3000 characters.',
      });
      return;
    }

    if (!isMailerConfigured()) {
      res.status(503).json({
        ok: false,
        code: 'MAILER_NOT_CONFIGURED',
        error: `Email delivery is not configured on the server yet. Please configure SMTP_USER and SMTP_PASS (or RESEND_API_KEY) in environment secrets, or email ${RECIPIENT_EMAIL} directly.`,
      });
      return;
    }

    const payload: ContactPayload = {
      name: rawName,
      email: rawEmail,
      subject: rawSubject || 'Portfolio Contact Inquiry',
      message: rawMessage,
    };

    try {
      if (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()) {
        await sendViaSmtp(payload);
      } else {
        await sendViaResend(payload);
      }

      res.status(200).json({
        ok: true,
        message: 'Your message has been delivered to my inbox.',
      });
    } catch (err) {
      console.error('Failed to send contact email:', err instanceof Error ? err.message : 'Unknown error');
      res.status(502).json({
        ok: false,
        code: 'DELIVERY_FAILED',
        error: `Unable to deliver your message right now. Please try again shortly or email ${RECIPIENT_EMAIL} directly.`,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use('/js', express.static(path.resolve(__dirname, 'js')));
    app.use('/css', express.static(path.resolve(__dirname, 'css')));
    app.use('/images', express.static(path.resolve(__dirname, 'images')));
    app.use('/assets', express.static(path.resolve(__dirname, 'assets')));

    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
