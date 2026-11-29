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
    name: 'Use Modas', whatsapp: '555384643971',
    instagram: 'https://www.instagram.com/use_modas_01?cnvx=aTh6YnBwczZyc29m',
    logo: '/img/logo.jpg', promoText: '', hours: '', contact: '', delivery: '', privacy: ''
  },
  categories: ['Blusas', 'Calças', 'Vestidos', 'Conjuntos', 'Saias', 'Shorts', 'Croppeds', 'Jaquetas']
    .map((name, i) => ({ id: 'c' + (i + 1), name })),
  banners: [], products: [], users: [], sessions: []
});

let db;
function load() {
  fs.mkdirSync(DATA, { recursive: true });
  fs.mkdirSync(UPLOADS, { recursive: true });
  const exists = fs.existsSync(FILE);
  db = exists ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : defaults();
  if (!exists) save();
}
function save() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
}
module.exports = { load, save, get: () => db, UPLOADS, DATA };
