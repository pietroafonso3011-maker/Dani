// Banco simples em arquivo JSON (suficiente para um catálogo pequeno). Gravação atômica.
const fs = require('fs');
const path = require('path');

const VERCEL_TMP = process.env.VERCEL ? '/tmp/use-modas' : null;
const DATA = process.env.DATA_DIR || (VERCEL_TMP ? path.join(VERCEL_TMP, 'data') : path.join(__dirname, '..', 'data'));
const UPLOADS = process.env.UPLOAD_DIR || (VERCEL_TMP ? path.join(VERCEL_TMP, 'uploads') : path.join(__dirname, '..', 'uploads'));
const FILE = path.join(DATA, 'db.json');

const demoProducts = [
  // Adultas
  {
    id: 'demo-conjunto-linho', name: 'Conjunto Linho Natural',
    description: 'Camisa leve e calça pantalona em tom natural, com caimento confortável para um look elegante do dia a dia.',
    price: 219.90, promoPrice: 0, categoryId: 'c4', images: ['/img/produto-linho-adulto.webp'],
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [], colors: ['Natural'], stock: null,
    available: true, isNew: true, bestSeller: true, featured: true
  },
  {
    id: 'demo-vestido-midi', name: 'Vestido Midi Jardim',
    description: 'Vestido midi terracota com estampa floral delicada e mangas curtas. Uma peça leve para passeios e encontros.',
    price: 169.90, promoPrice: 0, categoryId: 'c3', images: ['/img/produto-vestido-adulto.webp'],
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [], colors: ['Terracota'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: true
  },
  {
    id: 'demo-look-azul', name: 'Look Camisa Azul + Calça Areia',
    description: 'Conjunto coordenado com camisa azul de toque leve e calça reta areia, para compor produções versáteis.',
    price: 239.90, promoPrice: 0, categoryId: 'c4', images: ['/img/produto-camisa-adulto.webp'],
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [], colors: ['Azul e areia'], stock: null,
    available: true, isNew: false, bestSeller: true, featured: false
  },
  {
    id: 'demo-calca-pantalona-lavanda', name: 'Calça Pantalona Lavanda',
    description: 'Calça de cintura alta e pernas amplas em lavanda suave, combinada com blusa de malha marfim.',
    price: 189.90, promoPrice: 0, categoryId: 'c2', images: ['/img/produto-adulto-pantalona-lavanda.webp'],
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [], colors: ['Lavanda', 'Areia'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: true
  },
  {
    id: 'demo-saia-midi-mostarda', name: 'Saia Midi Plissada Mostarda',
    description: 'Saia midi plissada em tom mostarda com blusa branca de mangas curtas para um visual leve e versátil.',
    price: 149.90, promoPrice: 0, categoryId: 'c5', images: ['/img/produto-adulto-saia-mostarda.webp'],
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [], colors: ['Mostarda', 'Preto'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  },
  {
    id: 'demo-blusa-linho-oliva', name: 'Blusa de Linho Oliva',
    description: 'Blusa de linho em verde-oliva, com mangas confortáveis e combinação sugerida em calça reta areia.',
    price: 129.90, promoPrice: 0, categoryId: 'c1', images: ['/img/produto-adulto-blusa-oliva.webp'],
    sizes: ['P', 'M', 'G', 'GG', 'XG'], soldOut: [], colors: ['Oliva', 'Off-white'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  },
  {
    id: 'demo-jaqueta-jeans-clara', name: 'Jaqueta Jeans Clara',
    description: 'Jaqueta jeans de lavagem clara sobre vestido preto midi, uma sobreposição casual para dias amenos.',
    price: 229.90, promoPrice: 0, categoryId: 'c8', images: ['/img/produto-adulto-jaqueta-jeans.webp'],
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [], colors: ['Jeans claro', 'Jeans escuro'], stock: null,
    available: true, isNew: false, bestSeller: false, featured: false
  },
  {
    id: 'demo-vestido-azul-floral', name: 'Vestido Midi Floral Azul',
    description: 'Vestido midi azul com pequenas flores, mangas curtas e faixa no mesmo tecido para marcar a cintura.',
    price: 179.90, promoPrice: 0, categoryId: 'c3', images: ['/img/produto-adulto-vestido-azul.webp'],
    sizes: ['P', 'M', 'G', 'GG', 'XG'], soldOut: [], colors: ['Azul floral', 'Verde floral'], stock: null,
    available: true, isNew: true, bestSeller: true, featured: true
  },
  {
    id: 'demo-conjunto-rosa', name: 'Camisa de Linho Off-white',
    description: 'Camisa de linho leve em tom off-white, apresentada com calça pantalona natural e caimento confortável.',
    price: 219.90, promoPrice: 0, categoryId: 'c1', images: ['/img/produto-linho-adulto.webp'],
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [], colors: ['Off-white', 'Areia'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  },
  {
    id: 'demo-blusa-coral', name: 'Camisa Azul-Clara de Botões',
    description: 'Camisa azul-clara de botões, com manga longa dobrável e caimento amplo para compor looks casuais.',
    price: 119.90, promoPrice: 0, categoryId: 'c1', images: ['/img/produto-camisa-adulto.webp'],
    sizes: ['P', 'M', 'G', 'GG'], soldOut: [], colors: ['Azul-claro', 'Off-white'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  },

  // Infantis — todas as peças são exemplos com vestimenta cotidiana apropriada.
  {
    id: 'demo-jardineira-infantil', name: 'Jardineira Mini Lilás',
    description: 'Jardineira jeans com camiseta lilás de algodão, pensada para acompanhar brincadeiras e passeios.',
    price: 99.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menina.webp'],
    sizes: ['4', '6', '8', '10', '12'], soldOut: [], colors: ['Lilás e jeans'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: true
  },
  {
    id: 'demo-conjunto-infantil', name: 'Conjunto Listrado Mini',
    description: 'Camiseta listrada em algodão e bermuda confortável em tom cáqui, um conjunto fácil para o dia a dia.',
    price: 89.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menino.webp'],
    sizes: ['4', '6', '8', '10', '12'], soldOut: [], colors: ['Verde e cáqui'], stock: null,
    available: true, isNew: false, bestSeller: true, featured: false
  },
  {
    id: 'demo-vestido-infantil-amarelo', name: 'Vestido Infantil Sol',
    description: 'Vestido infantil de algodão amarelo, com mangas curtas e modelagem confortável para passeios.',
    price: 99.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menina.webp'],
    sizes: ['2', '4', '6', '8', '10', '12'], soldOut: [], colors: ['Amarelo', 'Rosa'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: true
  },
  {
    id: 'demo-conjunto-infantil-verde', name: 'Conjunto Infantil Verde e Cáqui',
    description: 'Camiseta verde de algodão e bermuda cáqui, com tênis confortável para acompanhar a rotina.',
    price: 94.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menino.webp'],
    sizes: ['2', '4', '6', '8', '10', '12'], soldOut: [], colors: ['Verde', 'Cáqui'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  },
  {
    id: 'demo-macacao-infantil-azul', name: 'Jardineira Jeans Azul-Clara',
    description: 'Jardineira jeans azul-clara sobre camiseta listrada de algodão para um look infantil prático.',
    price: 109.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menina.webp'],
    sizes: ['2', '4', '6', '8', '10'], soldOut: [], colors: ['Azul-claro', 'Jeans'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  },
  {
    id: 'demo-moletom-infantil-coral', name: 'Conjunto Moletom Coral',
    description: 'Moletom coral e calça jogger azul-marinho em tecido macio para dias mais frescos.',
    price: 139.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menino.webp'],
    sizes: ['4', '6', '8', '10', '12', '14'], soldOut: [], colors: ['Coral e marinho', 'Cinza'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: true
  },
  {
    id: 'demo-jardineira-infantil-jeans', name: 'Jardineira Infantil Jeans Clara',
    description: 'Jardineira de jeans claro sobre camiseta branca de algodão, com visual simples para brincar e passear.',
    price: 104.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menina.webp'],
    sizes: ['2', '4', '6', '8', '10', '12'], soldOut: [], colors: ['Jeans claro', 'Jeans médio'], stock: null,
    available: true, isNew: false, bestSeller: false, featured: false
  },
  {
    id: 'demo-calca-jogger-infantil-oliva', name: 'Calça Jogger Infantil Oliva',
    description: 'Calça jogger verde-oliva com camiseta creme, pensada para combinações casuais e confortáveis.',
    price: 84.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menino.webp'],
    sizes: ['2', '4', '6', '8', '10', '12', '14'], soldOut: [], colors: ['Oliva', 'Cinza'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  },
  {
    id: 'demo-camiseta-infantil-laranja', name: 'Camiseta Infantil Laranja',
    description: 'Camiseta laranja de algodão combinada com bermuda grafite e tênis, para um visual casual colorido.',
    price: 59.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menino.webp'],
    sizes: ['4', '6', '8', '10', '12', '14'], soldOut: [], colors: ['Laranja', 'Azul'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  },
  {
    id: 'demo-conjunto-infantil-lilas', name: 'Conjunto Infantil Listrado Lilás',
    description: 'Blusa listrada lilás e short-saia coordenado, com modelagem infantil confortável e discreta.',
    price: 94.90, promoPrice: 0, categoryId: 'c9', images: ['/img/produto-infantil-menina.webp'],
    sizes: ['2', '4', '6', '8', '10', '12'], soldOut: [], colors: ['Lilás', 'Lavanda'], stock: null,
    available: true, isNew: true, bestSeller: false, featured: false
  }
];

const defaults = () => ({
  settings: {
    name: 'Dani Modas', whatsapp: '555384643971',
    instagram: 'https://www.instagram.com/use_modas_01',
    logo: '/img/logo.jpg',
    promoText: 'Vitrine de demonstração · fotos e produtos ilustrativos · valores de referência',
    hours: '', contact: '',
    responseTime: 'Respondemos o mais rápido possível pelo WhatsApp.',
    address: '', mapsUrl: '', analyticsId: process.env.GA_MEASUREMENT_ID || '',
    delivery: 'Consulte as opções de entrega e retirada pelo WhatsApp.',
    privacy: 'Usamos os dados enviados no WhatsApp apenas para atender seu pedido. Não vendemos nem compartilhamos seus dados para publicidade.',
    terms: 'Os preços e a disponibilidade são confirmados no atendimento. A compra só é concluída após a confirmação da loja.'
  },
  categories: ['Blusas', 'Calças', 'Vestidos', 'Conjuntos', 'Saias', 'Shorts', 'Croppeds', 'Jaquetas', 'Infantil']
    .map((name, i) => ({ id: 'c' + (i + 1), name })),
  banners: [{ title: 'Moda para todos os momentos', text: 'Peças para mulheres e pequenos, com o carinho de sempre.', image: '' }],
  products: demoProducts.map(p => ({ ...p, images: [...p.images], sizes: [...p.sizes], soldOut: [...p.soldOut], colors: [...p.colors] })),
  testimonials: [], users: [], sessions: []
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
