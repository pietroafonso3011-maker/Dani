// Banco simples em arquivo JSON (suficiente para um catálogo pequeno). Gravação atômica.
const fs = require('fs');
const path = require('path');

// Funções Vercel não podem gravar na pasta do deploy. O fallback em /tmp evita
// a falha de inicialização; configure armazenamento persistente antes do uso do painel.
const VERCEL_TMP = process.env.VERCEL === '1' ? '/tmp/use-modas' : null;
const DATA = process.env.DATA_DIR || (VERCEL_TMP ? path.join(VERCEL_TMP, 'data') : path.join(__dirname, '..', 'data'));
const UPLOADS = process.env.UPLOAD_DIR || (VERCEL_TMP ? path.join(VERCEL_TMP, 'uploads') : path.join(__dirname, '..', 'uploads'));
const FILE = path.join(DATA, 'db.json');

const defaults = () => ({
  settings: {
    name: 'Loja', whatsapp: '5553992104960',
    instagram: '',
    logo: '/img/loja-logo.png', promoText: '', hours: '', contact: '', delivery: '', privacy: ''
  },
  categories: [],
  banners: [], products: [], users: [], sessions: []
});

let db;
function load() {
  fs.mkdirSync(DATA, { recursive: true });
  fs.mkdirSync(UPLOADS, { recursive: true });
  const exists = fs.existsSync(FILE);
  db = exists ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : defaults();
  let changed = !exists;
  if (exists && db.settings) {
    if (/(?:Dani.*Modas|Use\s+Modas)/i.test(db.settings.name || '')) { db.settings.name = 'Loja'; changed = true; }
    const savedPhone = String(db.settings.whatsapp || '').replace(/\D/g, '');
    if (savedPhone === '555384643971' || savedPhone === '53992104960') { db.settings.whatsapp = '5553992104960'; changed = true; }
    if (db.settings.logo === '/img/logo.jpg') { db.settings.logo = '/img/loja-logo.png'; changed = true; }
    if (/instagram\.com\/use_modas_01/i.test(db.settings.instagram || '')) { db.settings.instagram = ''; changed = true; }
  }
  if (changed) save();
}
function save() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
}
module.exports = { load, save, get: () => db, UPLOADS, DATA };
