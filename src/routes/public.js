const router = require('express').Router();
const db = require('../db');

const inStock = p => p.available !== false && (p.stock == null || p.stock > 0);

router.get('/store', (req, res) => {
  const { settings, categories, banners } = db.get();
  res.json({ settings, categories, banners });
});

router.get('/products', (req, res) => {
  res.json(db.get().products.map(p => ({ ...p, inStock: inStock(p) })));
});

module.exports = router;
