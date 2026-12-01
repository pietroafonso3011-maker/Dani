const router = require('express').Router();
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('../db');
const auth = require('../auth');

const bad = (res, msg, code = 400) => res.status(code).json({ error: msg });
const str = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const list = v => (Array.isArray(v) ? v : String(v || '').split(',')).map(x => str(x, 40)).filter(Boolean);
const money = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN; };
const mutating = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const sameOrigin = (req, res, next) => {
  if (!mutating.has(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) return next();
  const expected = `${req.protocol}://${req.get('host')}`;
  if (origin !== expected) return bad(res, 'Origem não autorizada.', 403);
  next();
};

// ---------- sessão ----------
router.post('/login', auth.loginLimiter, (req, res) => {
  const user = str(req.body.user, 60).toLowerCase(), pw = String(req.body.password || '');
  const u = db.get().users.find(x => x.username.toLowerCase() === user);
  if (!u || !auth.verifyPw(pw, u.password)) { req.failLogin(); return bad(res, 'Usuário ou senha incorretos.', 401); }
  req.okLogin(); auth.createSession(req, res, u); res.json({ ok: true });
});
router.post('/logout', (req, res) => { auth.destroySession(req, res); res.json({ ok: true }); });
router.get('/me', (req, res) => {
  const u = auth.currentUser(req, res);
  u ? res.json({ user: u.username }) : bad(res, 'Não autenticado.', 401);
});

router.use(sameOrigin, auth.requireAuth);

// ---------- upload de imagens ----------
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: (r, f, cb) => cb(null, db.UPLOADS),
    filename: (r, f, cb) => cb(null, crypto.randomUUID() + EXT[f.mimetype])
  }),
  limits: { fileSize: 6 * 1024 * 1024, files: 10 },
  fileFilter: (r, f, cb) => EXT[f.mimetype] ? cb(null, true) : cb(new Error('Envie apenas JPG, PNG, WEBP ou GIF.'))
});
router.post('/upload', (req, res) => upload.array('files', 10)(req, res, err => {
  if (err) return bad(res, err.code === 'LIMIT_FILE_SIZE' ? 'Imagem acima de 6 MB.' : (err.message || 'Falha no envio.'));
  res.json({ urls: (req.files || []).map(f => '/uploads/' + f.filename) });
}));
const dropFile = url => {
  if (typeof url === 'string' && url.startsWith('/uploads/')) fs.unlink(path.join(db.UPLOADS, path.basename(url)), () => {});
};

// ---------- dados ----------
router.get('/data', (req, res) => {
  const { settings, categories, banners, products, testimonials } = db.get();
  res.json({ settings, categories, banners, products, testimonials: testimonials || [] });
});

// ---------- avaliações autorizadas ----------
router.put('/testimonials', (req, res) => {
  const arr = Array.isArray(req.body.testimonials) ? req.body.testimonials : [];
  db.get().testimonials = arr.slice(0, 12).map(t => ({
    name: str(t.name, 80), text: str(t.text, 500), rating: Math.min(5, Math.max(1, parseInt(t.rating, 10) || 5)), date: str(t.date, 20)
  })).filter(t => t.name && t.text);
  db.save(); res.json(db.get().testimonials);
});

// ---------- produtos ----------
function readProduct(b) {
  const d = db.get();
const price = money(b.price), promo = b.promoPrice === '' || b.promoPrice == null ? 0 : money(b.promoPrice);
  if (!str(b.name)) return { error: 'Informe o nome do produto.' };
  if (!(price > 0)) return { error: 'Informe um preço válido.' };
  if (Number.isNaN(promo) || (promo && promo >= price)) return { error: 'O preço promocional deve ser menor que o preço.' };
  if (!d.categories.some(c => c.id === b.categoryId)) return { error: 'Escolha uma categoria.' };
  const stock = b.stock === '' || b.stock == null ? null : Math.max(0, parseInt(b.stock, 10) || 0);
  const safeImage = u => typeof u === 'string' && (
    /^\/uploads\/[A-Za-z0-9._-]+$/.test(u) ||
    /^\/img\/[A-Za-z0-9._-]+\.(?:jpe?g|png|webp|gif)$/i.test(u)
  );
  const images = (Array.isArray(b.images) ? b.images : []).filter(safeImage).slice(0, 10);
  return { value: {
    name: str(b.name, 120), description: str(b.description, 2000), price, promoPrice: promo,
    categoryId: b.categoryId, images, sizes: list(b.sizes), soldOut: list(b.soldOut), colors: list(b.colors),
    stock, available: b.available !== false, isNew: !!b.isNew, bestSeller: !!b.bestSeller, featured: !!b.featured
  } };
}
router.post('/products', (req, res) => {
  const r = readProduct(req.body); if (r.error) return bad(res, r.error);
  const p = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...r.value };
  db.get().products.unshift(p); db.save(); res.json(p);
});
router.put('/products/:id', (req, res) => {
  const d = db.get(), i = d.products.findIndex(p => p.id === req.params.id);
  if (i < 0) return bad(res, 'Produto não encontrado.', 404);
  const r = readProduct(req.body); if (r.error) return bad(res, r.error);
  d.products[i].images.filter(u => !r.value.images.includes(u)).forEach(dropFile);
  d.products[i] = { ...d.products[i], ...r.value }; db.save(); res.json(d.products[i]);
});
router.delete('/products/:id', (req, res) => {
  const d = db.get(), p = d.products.find(x => x.id === req.params.id);
  if (!p) return bad(res, 'Produto não encontrado.', 404);
  p.images.forEach(dropFile); d.products = d.products.filter(x => x !== p); db.save(); res.json({ ok: true });
});

// ---------- categorias ----------
router.post('/categories', (req, res) => {
  const name = str(req.body.name, 40), d = db.get();
  if (!name) return bad(res, 'Digite o nome da categoria.');
  if (d.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) return bad(res, 'Essa categoria já existe.');
  const c = { id: 'c' + crypto.randomBytes(4).toString('hex'), name }; d.categories.push(c); db.save(); res.json(c);
});
router.put('/categories-order', (req, res) => {
  const d = db.get(), ids = Array.isArray(req.body.ids) ? req.body.ids : [];
  d.categories = ids.map(id => d.categories.find(c => c.id === id)).filter(Boolean)
    .concat(d.categories.filter(c => !ids.includes(c.id)));
  db.save(); res.json(d.categories);
});
router.put('/categories/:id', (req, res) => {
  const c = db.get().categories.find(x => x.id === req.params.id), name = str(req.body.name, 40);
  if (!c) return bad(res, 'Categoria não encontrada.', 404);
  if (!name) return bad(res, 'Digite o nome da categoria.');
  c.name = name; db.save(); res.json(c);
});
router.delete('/categories/:id', (req, res) => {
  const d = db.get();
  if (d.products.some(p => p.categoryId === req.params.id)) return bad(res, 'Existem produtos nessa categoria. Mova ou exclua-os primeiro.', 409);
  d.categories = d.categories.filter(c => c.id !== req.params.id); db.save(); res.json({ ok: true });
});

// ---------- banners e loja ----------
router.put('/banners', (req, res) => {
  const d = db.get(), arr = Array.isArray(req.body.banners) ? req.body.banners : [];
  const next = arr.slice(0, 8).map(b => ({ title: str(b.title, 80), text: str(b.text, 160), image: str(b.image, 300) }))
    .filter(b => b.title || b.image);
  d.banners.map(b => b.image).filter(u => !next.some(n => n.image === u)).forEach(dropFile);
  d.banners = next; db.save(); res.json(d.banners);
});
router.put('/settings', (req, res) => {
  const s = db.get().settings, b = req.body;
  const wa = str(b.whatsapp, 20).replace(/\D/g, '');
  if (wa.length < 12) return bad(res, 'WhatsApp inválido. Use o formato 55 + DDD + número.');
  if (b.instagram && !/^https:\/\//.test(b.instagram)) return bad(res, 'O link do Instagram deve começar com https://');
  if (b.analyticsId && !/^G-[A-Z0-9-]+$/i.test(String(b.analyticsId))) return bad(res, 'ID do Google Analytics inválido. Use o formato G-XXXXXXXXXX.');
  if (b.mapsUrl && !/^https:\/\//.test(String(b.mapsUrl))) return bad(res, 'O link do mapa deve começar com https://');
  Object.assign(s, { whatsapp: wa, instagram: str(b.instagram, 300), name: str(b.name, 60) || s.name,
    promoText: str(b.promoText, 160), hours: str(b.hours, 160), contact: str(b.contact, 300),
    responseTime: str(b.responseTime, 180), address: str(b.address, 300), mapsUrl: str(b.mapsUrl, 500),
    analyticsId: str(b.analyticsId, 30), delivery: str(b.delivery, 3000), privacy: str(b.privacy, 5000), terms: str(b.terms, 5000) });
  if (typeof b.logo === 'string' && b.logo && b.logo !== s.logo) {
    if (s.logo.startsWith('/uploads/')) dropFile(s.logo);
    s.logo = b.logo;
  }
  db.save(); res.json(s);
});

// ---------- conta ----------
router.put('/password', (req, res) => {
  const { current, next } = req.body, u = req.user;
  if (!auth.verifyPw(String(current || ''), u.password)) return bad(res, 'Senha atual incorreta.', 403);
  if (String(next || '').length < 8) return bad(res, 'A nova senha precisa ter ao menos 8 caracteres.');
  u.password = auth.hashPw(String(next));
  db.get().sessions = []; db.save();              // encerra as sessões antigas
  auth.createSession(req, res, u); res.json({ ok: true });
});

module.exports = router;
