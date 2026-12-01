const express = require('express');
const path = require('path');
const db = require('./src/db');
const auth = require('./src/auth');

db.load();
auth.seedAdmin();

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  next();
});
app.use(express.json({ limit: '1mb' }));

app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use('/api', require('./src/routes/public'));
app.use('/api/admin', require('./src/routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

app.use('/uploads', express.static(db.UPLOADS, { maxAge: '30d', index: false }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '5m' }));

app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Imagem acima de 6 MB.' });
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Erro interno.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Use Modas rodando em http://localhost:${PORT}  (painel: /admin/)`));
