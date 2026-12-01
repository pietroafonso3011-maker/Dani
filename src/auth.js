// Login por usuário e senha com sessão persistente. Nunca use credenciais padrão em produção.
const crypto = require('crypto');
const db = require('./db');

const COOKIE = 'um_sid';
const MAX_AGE = 365 * 24 * 3600;
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const hashPw = (pw, salt = crypto.randomBytes(16).toString('hex')) =>
  `${salt}:${crypto.scryptSync(pw, salt, 64).toString('hex')}`;
function verifyPw(pw, stored) {
  const [salt, h] = String(stored || '').split(':');
  if (!salt || !h) return false;
  try {
    const a = Buffer.from(h, 'hex'), b = crypto.scryptSync(pw, salt, 64);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (_) { return false; }
}

function seedAdmin() {
  const d = db.get();
  if (d.users.length) return;
  const user = String(process.env.ADMIN_USER || '').trim();
  const pass = String(process.env.ADMIN_PASS || '');
  if (!user || pass.length < 12) {
    console.warn('Admin não criado: defina ADMIN_USER e ADMIN_PASS com pelo menos 12 caracteres na primeira execução.');
    return;
  }
  d.users.push({ id: 'u1', username: user, password: hashPw(pass) });
  db.save();
}

function cookies(req) {
  const o = {};
  (req.headers.cookie || '').split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return o;
}
function setCookie(req, res, token, maxAge) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const sameSite = secure ? 'None' : 'Lax';
  res.append('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=${sameSite}; Max-Age=${maxAge}${secure ? '; Secure' : ''}`);
}
function createSession(req, res, user) {
  const token = crypto.randomBytes(32).toString('hex');
  const d = db.get(), now = Date.now();
  d.sessions = d.sessions.filter(s => s.exp > now);
  d.sessions.push({ h: sha(token), userId: user.id, exp: now + MAX_AGE * 1000, seen: now });
  db.save(); setCookie(req, res, token, MAX_AGE);
}
function destroySession(req, res) {
  const t = cookies(req)[COOKIE];
  if (t) { const d = db.get(); d.sessions = d.sessions.filter(s => s.h !== sha(t)); db.save(); }
  setCookie(req, res, '', 0);
}
function currentUser(req, res) {
  const t = cookies(req)[COOKIE]; if (!t) return null;
  const d = db.get(), h = sha(t), now = Date.now();
  const s = d.sessions.find(x => x.h === h && x.exp > now);
  if (!s) return null;
  const u = d.users.find(x => x.id === s.userId); if (!u) return null;
  if (now - s.seen > 24 * 3600 * 1000) { s.seen = now; s.exp = now + MAX_AGE * 1000; db.save(); setCookie(req, res, t, MAX_AGE); }
  return u;
}
function requireAuth(req, res, next) {
  const u = currentUser(req, res);
  if (!u) return res.status(401).json({ error: 'Não autenticado.' });
  req.user = u; next();
}
const tries = new Map();
function loginLimiter(req, res, next) {
  const ip = req.ip, now = Date.now();
  const t = tries.get(ip) || { n: 0, reset: now + 15 * 60000 };
  if (now > t.reset) { t.n = 0; t.reset = now + 15 * 60000; }
  if (t.n >= 5) return res.status(429).json({ error: 'Muitas tentativas. Aguarde 15 minutos.' });
  req.failLogin = () => { t.n++; tries.set(ip, t); };
  req.okLogin = () => tries.delete(ip);
  next();
}
module.exports = { seedAdmin, hashPw, verifyPw, createSession, destroySession, currentUser, requireAuth, loginLimiter };
