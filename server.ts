import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import express, {type NextFunction, type Request, type Response} from 'express';
import nodemailer from 'nodemailer';

interface VisitRecord {
  id: string;
  createdAt: string;
  page: string;
  referrer: string;
  device: string;
  screen: string;
  timezone: string;
  language?: string;
  ip?: string;
  location?: string;
  isp?: string;
  unread: boolean;
}

interface MessageRecord {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  unread: boolean;
  deliveryChannels: string[];
}

interface SavedSmtpConfig {
  user: string;
  notifyTo: string;
  encryptedPass: string;
  iv: string;
  tag: string;
  updatedAt: string;
}

interface NotificationStore {
  adminPassHash: string | null;
  smtpConfig: SavedSmtpConfig | null;
  visits: VisitRecord[];
  messages: MessageRecord[];
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'portfolio-alerts.json');
const KEY_PATH = path.resolve(DATA_DIR, '.smtp-key');
let lastEmailStatus = '';

// Ensure resolved store path remains strictly inside DATA_DIR
if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid notification store path');
}

function loadStore(): NotificationStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: NotificationStore = {
        adminPassHash: null,
        smtpConfig: null,
        visits: [],
        messages: [],
      };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), {encoding: 'utf8', mode: 0o600});
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<NotificationStore>;
    const rawSmtp = parsed.smtpConfig;
    const validSmtp: SavedSmtpConfig | null =
      rawSmtp &&
      typeof rawSmtp.user === 'string' &&
      typeof rawSmtp.notifyTo === 'string' &&
      typeof rawSmtp.encryptedPass === 'string' &&
      typeof rawSmtp.iv === 'string' &&
      typeof rawSmtp.tag === 'string'
        ? {
            user: rawSmtp.user,
            notifyTo: rawSmtp.notifyTo,
            encryptedPass: rawSmtp.encryptedPass,
            iv: rawSmtp.iv,
            tag: rawSmtp.tag,
            updatedAt: typeof rawSmtp.updatedAt === 'string' ? rawSmtp.updatedAt : '',
          }
        : null;
    return {
      adminPassHash: typeof parsed.adminPassHash === 'string' ? parsed.adminPassHash : null,
      smtpConfig: validSmtp,
      visits: Array.isArray(parsed.visits) ? parsed.visits.slice(0, 200) : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages.slice(0, 200) : [],
    };
  } catch {
    return {adminPassHash: null, smtpConfig: null, visits: [], messages: []};
  }
}

function saveStore(store: NotificationStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  const trimmed: NotificationStore = {
    adminPassHash: store.adminPassHash,
    smtpConfig: store.smtpConfig,
    visits: store.visits.slice(0, 200),
    messages: store.messages.slice(0, 200),
  };
  fs.writeFileSync(STORE_PATH, JSON.stringify(trimmed, null, 2), {encoding: 'utf8', mode: 0o600});
}

function getOrCreateSmtpKey(): Buffer {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
  if (fs.existsSync(KEY_PATH)) {
    const hex = fs.readFileSync(KEY_PATH, 'utf8').trim();
    if (/^[0-9a-f]{64}$/i.test(hex)) {
      return Buffer.from(hex, 'hex');
    }
  }
  const key = crypto.randomBytes(32);
  fs.writeFileSync(KEY_PATH, key.toString('hex'), {encoding: 'utf8', mode: 0o600});
  return key;
}

function encryptSmtpSecret(plain: string): {encryptedPass: string; iv: string; tag: string} {
  const key = getOrCreateSmtpKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    encryptedPass: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
  };
}

function decryptSmtpSecret(saved: SavedSmtpConfig): string | null {
  try {
    const key = getOrCreateSmtpKey();
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(saved.iv, 'base64')
    );
    decipher.setAuthTag(Buffer.from(saved.tag, 'base64'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(saved.encryptedPass, 'base64')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}

interface ResolvedSmtp {
  source: 'env' | 'saved';
  user: string;
  pass: string;
  notifyTo: string;
  host: string;
  port: number;
}

function resolveSmtpCredentials(): ResolvedSmtp | null {
  const envUser = (process.env.SMTP_USER || '').trim();
  const envPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const envNotify = (process.env.NOTIFY_EMAIL || envUser || 'sachinpranami92@gmail.com').trim();
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT) || 465;

  if (envUser && envPass && isValidEmail(envNotify)) {
    return {
      source: 'env',
      user: envUser,
      pass: envPass,
      notifyTo: envNotify,
      host,
      port,
    };
  }

  const store = loadStore();
  if (store.smtpConfig) {
    const decryptedPass = decryptSmtpSecret(store.smtpConfig);
    if (decryptedPass && isValidEmail(store.smtpConfig.user) && isValidEmail(store.smtpConfig.notifyTo)) {
      return {
        source: 'saved',
        user: store.smtpConfig.user,
        pass: decryptedPass,
        notifyTo: store.smtpConfig.notifyTo,
        host,
        port,
      };
    }
  }

  return null;
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const hashA = crypto.createHash('sha256').update(candidate).digest();
  const hashB = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function createOwnerToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'owner',
      exp: Date.now() + 24 * 60 * 60 * 1000,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyOwnerToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'owner' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeBody(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isAllowedWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'discord.com' ||
      host === 'discordapp.com' ||
      host.endsWith('.discord.com') ||
      host === 'hooks.slack.com'
    );
  } catch {
    return false;
  }
}

// Lightweight per-IP sliding-window rate limiter
const rateBuckets = new Map<string, number[]>();

function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return false;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0]
      : req.ip || '';
  const cleaned = raw.trim().replace(/^::ffff:/i, '');
  return net.isIP(cleaned) ? cleaned : '';
}

function isPublicIp(ip: string): boolean {
  if (!ip || !net.isIP(ip)) return false;
  if (
    ip === '::1' ||
    ip.startsWith('127.') ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.') ||
    ip.startsWith('fc') ||
    ip.startsWith('fd') ||
    ip.startsWith('fe80:')
  ) {
    return false;
  }
  if (ip.startsWith('172.')) {
    const second = Number(ip.split('.')[1]);
    if (second >= 16 && second <= 31) return false;
  }
  return true;
}

async function lookupVisitorGeo(ip: string): Promise<{location: string; isp: string}> {
  if (!isPublicIp(ip)) {
    return {location: 'Local / Private Network', isp: 'Direct'};
  }
  try {
    const resp = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: AbortSignal.timeout(1500),
    });
    if (!resp.ok) return {location: 'Unknown', isp: 'Unknown'};
    const data = (await resp.json()) as {
      success?: boolean;
      city?: string;
      region?: string;
      country?: string;
      connection?: {isp?: string; org?: string};
    };
    if (!data.success) return {location: 'Unknown', isp: 'Unknown'};
    const locParts = [data.city, data.region, data.country].filter(Boolean);
    const isp = data.connection?.org || data.connection?.isp || 'Unknown';
    return {
      location: locParts.length > 0 ? locParts.join(', ') : 'Unknown',
      isp,
    };
  } catch {
    return {location: 'Unknown', isp: 'Unknown'};
  }
}

function getClientKey(req: Request, bucket: string): string {
  return `${bucket}:${req.ip || 'unknown'}`;
}

async function dispatchFreeNotifications(opts: {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<string[]> {
  const delivered: string[] = ['Owner Inbox'];

  // 1. Optional Free Gmail / SMTP Email Notification
  const smtp = resolveSmtpCredentials();
  if (smtp) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.port === 465,
        auth: {user: smtp.user, pass: smtp.pass},
      });
      await transporter.sendMail({
        from: `"Portfolio Notifier" <${smtp.user}>`,
        to: smtp.notifyTo,
        replyTo: opts.replyTo,
        subject: opts.subject,
        text: opts.text,
        html: opts.html,
      });
      delivered.push('Email');
      lastEmailStatus = `Last email sent to ${smtp.notifyTo}`;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SMTP delivery failed';
      lastEmailStatus = `SMTP error: ${msg.slice(0, 140)}`;
    }
  }

  // 2. Optional Free Discord / Slack Webhook Push Notification
  const webhookUrl = (process.env.DISCORD_WEBHOOK_URL || '').trim();
  if (webhookUrl && isAllowedWebhookUrl(webhookUrl)) {
    try {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          content: `**${opts.subject}**\n${opts.text}`.slice(0, 1900),
        }),
      });
      if (resp.ok) delivered.push('Webhook');
    } catch {
      // Non-fatal
    }
  }

  // 3. Optional Free Telegram Bot Push Notification
  const tgToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const tgChatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  if (tgToken && tgChatId && /^[0-9A-Za-z:_-]{10,120}$/.test(tgToken) && /^-?\d+$/.test(tgChatId)) {
    try {
      const resp = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          chat_id: tgChatId,
          text: `${opts.subject}\n\n${opts.text}`.slice(0, 3800),
        }),
      });
      if (resp.ok) delivered.push('Telegram');
    } catch {
      // Non-fatal
    }
  }

  return delivered;
}

function requireOwner(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !verifyOwnerToken(token)) {
    res.status(401).json({error: 'Unauthorized'});
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  // Public Health & Config Status (no secrets exposed)
  app.get('/api/owner/status', (_req: Request, res: Response) => {
    const store = loadStore();
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const resolvedSmtp = resolveSmtpCredentials();
    const webhookConfigured = Boolean((process.env.DISCORD_WEBHOOK_URL || '').trim());
    const telegramConfigured = Boolean(
      (process.env.TELEGRAM_BOT_TOKEN || '').trim() && (process.env.TELEGRAM_CHAT_ID || '').trim()
    );

    res.json({
      configuredViaEnv: envPass.length > 0,
      claimed: store.adminPassHash !== null,
      smtpSource: resolvedSmtp ? resolvedSmtp.source : 'none',
      emailChannels: {
        smtp: Boolean(resolvedSmtp),
        webhook: webhookConfigured,
        telegram: telegramConfigured,
      },
    });
  });

  // One-time first-run owner passcode setup when ADMIN_PASSCODE env var is not set
  app.post('/api/owner/claim', (req: Request, res: Response) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPass.length > 0) {
      res.status(409).json({error: 'Owner passcode is already configured in environment secrets.'});
      return;
    }

    const store = loadStore();
    if (store.adminPassHash !== null) {
      res.status(409).json({error: 'Owner passcode has already been claimed.'});
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 100) {
      res.status(400).json({error: 'Passcode must be between 6 and 100 characters.'});
      return;
    }

    store.adminPassHash = hashPasscode(passcode);
    saveStore(store);

    const token = createOwnerToken();
    res.status(201).json({token});
  });

  // Owner Sign-In
  app.post('/api/owner/login', (req: Request, res: Response) => {
    if (isRateLimited(getClientKey(req, 'login'), 12, 5 * 60 * 1000)) {
      res.status(429).json({error: 'Too many login attempts. Please wait a few minutes.'});
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({error: 'Passcode is required.'});
      return;
    }

    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const store = loadStore();

    let valid = false;
    if (envPass.length > 0) {
      valid = verifyEnvPasscode(passcode, envPass);
    } else if (store.adminPassHash) {
      valid = verifyPasscodeHash(passcode, store.adminPassHash);
    } else {
      res.status(400).json({error: 'Owner passcode has not been set yet.'});
      return;
    }

    if (!valid) {
      res.status(401).json({error: 'Incorrect owner passcode.'});
      return;
    }

    const token = createOwnerToken();
    res.json({token});
  });

  // Record a portfolio visitor view & automatically email Pranami with visitor details
  app.post('/api/visits', async (req: Request, res: Response) => {
    if (isRateLimited(getClientKey(req, 'visit'), 15, 60 * 1000)) {
      res.status(202).json({ok: true});
      return;
    }

    const page = sanitizeLine(req.body?.page, 160) || '/';
    const referrer = sanitizeLine(req.body?.referrer, 160) || 'Direct Link';
    const device = sanitizeLine(req.body?.device, 120) || 'Desktop Browser';
    const screen = sanitizeLine(req.body?.screen, 40) || 'Unknown';
    const timezone = sanitizeLine(req.body?.timezone, 80) || 'Unknown';
    const language = sanitizeLine(req.body?.language, 40) || 'Unknown';
    const ip = getClientIp(req);

    const geo = await lookupVisitorGeo(ip);
    const visit: VisitRecord = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      page,
      referrer,
      device,
      screen,
      timezone,
      language,
      ip: ip || 'Unavailable',
      location: geo.location,
      isp: geo.isp,
      unread: true,
    };

    const store = loadStore();
    store.visits.unshift(visit);
    saveStore(store);

    const formattedTime = new Date(visit.createdAt).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const summaryText = [
      'Someone just opened your portfolio website.',
      '',
      `Location: ${visit.location}`,
      `Network / Company ISP: ${visit.isp}`,
      `IP Address: ${visit.ip}`,
      `Device & Browser: ${device} (${screen})`,
      `Language: ${language}`,
      `Timezone: ${timezone}`,
      `Traffic Source: ${referrer}`,
      `Page Opened: ${page}`,
      `Time (IST): ${formattedTime}`,
    ].join('\n');

    const summaryHtml = `
      <div style="font-family:sans-serif;max-width:560px;padding:18px;border:1px solid #e5e7eb;border-radius:12px;background:#ffffff;">
        <h2 style="margin:0 0 8px;color:#111827;font-size:18px;">Someone Opened Your Portfolio</h2>
        <p style="margin:0 0 14px;color:#4b5563;font-size:14px;">A visitor just landed on your portfolio website. Here are the detected session details:</p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;color:#1f2937;">
          <tr><td style="padding:6px 0;color:#6b7280;width:155px;"><strong>Location</strong></td><td style="padding:6px 0;">${escapeHtml(visit.location || 'Unknown')}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;"><strong>Network / ISP</strong></td><td style="padding:6px 0;">${escapeHtml(visit.isp || 'Unknown')}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;"><strong>IP Address</strong></td><td style="padding:6px 0;">${escapeHtml(visit.ip || 'Unavailable')}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;"><strong>Device &amp; Browser</strong></td><td style="padding:6px 0;">${escapeHtml(device)} (${escapeHtml(screen)})</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;"><strong>Language</strong></td><td style="padding:6px 0;">${escapeHtml(language)}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;"><strong>Timezone</strong></td><td style="padding:6px 0;">${escapeHtml(timezone)}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;"><strong>Source / Referrer</strong></td><td style="padding:6px 0;">${escapeHtml(referrer)}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;"><strong>Page Opened</strong></td><td style="padding:6px 0;">${escapeHtml(page)}</td></tr>
          <tr><td style="padding:6px 0;color:#6b7280;"><strong>Time (IST)</strong></td><td style="padding:6px 0;">${escapeHtml(formattedTime)}</td></tr>
        </table>
      </div>
    `;

    const deliveryChannels = await dispatchFreeNotifications({
      subject: `Portfolio Visit: ${visit.location} (${device})`,
      text: summaryText,
      html: summaryHtml,
    });

    res.status(201).json({ok: true, id: visit.id, deliveryChannels});
  });

  // Submit a direct message from Contact section
  app.post('/api/messages', async (req: Request, res: Response) => {
    if (isRateLimited(getClientKey(req, 'message'), 8, 60 * 1000)) {
      res.status(429).json({error: 'Too many messages sent recently. Please try again shortly.'});
      return;
    }

    const name = sanitizeLine(req.body?.name, 100);
    const email = sanitizeLine(req.body?.email, 160);
    const topic = sanitizeLine(req.body?.topic, 80) || 'Portfolio Inquiry';
    const message = sanitizeBody(req.body?.message, 3000);

    if (name.length < 2) {
      res.status(400).json({error: 'Please enter your name.'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({error: 'Please enter a valid email address.'});
      return;
    }
    if (message.length < 4) {
      res.status(400).json({error: 'Please enter a short message.'});
      return;
    }

    const createdAt = new Date().toISOString();
    const deliveryChannels = await dispatchFreeNotifications({
      subject: `Portfolio Message (${topic}) from ${name}`,
      text: `From: ${name} <${email}>\nTopic: ${topic}\nTime: ${createdAt}\n\n${message}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;padding:18px;border:1px solid #e5e7eb;border-radius:10px;">
          <h2 style="margin:0 0 8px;color:#111827;">New Portfolio Message</h2>
          <p style="margin:4px 0;font-size:14px;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
          <p style="margin:4px 0;font-size:14px;"><strong>Topic:</strong> ${escapeHtml(topic)}</p>
          <hr style="margin:14px 0;border:none;border-top:1px solid #e5e7eb;" />
          <p style="white-space:pre-wrap;color:#1f2937;font-size:14px;line-height:1.6;">${escapeHtml(message)}</p>
        </div>
      `,
      replyTo: email,
    });

    const record: MessageRecord = {
      id: crypto.randomUUID(),
      createdAt,
      name,
      email,
      topic,
      message,
      unread: true,
      deliveryChannels,
    };

    const store = loadStore();
    store.messages.unshift(record);
    saveStore(store);

    res.status(201).json({
      ok: true,
      id: record.id,
      deliveryChannels,
    });
  });

  // Protected Owner Dashboard: Fetch visitor alerts & direct messages
  app.get('/api/owner/dashboard', requireOwner, (_req: Request, res: Response) => {
    const store = loadStore();
    const unreadVisits = store.visits.filter((v) => v.unread).length;
    const unreadMessages = store.messages.filter((m) => m.unread).length;
    const smtp = resolveSmtpCredentials();
    res.json({
      visits: store.visits,
      messages: store.messages,
      unreadVisits,
      unreadMessages,
      lastEmailStatus,
      smtpConfig: {
        configured: Boolean(smtp),
        source: smtp ? smtp.source : 'none',
        smtpUser: smtp ? smtp.user : '',
        notifyTo: smtp ? smtp.notifyTo : 'sachinpranami92@gmail.com',
      },
    });
  });

  // Protected Owner Action: Mark visits/messages as read
  app.post('/api/owner/mark-read', requireOwner, (req: Request, res: Response) => {
    const target = sanitizeLine(req.body?.type, 20);
    const store = loadStore();

    if (target === 'visits' || target === 'all') {
      store.visits = store.visits.map((v) => ({...v, unread: false}));
    }
    if (target === 'messages' || target === 'all') {
      store.messages = store.messages.map((m) => ({...m, unread: false}));
    }
    saveStore(store);
    res.json({ok: true});
  });

  // Protected Owner Action: Delete a message
  app.delete('/api/owner/messages/:id', requireOwner, (req: Request, res: Response) => {
    const id = sanitizeLine(req.params.id, 80);
    const store = loadStore();
    store.messages = store.messages.filter((m) => m.id !== id);
    saveStore(store);
    res.json({ok: true});
  });

  // Protected Owner Action: Save & verify Gmail SMTP credentials securely on server
  app.post('/api/owner/smtp-config', requireOwner, async (req: Request, res: Response) => {
    const smtpUser = sanitizeLine(req.body?.smtpUser, 160);
    const rawPass = typeof req.body?.smtpPass === 'string' ? req.body.smtpPass.replace(/\s+/g, '') : '';
    const notifyTo = sanitizeLine(req.body?.notifyTo, 160) || smtpUser;

    if (!isValidEmail(smtpUser)) {
      res.status(400).json({error: 'Please enter a valid Gmail / SMTP sender address.'});
      return;
    }
    if (!isValidEmail(notifyTo)) {
      res.status(400).json({error: 'Please enter a valid destination notification email.'});
      return;
    }
    if (rawPass.length < 8 || rawPass.length > 128) {
      res.status(400).json({error: 'Please enter your 16-character Google App Password.'});
      return;
    }

    const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const port = Number(process.env.SMTP_PORT) || 465;

    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {user: smtpUser, pass: rawPass},
      });
      await transporter.verify();
      await transporter.sendMail({
        from: `"Portfolio Notifier" <${smtpUser}>`,
        to: notifyTo,
        subject: 'Portfolio Email Alerts Connected',
        text: `Your portfolio notifications are now active. Visitor views and direct messages will be delivered to ${notifyTo}.`,
      });

      const encrypted = encryptSmtpSecret(rawPass);
      const store = loadStore();
      store.smtpConfig = {
        user: smtpUser,
        notifyTo,
        encryptedPass: encrypted.encryptedPass,
        iv: encrypted.iv,
        tag: encrypted.tag,
        updatedAt: new Date().toISOString(),
      };
      saveStore(store);

      lastEmailStatus = `Last email sent to ${notifyTo}`;
      res.json({ok: true, smtpUser, notifyTo});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gmail SMTP login failed';
      lastEmailStatus = `SMTP error: ${msg.slice(0, 140)}`;
      res.status(400).json({
        error: `Gmail rejected these credentials: ${msg.slice(0, 140)}`,
      });
    }
  });

  // Protected Owner Action: Remove locally saved Gmail SMTP credentials
  app.delete('/api/owner/smtp-config', requireOwner, (_req: Request, res: Response) => {
    const store = loadStore();
    store.smtpConfig = null;
    saveStore(store);
    lastEmailStatus = '';
    res.json({ok: true});
  });

  // Protected Owner Action: Send a live SMTP verification email
  app.post('/api/owner/test-email', requireOwner, async (_req: Request, res: Response) => {
    const smtp = resolveSmtpCredentials();
    if (!smtp) {
      res.status(400).json({
        error: 'Gmail SMTP is not connected yet. Enter your Gmail & App Password below and click Save & Test Email.',
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.port === 465,
        auth: {user: smtp.user, pass: smtp.pass},
      });
      await transporter.sendMail({
        from: `"Portfolio Notifier" <${smtp.user}>`,
        to: smtp.notifyTo,
        subject: 'Portfolio SMTP Test Successful',
        text: 'Your portfolio email notification settings are working properly.',
      });
      lastEmailStatus = `Last email sent to ${smtp.notifyTo}`;
      res.json({ok: true, to: smtp.notifyTo});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SMTP connection failed';
      lastEmailStatus = `SMTP error: ${msg.slice(0, 140)}`;
      res.status(502).json({
        error: `SMTP failed: ${msg.slice(0, 140)}`,
      });
    }
  });

  if (!IS_PRODUCTION) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start portfolio server:', err);
  process.exit(1);
});
