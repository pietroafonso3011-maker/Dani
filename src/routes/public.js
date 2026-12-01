const router = require('express').Router();
const db = require('../db');

const inStock = p => p.available !== false && (p.stock == null || p.stock > 0);
const publicSettings = s => {
  const allowed = ['name', 'whatsapp', 'instagram', 'logo', 'promoText', 'hours', 'contact', 'responseTime', 'address', 'mapsUrl', 'analyticsId', 'delivery', 'privacy', 'terms'];
  return Object.fromEntries(allowed.map(k => [k, typeof s[k] === 'string' ? s[k] : '']));
};
const publicTestimonials = list => (Array.isArray(list) ? list : []).slice(0, 12).map(t => ({
  name: String(t.name || '').slice(0, 80), text: String(t.text || '').slice(0, 500), rating: Math.min(5, Math.max(1, Number(t.rating) || 5)), date: String(t.date || '').slice(0, 20)
})).filter(t => t.name && t.text);

router.get('/store', (req, res) => {
  const { settings, categories, banners, testimonials } = db.get();
  res.json({ settings: publicSettings(settings), categories, banners, testimonials: publicTestimonials(testimonials) });
});
router.get('/products', (req, res) => {
  res.json(db.get().products.map(p => ({ ...p, inStock: inStock(p) })));
});
module.exports = router;
