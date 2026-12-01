// Banco simples em arquivo JSON (suficiente para um catálogo pequeno). Gravação atômica.
const fs = require('fs');
const path = require('path');

const VERCEL_TMP = process.env.VERCEL ? '/tmp/use-modas' : null;
const DATA = process.env.DATA_DIR || (VERCEL_TMP ? path.join(VERCEL_TMP, 'data') : path.join(__dirname, '..', 'data'));
const UPLOADS = process.env.UPLOAD_DIR || (VERCEL_TMP ? path.join(VERCEL_TMP, 'uploads') : path.join(__dirname, '..', 'uploads'));
const FILE = path.join(DATA, 'db.json');

const defaults = () => ({
  settings: {
    name: 'Use Modas', whatsapp: '555384643971',
    instagram: 'https://www.instagram.com/use_modas_01',
    logo: '/img/logo.jpg', promoText: '', hours: '', contact: '',
    responseTime: 'Respondemos o mais rápido possível pelo WhatsApp.',
    address: '', mapsUrl: '', analyticsId: process.env.GA_MEASUREMENT_ID || '',
    delivery: 'Consulte as opções de entrega e retirada pelo WhatsApp.',
    privacy: 'Usamos os dados enviados no WhatsApp apenas para atender seu pedido. Não vendemos nem compartilhamos seus dados para publicidade.',
    terms: 'Os preços e a disponibilidade são confirmados no atendimento. A compra só é concluída após a confirmação da loja.'
  },
  categories: ['Blusas', 'Calças', 'Vestidos', 'Conjuntos', 'Saias', 'Shorts', 'Croppeds', 'Jaquetas']
    .map((name, i) => ({ id: 'c' + (i + 1), name })),
  banners: [], products: [], testimonials: [], users: [], sessions: []
});

let db;
function load() {
  fs.mkdirSync(DATA, { recursive: true });
  fs.mkdirSync(UPLOADS, { recursive: true });
  const exists = fs.existsSync(FILE);
  db = exists ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : defaults();
  db.settings = { ...defaults().settings, ...(db.settings || {}) };
  db.testimonials = Array.isArray(db.testimonials) ? db.testimonials : [];
  if (!exists) save();
}
function save() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE);
}
module.exports = { load, save, get: () => db, UPLOADS, DATA };
