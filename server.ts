import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const RECIPIENT_EMAIL =
  process.env.APPLICATION_TO_EMAIL?.trim() || 'rohitscales01@gmail.com';

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();

  // Opportunistic cleanup so memory stays bounded
  if (rateLimitStore.size > 500) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }

  const existing = rateLimitStore.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(clientKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return false;
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  existing.count += 1;
  return false;
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

interface ApplicationPayload {
  nameAndBrand: string;
  websiteOrSocial: string;
  workEmail: string;
  bottleneck: string;
}

function buildEmailContent(payload: ApplicationPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const safeSubjectName = stripHeaderControls(payload.nameAndBrand).slice(0, 80);
  const subject = `New Scalehouse Application — ${safeSubjectName}`;
  const submittedAt = new Date().toISOString();

  const text = [
    'New Scalehouse Application',
    '--------------------------',
    `Name & Brand: ${payload.nameAndBrand}`,
    `Website / Instagram: ${payload.websiteOrSocial}`,
    `Work Email: ${payload.workEmail}`,
    `Submitted At (UTC): ${submittedAt}`,
    '',
    'Biggest Growth Bottleneck:',
    payload.bottleneck,
  ].join('\n');

  const safeName = escapeHtml(payload.nameAndBrand);
  const safeSite = escapeHtml(payload.websiteOrSocial);
  const safeEmail = escapeHtml(payload.workEmail);
  const safeBottleneck = escapeHtml(payload.bottleneck).replaceAll('\n', '<br />');
  const safeTimestamp = escapeHtml(submittedAt);

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background-color:#F7FAF8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F3D19;">
    <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #D9E5DC;border-radius:16px;padding:28px;">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#16A34A;font-weight:700;">
        New Scalehouse Application
      </p>
      <h1 style="margin:0 0 20px;font-size:22px;color:#0F3D19;">${safeName}</h1>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E8EFEA;font-size:13px;color:#4B6350;width:160px;">Website / Instagram</td>
          <td style="padding:10px 0;border-bottom:1px solid #E8EFEA;font-size:14px;color:#0F3D19;font-weight:600;">${safeSite}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E8EFEA;font-size:13px;color:#4B6350;">Work Email</td>
          <td style="padding:10px 0;border-bottom:1px solid #E8EFEA;font-size:14px;color:#0F3D19;font-weight:600;">${safeEmail}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E8EFEA;font-size:13px;color:#4B6350;">Submitted At (UTC)</td>
          <td style="padding:10px 0;border-bottom:1px solid #E8EFEA;font-size:13px;color:#2A3F2E;">${safeTimestamp}</td>
        </tr>
      </table>
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#4B6350;font-weight:600;">
        Biggest Growth Bottleneck
      </p>
      <div style="background:#F3F7F4;border:1px solid #DDE7DF;border-radius:10px;padding:14px;font-size:14px;line-height:1.6;color:#0F3D19;">
        ${safeBottleneck}
      </div>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}

function isEmailConfigured(): boolean {
  const hasSmtp = Boolean(
    process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()
  );
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  return hasSmtp || hasResend;
}

async function sendApplicationEmail(payload: ApplicationPayload): Promise<void> {
  const { subject, text, html } = buildEmailContent(payload);
  const replyTo = stripHeaderControls(payload.workEmail);

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `Scalehouse Applications <${smtpUser}>`,
      to: RECIPIENT_EMAIL,
      replyTo,
      subject,
      text,
      html,
    });
    return;
  }

  if (resendApiKey) {
    const fromAddress =
      process.env.RESEND_FROM?.trim() || 'Scalehouse <onboarding@resend.dev>';

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [RECIPIENT_EMAIL],
        reply_to: replyTo,
        subject,
        text,
        html,
      }),
    });

    if (!response.ok) {
      throw new Error(`Resend API error (${response.status})`);
    }
    return;
  }

  throw new Error('EMAIL_NOT_CONFIGURED');
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/apply', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many submissions. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({
        ok: false,
        error: 'Invalid application payload.',
      });
      return;
    }

    // Silent honeypot rejection for automated spam bots
    if (typeof body.companyFax === 'string' && body.companyFax.trim().length > 0) {
      res.status(200).json({ ok: true, delivered: true });
      return;
    }

    const nameAndBrand =
      typeof body.nameAndBrand === 'string' ? stripHeaderControls(body.nameAndBrand) : '';
    const websiteOrSocial =
      typeof body.websiteOrSocial === 'string' ? body.websiteOrSocial.trim() : '';
    const workEmail =
      typeof body.workEmail === 'string' ? stripHeaderControls(body.workEmail) : '';
    const bottleneck =
      typeof body.bottleneck === 'string' ? body.bottleneck.trim() : '';

    if (!nameAndBrand || nameAndBrand.length > 120) {
      res.status(400).json({
        ok: false,
        error: 'Please enter your name and brand name (under 120 characters).',
      });
      return;
    }

    if (!websiteOrSocial || websiteOrSocial.length > 200) {
      res.status(400).json({
        ok: false,
        error: 'Please share your website or Instagram URL.',
      });
      return;
    }

    if (!workEmail || workEmail.length > 180 || !EMAIL_REGEX.test(workEmail)) {
      res.status(400).json({
        ok: false,
        error: 'Please enter a valid work email address.',
      });
      return;
    }

    if (bottleneck.length < 10 || bottleneck.length > 2000) {
      res.status(400).json({
        ok: false,
        error: 'Please describe your growth bottleneck (10 to 2000 characters).',
      });
      return;
    }

    if (!isEmailConfigured()) {
      res.status(503).json({
        ok: false,
        configured: false,
        recipient: RECIPIENT_EMAIL,
        error:
          'Direct email delivery is not configured yet. Please send your application using the email button below.',
      });
      return;
    }

    try {
      await sendApplicationEmail({
        nameAndBrand,
        websiteOrSocial,
        workEmail,
        bottleneck,
      });

      res.status(200).json({
        ok: true,
        delivered: true,
      });
    } catch {
      console.error('Failed to deliver Scalehouse application email.');
      res.status(502).json({
        ok: false,
        configured: true,
        recipient: RECIPIENT_EMAIL,
        error:
          'We could not deliver your application automatically right now. Please try again or send it via your email app.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Scalehouse server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
