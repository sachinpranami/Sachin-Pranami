import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import express, {type NextFunction, type Request, type Response} from 'express';
import nodemailer from 'nodemailer';

export interface VisitRecord {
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

export interface MessageRecord {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  unread: boolean;
  deliveryChannels: string[];
}

export interface SavedSmtpConfig {
  user: string;
  notifyTo: string;
  encryptedPass: string;
  iv: string;
  tag: string;
  updatedAt: string;
}

export interface EditableProfile {
  name?: string;
  title?: string;
  specialty?: string;
  phone?: string;
  email?: string;
  location?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  resumePdfUrl?: string;
  summary?: string;
}

export interface EditableExperience {
  id: string;
  index: string;
  role: string;
  company: string;
  period: string;
  startYear: number;
  startMonth: number;
  endYear?: number;
  endMonth?: number;
  projectTitle: string;
  projectContext: string;
  summary: string;
  highlights: string[];
  stack: string[];
  techLogos: string[];
  portrait: string;
  portraitAlt: string;
}

export interface EditableSkillDomain {
  id: string;
  group: 'backend' | 'frontend' | 'security' | 'devops';
  icon: string;
  category: string;
  items: string[];
}

export interface EditablePortrait {
  id: string;
  src: string;
  title: string;
  caption: string;
  framing: string;
  aspectClass: string;
}

export interface PortfolioContentOverrides {
  profile?: EditableProfile;
  experiences?: EditableExperience[];
  skillDomains?: EditableSkillDomain[];
  portraits?: EditablePortrait[];
  defaultThemeId?: string;
  enabledThemeIds?: string[];
  updatedAt?: string;
}

interface NotificationStore {
  adminEmail: string | null;
  adminPassHash: string | null;
  smtpConfig: SavedSmtpConfig | null;
  visits: VisitRecord[];
  messages: MessageRecord[];
  content: PortfolioContentOverrides | null;
}

const IS_VERCEL = Boolean(process.env.VERCEL);
const DEFAULT_ADMIN_EMAIL = 'sachinpranami92@gmail.com';
const KV_STORE_KEY = 'sachin_portfolio_store_v1';

function resolveDataDir(): string {
  if (IS_VERCEL) {
    return path.resolve('/tmp', 'sachin-portfolio-data');
  }
  const preferred = path.resolve(process.cwd(), '.data');
  try {
    if (!fs.existsSync(preferred)) {
      fs.mkdirSync(preferred, {recursive: true});
    }
    fs.accessSync(preferred, fs.constants.W_OK);
    return preferred;
  } catch {
    return path.resolve('/tmp', 'sachin-portfolio-data');
  }
}

const DATA_DIR = resolveDataDir();
const STORE_PATH = path.resolve(DATA_DIR, 'portfolio-alerts.json');
const KEY_PATH = path.resolve(DATA_DIR, '.smtp-key');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid notification store path');
}

let lastEmailStatus = '';
let cachedSessionSecret = '';

function getSessionSecret(): string {
  if (cachedSessionSecret) return cachedSessionSecret;

  const envSecret = (process.env.SESSION_SECRET || '').trim();
  if (envSecret.length >= 16) {
    cachedSessionSecret = envSecret;
    return cachedSessionSecret;
  }

  // Deterministic across serverless instances when env secrets are configured
  const envSeed = `${process.env.ADMIN_PASSCODE || ''}:${process.env.SMTP_PASS || ''}:${process.env.ADMIN_EMAIL || ''}`;
  if (envSeed !== '::') {
    cachedSessionSecret = crypto
      .createHash('sha256')
      .update(`${envSeed}:portfolio-session-v1`)
      .digest('hex');
    return cachedSessionSecret;
  }

  cachedSessionSecret = getOrCreateSmtpKey().toString('hex');
  return cachedSessionSecret;
}

function getKvConfig(): {url: string; token: string} | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return {url: url.replace(/\/+$/, ''), token};
}

function emptyStore(): NotificationStore {
  return {
    adminEmail: null,
    adminPassHash: null,
    smtpConfig: null,
    visits: [],
    messages: [],
    content: null,
  };
}

function normalizeStore(parsed: Partial<NotificationStore>): NotificationStore {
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
    adminEmail: typeof parsed.adminEmail === 'string' ? parsed.adminEmail : null,
    adminPassHash: typeof parsed.adminPassHash === 'string' ? parsed.adminPassHash : null,
    smtpConfig: validSmtp,
    visits: Array.isArray(parsed.visits) ? parsed.visits.slice(0, 200) : [],
    messages: Array.isArray(parsed.messages) ? parsed.messages.slice(0, 200) : [],
    content: parsed.content && typeof parsed.content === 'object' ? parsed.content : null,
  };
}

async function loadStore(): Promise<NotificationStore> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const resp = await fetch(`${kv.url}/get/${KV_STORE_KEY}`, {
        headers: {Authorization: `Bearer ${kv.token}`},
        signal: AbortSignal.timeout(3000),
      });
      if (resp.ok) {
        const payload = (await resp.json()) as {result?: string | null};
        if (typeof payload.result === 'string' && payload.result.trim()) {
          const parsed = JSON.parse(payload.result) as Partial<NotificationStore>;
          return normalizeStore(parsed);
        }
        return emptyStore();
      }
    } catch {
      // Fallback to local / tmp disk store
    }
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial = emptyStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<NotificationStore>;
    return normalizeStore(parsed);
  } catch {
    return emptyStore();
  }
}

async function saveStore(store: NotificationStore): Promise<void> {
  const trimmed: NotificationStore = {
    adminEmail: store.adminEmail,
    adminPassHash: store.adminPassHash,
    smtpConfig: store.smtpConfig,
    visits: store.visits.slice(0, 200),
    messages: store.messages.slice(0, 200),
    content: store.content,
  };

  const serialized = JSON.stringify(trimmed, null, 2);

  const kv = getKvConfig();
  if (kv) {
    try {
      await fetch(`${kv.url}/set/${KV_STORE_KEY}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kv.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serialized),
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      // Continue saving local cache
    }
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    fs.writeFileSync(STORE_PATH, serialized, {encoding: 'utf8', mode: 0o600});
  } catch {
    // Non-fatal in read-only environments
  }
}

function getOrCreateSmtpKey(): Buffer {
  try {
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
  } catch {
    const seed = `${process.env.ADMIN_PASSCODE || ''}:${process.env.SMTP_PASS || ''}:fallback-key`;
    return crypto.createHash('sha256').update(seed).digest();
  }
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
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(saved.iv, 'base64'));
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

function resolveSmtpCredentials(store: NotificationStore): ResolvedSmtp | null {
  const envUser = (process.env.SMTP_USER || '').trim();
  const envPass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const envNotify = (process.env.NOTIFY_EMAIL || envUser || DEFAULT_ADMIN_EMAIL).trim();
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

  if (store.smtpConfig) {
    const decryptedPass = decryptSmtpSecret(store.smtpConfig);
    if (
      decryptedPass &&
      isValidEmail(store.smtpConfig.user) &&
      isValidEmail(store.smtpConfig.notifyTo)
    ) {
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
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyOwnerToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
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

function isSafeLinkUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && trimmed.length <= 500) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 2_400_000;
  }
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && trimmed.length <= 800;
  } catch {
    return false;
  }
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

async function dispatchFreeNotifications(
  store: NotificationStore,
  opts: {
    subject: string;
    text: string;
    html: string;
    replyTo?: string;
  }
): Promise<string[]> {
  const delivered: string[] = ['Owner Inbox'];

  // 1. Optional Free Gmail / SMTP Email Notification
  const smtp = resolveSmtpCredentials(store);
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

function sanitizeContentPayload(raw: unknown): PortfolioContentOverrides {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: PortfolioContentOverrides = {updatedAt: new Date().toISOString()};

  if (input.profile && typeof input.profile === 'object') {
    const p = input.profile as Record<string, unknown>;
    const cleanProfile: EditableProfile = {};
    if (typeof p.name === 'string' && p.name.trim()) cleanProfile.name = sanitizeLine(p.name, 80);
    if (typeof p.title === 'string' && p.title.trim()) cleanProfile.title = sanitizeLine(p.title, 100);
    if (typeof p.specialty === 'string' && p.specialty.trim()) {
      cleanProfile.specialty = sanitizeLine(p.specialty, 140);
    }
    if (typeof p.phone === 'string' && p.phone.trim()) cleanProfile.phone = sanitizeLine(p.phone, 40);
    if (typeof p.email === 'string' && isValidEmail(p.email.trim())) {
      cleanProfile.email = p.email.trim();
    }
    if (typeof p.location === 'string' && p.location.trim()) {
      cleanProfile.location = sanitizeLine(p.location, 120);
    }
    if (typeof p.linkedinUrl === 'string' && isSafeLinkUrl(p.linkedinUrl)) {
      cleanProfile.linkedinUrl = p.linkedinUrl.trim();
    }
    if (typeof p.portfolioUrl === 'string' && isSafeLinkUrl(p.portfolioUrl)) {
      cleanProfile.portfolioUrl = p.portfolioUrl.trim();
    }
    if (typeof p.resumePdfUrl === 'string' && isSafeLinkUrl(p.resumePdfUrl)) {
      cleanProfile.resumePdfUrl = p.resumePdfUrl.trim();
    }
    if (typeof p.summary === 'string' && p.summary.trim()) {
      cleanProfile.summary = sanitizeBody(p.summary, 1200);
    }
    out.profile = cleanProfile;
  }

  if (Array.isArray(input.experiences)) {
    const cleanExps: EditableExperience[] = [];
    for (const item of input.experiences.slice(0, 20)) {
      if (!item || typeof item !== 'object') continue;
      const e = item as Record<string, unknown>;
      const role = sanitizeLine(e.role, 120);
      const company = sanitizeLine(e.company, 120);
      if (!role || !company) continue;
      const startYear = Number(e.startYear) || 2023;
      const startMonth = Math.min(12, Math.max(1, Number(e.startMonth) || 1));
      const endYear = e.endYear ? Number(e.endYear) : undefined;
      const endMonth = e.endMonth ? Math.min(12, Math.max(1, Number(e.endMonth))) : undefined;
      const rawPortrait = typeof e.portrait === 'string' ? e.portrait.trim() : '';
      cleanExps.push({
        id: sanitizeLine(e.id, 60) || crypto.randomUUID(),
        index: sanitizeLine(e.index, 10) || String(cleanExps.length + 1).padStart(2, '0'),
        role,
        company,
        period: sanitizeLine(e.period, 60) || 'Present',
        startYear,
        startMonth,
        endYear,
        endMonth,
        projectTitle: sanitizeLine(e.projectTitle, 140) || role,
        projectContext: sanitizeLine(e.projectContext, 160),
        summary: sanitizeBody(e.summary, 800),
        highlights: Array.isArray(e.highlights)
          ? e.highlights
              .map((h) => sanitizeLine(h, 400))
              .filter(Boolean)
              .slice(0, 15)
          : [],
        stack: Array.isArray(e.stack)
          ? e.stack
              .map((s) => sanitizeLine(s, 60))
              .filter(Boolean)
              .slice(0, 25)
          : [],
        techLogos: Array.isArray(e.techLogos)
          ? e.techLogos
              .map((l) => sanitizeLine(l, 30))
              .filter(Boolean)
              .slice(0, 18)
          : ['dotnet', 'angular'],
        portrait: isSafeImageUrl(rawPortrait)
          ? rawPortrait
          : '/assets/aistudio/image_67e03632.png',
        portraitAlt: sanitizeLine(e.portraitAlt, 160) || `${company} portrait`,
      });
    }
    out.experiences = cleanExps;
  }

  if (Array.isArray(input.skillDomains)) {
    const allowedGroups = new Set(['backend', 'frontend', 'security', 'devops']);
    const cleanDomains: EditableSkillDomain[] = [];
    for (const item of input.skillDomains.slice(0, 24)) {
      if (!item || typeof item !== 'object') continue;
      const d = item as Record<string, unknown>;
      const category = sanitizeLine(d.category, 80);
      if (!category) continue;
      const rawGroup = typeof d.group === 'string' ? d.group.trim() : 'backend';
      const group = (allowedGroups.has(rawGroup) ? rawGroup : 'backend') as
        | 'backend'
        | 'frontend'
        | 'security'
        | 'devops';
      cleanDomains.push({
        id: sanitizeLine(d.id, 60) || crypto.randomUUID(),
        group,
        icon: sanitizeLine(d.icon, 30) || 'dotnet',
        category,
        items: Array.isArray(d.items)
          ? d.items
              .map((s) => sanitizeLine(s, 80))
              .filter(Boolean)
              .slice(0, 40)
          : [],
      });
    }
    out.skillDomains = cleanDomains;
  }

  if (Array.isArray(input.portraits)) {
    const cleanPortraits: EditablePortrait[] = [];
    for (const item of input.portraits.slice(0, 12)) {
      if (!item || typeof item !== 'object') continue;
      const p = item as Record<string, unknown>;
      const rawSrc = typeof p.src === 'string' ? p.src.trim() : '';
      if (!isSafeImageUrl(rawSrc)) continue;
      cleanPortraits.push({
        id: sanitizeLine(p.id, 60) || crypto.randomUUID(),
        src: rawSrc,
        title: sanitizeLine(p.title, 100) || 'Portfolio Portrait',
        caption: sanitizeLine(p.caption, 280) || 'Pranami Sachin monochrome studio portrait',
        framing: sanitizeLine(p.framing, 100) || 'Studio Light · Monochrome',
        aspectClass:
          cleanPortraits.length === 0
            ? 'md:col-span-2 md:row-span-2 aspect-[3/4] md:aspect-auto'
            : 'aspect-[3/4]',
      });
    }
    if (cleanPortraits.length > 0) {
      out.portraits = cleanPortraits;
    }
  }

  if (typeof input.defaultThemeId === 'string' && input.defaultThemeId.trim()) {
    out.defaultThemeId = sanitizeLine(input.defaultThemeId, 60);
  }

  if (Array.isArray(input.enabledThemeIds)) {
    const ids = input.enabledThemeIds
      .map((id) => sanitizeLine(id, 60))
      .filter(Boolean)
      .slice(0, 20);
    if (ids.length > 0) {
      out.enabledThemeIds = ids;
    }
  }

  return out;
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

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '4mb'}));

  // Public Health endpoint
  app.get('/api/health', async (_req: Request, res: Response) => {
    const store = await loadStore();
    const smtp = resolveSmtpCredentials(store);
    res.json({
      ok: true,
      runtime: IS_VERCEL ? 'vercel' : 'node',
      persistentCloud: Boolean(getKvConfig()),
      smtpActive: Boolean(smtp),
    });
  });

  // Public Portfolio Content Overrides endpoint
  app.get('/api/content', async (_req: Request, res: Response) => {
    const store = await loadStore();
    res.json({
      content: store.content || null,
    });
  });

  // Public Health & Config Status (no secrets exposed)
  app.get('/api/owner/status', async (_req: Request, res: Response) => {
    const store = await loadStore();
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const resolvedSmtp = resolveSmtpCredentials(store);
    const webhookConfigured = Boolean((process.env.DISCORD_WEBHOOK_URL || '').trim());
    const telegramConfigured = Boolean(
      (process.env.TELEGRAM_BOT_TOKEN || '').trim() && (process.env.TELEGRAM_CHAT_ID || '').trim()
    );

    res.json({
      configuredViaEnv: envPass.length > 0,
      claimed: store.adminPassHash !== null,
      smtpSource: resolvedSmtp ? resolvedSmtp.source : 'none',
      persistentCloud: Boolean(getKvConfig()),
      isServerless: IS_VERCEL,
      emailChannels: {
        smtp: Boolean(resolvedSmtp),
        webhook: webhookConfigured,
        telegram: telegramConfigured,
      },
    });
  });

  // One-time first-run admin credential setup when ADMIN_PASSCODE env var is not set
  app.post('/api/owner/claim', async (req: Request, res: Response) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPass.length > 0) {
      res.status(409).json({error: 'Admin credentials are already configured in environment secrets.'});
      return;
    }

    const store = await loadStore();
    if (store.adminPassHash !== null) {
      res.status(409).json({error: 'Admin credentials have already been claimed.'});
      return;
    }

    const rawEmail = sanitizeLine(req.body?.email, 160) || DEFAULT_ADMIN_EMAIL;
    const passcode =
      typeof req.body?.password === 'string'
        ? req.body.password.trim()
        : typeof req.body?.passcode === 'string'
          ? req.body.passcode.trim()
          : '';

    if (!isValidEmail(rawEmail)) {
      res.status(400).json({error: 'Please enter a valid admin email address.'});
      return;
    }
    if (passcode.length < 6 || passcode.length > 100) {
      res.status(400).json({error: 'Password must be between 6 and 100 characters.'});
      return;
    }

    store.adminEmail = rawEmail.toLowerCase();
    store.adminPassHash = hashPasscode(passcode);
    await saveStore(store);

    const token = createOwnerToken();
    res.status(201).json({token});
  });

  // Owner & Admin Sign-In (supports passcode OR email + password)
  app.post('/api/owner/login', async (req: Request, res: Response) => {
    if (isRateLimited(getClientKey(req, 'login'), 15, 5 * 60 * 1000)) {
      res.status(429).json({error: 'Too many login attempts. Please wait a few minutes.'});
      return;
    }

    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const passcode =
      typeof req.body?.password === 'string'
        ? req.body.password.trim()
        : typeof req.body?.passcode === 'string'
          ? req.body.passcode.trim()
          : '';

    if (!passcode) {
      res.status(400).json({error: 'Password / passcode is required.'});
      return;
    }

    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const store = await loadStore();
    const expectedEmail = envEmail || store.adminEmail?.toLowerCase() || DEFAULT_ADMIN_EMAIL;

    if (rawEmail && rawEmail !== expectedEmail) {
      res.status(401).json({error: 'Incorrect admin email or password.'});
      return;
    }

    let valid = false;
    if (envPass.length > 0) {
      valid = verifyEnvPasscode(passcode, envPass);
    } else if (store.adminPassHash) {
      valid = verifyPasscodeHash(passcode, store.adminPassHash);
    } else {
      res.status(400).json({error: 'Admin credentials have not been set yet.'});
      return;
    }

    if (!valid) {
      res.status(401).json({error: 'Incorrect admin email or password.'});
      return;
    }

    const token = createOwnerToken();
    res.json({token, email: expectedEmail});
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

    const store = await loadStore();
    store.visits.unshift(visit);
    await saveStore(store);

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

    const deliveryChannels = await dispatchFreeNotifications(store, {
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

    const store = await loadStore();
    const createdAt = new Date().toISOString();
    const deliveryChannels = await dispatchFreeNotifications(store, {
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

    store.messages.unshift(record);
    await saveStore(store);

    res.status(201).json({
      ok: true,
      id: record.id,
      deliveryChannels,
    });
  });

  // Protected Owner Dashboard: Fetch visitor alerts & direct messages
  app.get('/api/owner/dashboard', requireOwner, async (_req: Request, res: Response) => {
    const store = await loadStore();
    const unreadVisits = store.visits.filter((v) => v.unread).length;
    const unreadMessages = store.messages.filter((m) => m.unread).length;
    const smtp = resolveSmtpCredentials(store);
    res.json({
      visits: store.visits,
      messages: store.messages,
      unreadVisits,
      unreadMessages,
      lastEmailStatus,
      persistentCloud: Boolean(getKvConfig()),
      isServerless: IS_VERCEL,
      smtpConfig: {
        configured: Boolean(smtp),
        source: smtp ? smtp.source : 'none',
        smtpUser: smtp ? smtp.user : '',
        notifyTo: smtp ? smtp.notifyTo : DEFAULT_ADMIN_EMAIL,
      },
    });
  });

  // Protected Owner Action: Mark visits/messages as read
  app.post('/api/owner/mark-read', requireOwner, async (req: Request, res: Response) => {
    const target = sanitizeLine(req.body?.type, 20);
    const store = await loadStore();

    if (target === 'visits' || target === 'all') {
      store.visits = store.visits.map((v) => ({...v, unread: false}));
    }
    if (target === 'messages' || target === 'all') {
      store.messages = store.messages.map((m) => ({...m, unread: false}));
    }
    await saveStore(store);
    res.json({ok: true});
  });

  // Protected Owner Action: Delete a message
  app.delete('/api/owner/messages/:id', requireOwner, async (req: Request, res: Response) => {
    const id = sanitizeLine(req.params.id, 80);
    const store = await loadStore();
    store.messages = store.messages.filter((m) => m.id !== id);
    await saveStore(store);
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
      const store = await loadStore();
      store.smtpConfig = {
        user: smtpUser,
        notifyTo,
        encryptedPass: encrypted.encryptedPass,
        iv: encrypted.iv,
        tag: encrypted.tag,
        updatedAt: new Date().toISOString(),
      };
      await saveStore(store);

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
  app.delete('/api/owner/smtp-config', requireOwner, async (_req: Request, res: Response) => {
    const store = await loadStore();
    store.smtpConfig = null;
    await saveStore(store);
    lastEmailStatus = '';
    res.json({ok: true});
  });

  // Protected Owner Action: Send a live SMTP verification email
  app.post('/api/owner/test-email', requireOwner, async (_req: Request, res: Response) => {
    const store = await loadStore();
    const smtp = resolveSmtpCredentials(store);
    if (!smtp) {
      res.status(400).json({
        error:
          'Gmail SMTP is not connected yet. Set SMTP_USER/SMTP_PASS in environment variables or save below.',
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

  // Protected Admin Action: Save Portfolio Content Overrides (Skills, Experience, Profile, Images, Themes)
  app.put('/api/admin/content', requireOwner, async (req: Request, res: Response) => {
    const sanitized = sanitizeContentPayload(req.body?.content ?? req.body);
    const store = await loadStore();
    store.content = {
      ...(store.content || {}),
      ...sanitized,
    };
    await saveStore(store);
    res.json({
      ok: true,
      content: store.content,
      persistentCloud: Boolean(getKvConfig()),
      isServerless: IS_VERCEL,
    });
  });

  // Protected Admin Action: Reset Portfolio Content Overrides to defaults
  app.delete('/api/admin/content', requireOwner, async (_req: Request, res: Response) => {
    const store = await loadStore();
    store.content = null;
    await saveStore(store);
    res.json({ok: true});
  });

  return app;
}
