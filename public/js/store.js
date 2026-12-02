// Vitrine Use Modas: catálogo da API mais amostras estáticas; demos nunca são gravadas no banco.
(() => {
const $ = s => document.querySelector(s);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const M = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
const DEMOS = Array.isArray(window.UM_DEMO_PRODUCTS) ? window.UM_DEMO_PRODUCTS : [];
let D = { s: {}, cats: [], banners: [], testimonials: [], p: [] }, cart = ld('um_cart', []), fav = ld('um_fav', []), heroCleanup = null;
const S = { cat: 'Todos', q: '', sort: 'rel', fo: false, onlyAv: false, size: '', color: '', m: null, sel: {}, qty: 1, img: 0, zm: false, cart: false, info: null };
const P = id => D.p.find(x => x.id === id);
const pr = p => p.promoPrice && p.promoPrice < p.price ? p.promoPrice : p.price;
const sale = p => pr(p) < p.price;
const maxq = p => p && p.demo ? 5 : (p && p.stock == null ? 99 : Number(p && p.stock) || 0);
const catName = id => (D.cats.find(c => c.id === id) || {}).name || '';
const wa = t => `https://wa.me/${String(D.s.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(t)}`;
const img = (p, i = 0) => p.images && p.images[i] ? `<img src="${E(p.images[i])}" alt="${E(p.name)}" loading="lazy" decoding="async">` : '<span>Sem foto</span>';
const colorHex = c => ({'preto':'#222','azul':'#446b91','azul claro':'#83a6c6','azul médio':'#4e7190','azul escuro':'#273c5b','azul-marinho':'#26354e','off-white':'#f3efe6','branco':'#fff','areia':'#cbb89a','caqui':'#b9a277','bege':'#c7aa8f','rosa':'#d989a5','rosa claro':'#ebc8d0','rosa antigo':'#ba8490','terracota':'#b9694e','mostarda':'#d2a63d','verde oliva':'#70764c','cinza':'#858585','creme':'#e8dec9','vinho':'#713247'}[(c || '').toLowerCase()] || '#b99f78');

function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2800) }
function slug(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }

async function load() {
  const [sr, prd] = await Promise.all([fetch('/api/store'), fetch('/api/products')]);
  if (!sr.ok || !prd.ok) throw new Error('API indisponível');
  const s = await sr.json(), apiProducts = await prd.json();
  const apiCats = Array.isArray(s.categories) ? s.categories : [];
  const missingNames = [...new Set(DEMOS.map(p => p.category).filter(name => !apiCats.some(c => String(c.name).toLowerCase() === name.toLowerCase())))];
  const cats = [...apiCats, ...missingNames.map(name => ({ id: `demo-cat-${slug(name)}`, name }))];
  const demos = DEMOS.map(p => {
    const c = cats.find(x => String(x.name).toLowerCase() === p.category.toLowerCase());
    return { ...p, categoryId: c ? c.id : `demo-cat-${slug(p.category)}`, demo: true, inStock: true, stock: null };
  });
  D = { s: s.settings || {}, cats, banners: Array.isArray(s.banners) ? s.banners : [], testimonials: s.testimonials || [], p: [...(Array.isArray(apiProducts) ? apiProducts : []), ...demos] };
  cart = cart.filter(c => P(c.id)); sv('um_cart', cart);
}

function list() {
  const q = S.q.toLowerCase();
  const l = D.p.filter(p => {
    if (S.fo && !fav.includes(p.id)) return false;
    if (S.onlyAv && (p.demo || !p.inStock)) return false;
    if (S.size && !(p.sizes || []).includes(S.size)) return false;
    if (S.color && !(p.colors || []).includes(S.color)) return false;
    if (S.cat === 'Adulto' && p.collection !== 'adulto') return false;
    if (S.cat === 'Infantil' && p.collection !== 'infantil') return false;
    if (S.cat === 'Novidades' && (!p.isNew || p.demo)) return false;
    if (S.cat === 'Sale' && (!sale(p) || p.demo)) return false;
    if (!['Todos', 'Adulto', 'Infantil', 'Novidades', 'Sale'].includes(S.cat) && catName(p.categoryId) !== S.cat) return false;
    return !q || [p.name, catName(p.categoryId), (p.colors || []).join(' '), p.description].join(' ').toLowerCase().includes(q);
  });
  if (S.sort === 'min') l.sort((a, b) => pr(a) - pr(b));
  if (S.sort === 'max') l.sort((a, b) => pr(b) - pr(a));
  if (S.sort === 'new') l.sort((a, b) => !!b.isNew - !!a.isNew);
  return l;
}

function card(p) {
  const tag = p.demo ? '<span class="tag demo">Item demonstrativo</span>' : !p.inStock ? '<span class="tag">Esgotado</span>' : sale(p) ? '<span class="tag s">Promoção</span>' : p.isNew ? '<span class="tag">Novidade</span>' : '';
  const colors = (p.colors || []).slice(0, 4).map(c => `<i class="swatch" style="--sw:${colorHex(c)}" title="${E(c)}"></i>`).join('');
  return `<article class="card"><button class="ph" data-a="open" data-id="${E(p.id)}" aria-label="Ver ${E(p.name)}" style="width:100%">${img(p)}</button>${tag}
<button class="hb" data-a="fav" data-id="${E(p.id)}" aria-label="Favoritar ${E(p.name)}" aria-pressed="${fav.includes(p.id)}">${fav.includes(p.id) ? '♥' : '♡'}</button>
<span class="category-meta">${p.demo ? `${p.collection === 'infantil' ? 'Infantil' : 'Adulto'} · ` : ''}${E(catName(p.categoryId))}${colors ? ` · <span class="card-swatches">${colors}</span>` : ''}</span>
<h3>${E(p.name)}</h3><div>${p.demo ? '<small class="demo-price-note">Preço demonstrativo</small>' : ''}<span class="pr ${p.demo ? 'demo-price' : ''}">${M(pr(p))}</span>${sale(p) ? `<span class="old">${M(p.price)}</span>` : ''}</div>
<button class="o1" style="margin-top:8px;width:100%" data-a="open" data-id="${E(p.id)}">Ver detalhes</button></article>`;
}
const gridOf = l => l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<div class="em"><p>Nenhuma peça encontrada com esses filtros.</p></div>';
const sec = (t, l) => l.length ? `<section class="sec"><div><h2>${E(t)}</h2></div></section>${gridOf(l.slice(0, 4))}` : '';
function collectionSection(collection, title, subtitle, listItems) {
  if (!listItems.length) return '';
  const id = collection === 'adulto' ? 'colecao-adulta' : 'colecao-infantil';
  return `<section class="collection-section" id="${id}"><div class="collection-heading"><div><p class="eyebrow">${collection === 'adulto' ? 'Curadoria adulta' : 'Curadoria infantil'}</p><h2>${title}</h2><p>${subtitle}</p></div><span class="demo-flag">${listItems.length} itens · demonstração</span></div>${gridOf(listItems)}</section>`;
}

function trustSections() {
  const s = D.s, cases = D.testimonials.length ? `<div class="case-grid">${D.testimonials.map(t => `<figure class="case"><div class="stars" aria-label="${t.rating} de 5 estrelas">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div><blockquote>“${E(t.text)}”</blockquote><figcaption>${E(t.name)}${t.date ? ` · ${E(t.date)}` : ''}</figcaption></figure>`).join('')}</div>` : `<div class="empty-trust"><p>As primeiras avaliações de clientes aparecerão aqui após autorização delas.</p><a class="text-link" href="${wa('Olá! Gostaria de enviar uma avaliação sobre minha compra.') }" target="_blank" rel="noopener">Enviar uma avaliação</a></div>`;
  const map = s.mapsUrl || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : '');
  return `<section class="trust-band reveal" id="sobre"><div><p class="eyebrow">A experiência Use Modas</p><h2>Escolha com calma. Compre com confiança.</h2><p>${E(s.responseTime || 'Atendimento próximo pelo WhatsApp, com confirmação de disponibilidade antes da compra.')}</p><a class="btn" href="${wa('Olá! Quero conhecer a coleção da ' + s.name + '.') }" target="_blank" rel="noopener">Falar com a Dani</a></div><div class="benefits"><div><strong>01</strong><span>Curadoria feminina e infantil</span></div><div><strong>02</strong><span>Pedido acompanhado</span></div><div><strong>03</strong><span>Confirmação pelo WhatsApp</span></div></div></section><section class="content-section" id="cases"><div class="sec"><div><p class="eyebrow">Cases e avaliações</p><h2>Quem compra, conta</h2></div></div>${cases}</section><section class="content-section faq" id="faq"><div class="sec"><div><p class="eyebrow">Dúvidas rápidas</p><h2>Antes de pedir</h2></div></div><details><summary>Como faço meu pedido?</summary><p>Escolha uma peça, selecione as opções disponíveis e toque em “Finalizar pelo WhatsApp”. A equipe confirma tudo com você.</p></details><details><summary>Como confirmo tamanho e cor?</summary><p>As opções de demonstração aparecem no detalhe do produto. A loja confirma opções reais pelo WhatsApp.</p></details><details><summary>Como funciona a entrega?</summary><p>${E(s.delivery || 'As opções de entrega ou retirada são combinadas diretamente com a loja.')}</p></details><details><summary>Em quanto tempo tenho resposta?</summary><p>${E(s.responseTime || 'O tempo varia conforme o horário. Fale conosco pelo WhatsApp para uma resposta atualizada.')}</p></details><details><summary>Posso trocar uma peça?</summary><p>Consulte as condições de troca diretamente com a loja antes de concluir o pedido.</p></details></section><section class="content-section route-card" id="contato"><div><p class="eyebrow">Visite ou fale com a gente</p><h2>Seu próximo look começa aqui.</h2><p>${E(s.address || s.contact || 'Atendimento online pelo WhatsApp.')}</p></div><div class="utility-actions"><a class="btn" href="${wa('Olá! Vim pelo site e quero atendimento.') }" target="_blank" rel="noopener">Pedir pelo WhatsApp</a>${map ? `<a class="btn o" href="${E(map)}" target="_blank" rel="noopener">Abrir rota</a>` : ''}</div></section>`;
}

function analytics(id) {
  if (!/^G-[A-Z0-9-]+$/i.test(id || '')) return;
  if (window.gtag) return;
  const sc = document.createElement('script'); sc.async = true; sc.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`; document.head.appendChild(sc);
  window.dataLayer = window.dataLayer || []; window.gtag = function(){ dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', id, { anonymize_ip: true });
}

function promoBanners() {
  if (!D.banners.length) return '';
  const b = D.banners;
  return `<section class="hero-c promo-c" aria-roledescription="carousel" aria-label="Destaques da loja">${b.map((x, i) => `<div class="sl ${i ? '' : 'on'} ${x.image ? 'im' : ''}" ${x.image ? `style="background-image:linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.3)),url('${E(x.image)}')"` : ''}><div class="in"><h2>${E(x.title)}</h2>${x.text ? `<p>${E(x.text)}</p>` : ''}<a class="btn" href="#cat">Explorar coleção</a></div></div>`).join('')}${b.length > 1 ? `<div class="dots">${b.map((_, i) => `<button data-a="dot" data-i="${i}" class="${i ? '' : 'on'}" aria-label="Destaque ${i + 1}"></button>`).join('')}</div>` : ''}</section>`;
}
let hi = 0, ht;
function go(i) {
  const sl = document.querySelectorAll('.promo-c .sl'); if (!sl.length) return;
  hi = (i + sl.length) % sl.length;
  sl.forEach((e, k) => e.classList.toggle('on', k === hi));
  document.querySelectorAll('.promo-c .dots button').forEach((e, k) => e.classList.toggle('on', k === hi));
}
function autoplay() { clearInterval(ht); if (!matchMedia('(prefers-reduced-motion:reduce)').matches && D.banners.length > 1) ht = setInterval(() => go(hi + 1), 5500) }

function hero() {
  return `<section class="hero-editorial" aria-labelledby="hero-title"><div class="hero-copy"><p class="eyebrow">Use Modas · feminino & infantil</p><h1 id="hero-title">Estilo de perto.<br><em>Atendimento que acolhe.</em></h1><p>Uma curadoria para acompanhar diferentes momentos, com o cuidado e a conversa próxima da Use Modas.</p><div class="hero-actions"><a class="btn" href="#colecao">Explorar a coleção</a><button class="btn o" data-a="collection" data-v="Infantil">Ver moda infantil</button></div><p class="hero-demo-copy">Catálogo demonstrativo: peças, fotos e valores são ilustrativos. Estoque, preço e condições devem ser confirmados diretamente com a loja.</p></div><div class="hero-stage" data-mode="fallback"><img class="hero-fallback" src="/img/products/demo/adulto-conjunto-alfaiataria.webp" alt="Prévia visual estática e ilustrativa de uma composição de moda" fetchpriority="high" decoding="async"><canvas id="hero3d" aria-hidden="true"></canvas><span class="stage-label">Prévia ilustrativa</span><span class="stage-instruction">Arraste ou toque e deslize para girar</span></div></section>${promoBanners()}<div class="demo-banner"><strong>Somente demonstração.</strong> As imagens e os valores não representam produtos, estoque ou ofertas reais.</div>`;
}

function body() {
  if (!D.p.length) return `<div class="em"><h2>Catálogo em preparação</h2><p>Fale com a loja pelo WhatsApp enquanto isso.</p><a class="btn" href="${wa('Olá! Vim pelo catálogo da ' + D.s.name + '.') }" target="_blank" rel="noopener">Falar no WhatsApp</a></div>` + trustSections();
  const home = S.cat === 'Todos' && !S.q && !S.fo && !S.onlyAv && !S.size && !S.color;
  if (!home) return gridOf(list());
  const actual = D.p.filter(p => !p.demo), adults = D.p.filter(p => p.demo && p.collection === 'adulto'), kids = D.p.filter(p => p.demo && p.collection === 'infantil');
  return `${actual.length ? `<section class="collection-section" id="colecao-loja"><div class="collection-heading"><div><p class="eyebrow">Vitrine da loja</p><h2>Peças cadastradas</h2></div></div>${sec('Mais vendidos', actual.filter(p => p.bestSeller))}${sec('Novidades', actual.filter(p => p.isNew))}${sec('Ofertas especiais', actual.filter(sale))}${sec('Em destaque', actual.filter(p => p.featured))}${gridOf(actual)}</section>` : ''}${`<div class="collection-overview" id="colecao"><div><p class="eyebrow">Explore por coleção</p><h2>Escolhas para cada momento</h2><p>Conheça as duas seleções demonstrativas e confirme opções reais com a loja.</p></div><div class="collection-switch"><button class="btn" data-a="collection" data-v="Adulto">Moda adulta</button><button class="btn o" data-a="collection" data-v="Infantil">Moda infantil</button></div></div>`}${collectionSection('adulto','Moda adulta','Dez ideias de looks ilustrativos. Fotos, peças e valores são demonstrativos; disponibilidade não confirmada.',adults)}${collectionSection('infantil','Moda infantil','Dez ideias de looks ilustrativos. Fotos, peças e valores são demonstrativos; disponibilidade não confirmada.',kids)}${trustSections()}`;
}

function render() {
  const s = D.s, cnt = cart.reduce((a, c) => a + c.qty, 0);
  const sizes = [...new Set(D.p.flatMap(p => p.sizes || []))], colors = [...new Set(D.p.flatMap(p => p.colors || []))];
  document.title = S.m && P(S.m) ? `${P(S.m).name} — ${s.name}` : `${s.name || 'Use Modas'} — Moda feminina e infantil`;
  const canonical = document.querySelector('link[rel=canonical]'); if (canonical) canonical.href = location.origin + location.pathname;
  analytics(s.analyticsId);
  const schema = $('#business-schema'); if (schema) schema.textContent = JSON.stringify({'@context':'https://schema.org','@type':'ClothingStore',name:s.name || 'Use Modas',url:location.origin,logo:location.origin + (s.logo || '/img/logo.jpg'),image:location.origin + (s.logo || '/img/logo.jpg'),telephone:s.whatsapp ? '+' + s.whatsapp : undefined,address:s.address || undefined,sameAs:s.instagram ? [s.instagram] : []});
  const allCats = [...new Set(D.cats.map(c => c.name))];
  $('#app').innerHTML = `<header><div></div><a href="/" data-a="home" aria-label="${E(s.name || 'Use Modas')}"><img class="logo" src="${E(s.logo || '/img/logo.jpg')}" alt="${E(s.name || 'Use Modas')}"></a><div class="r"><button class="ib" data-a="fo" aria-label="Favoritos" aria-pressed="${S.fo}">${S.fo ? '♥' : '♡'}</button><button class="ib" data-a="cart" aria-label="Carrinho com ${cnt} itens">🛍<span class="bd">${cnt}</span></button></div></header>
${s.promoText ? `<div class="store-promo">${E(s.promoText)}</div>` : ''}${hero()}
<div class="breadcrumbs wrap" aria-label="Breadcrumbs"><a href="/">Início</a><span aria-hidden="true">/</span><span>Catálogo demonstrativo</span></div>
<nav class="chips" id="cat" aria-label="Coleções e categorias">${['Todos','Adulto','Infantil','Novidades',...allCats,'Sale'].map(c => `<button class="chip" data-a="cat" data-c="${E(c)}" aria-pressed="${S.cat === c}">${E(c)}</button>`).join('')}</nav>
<main class="wrap" id="conteudo"><div class="bar"><label class="sr-only" for="q">Buscar por nome, cor, tamanho ou categoria</label><input id="q" type="search" placeholder="Buscar nome, cor ou categoria" value="${E(S.q)}" aria-label="Buscar" style="flex:1;padding:11px 12px;border:1px solid var(--ln);border-radius:2px;background:var(--sf)"><select id="so" aria-label="Ordenar"><option value="rel">Ordenar</option><option value="min">Menor preço</option><option value="max">Maior preço</option><option value="new">Novidades</option></select></div>
<div class="fl"><label><input type="checkbox" id="av" ${S.onlyAv ? 'checked' : ''}> Disponibilidade confirmada</label>${sizes.length ? `<label>Tamanho <select id="sz" class="filter-select"><option value="">Todos</option>${sizes.map(z => `<option ${S.size === z ? 'selected' : ''}>${E(z)}</option>`).join('')}</select></label>` : ''}${colors.length ? `<label>Cor <select id="cor" class="filter-select"><option value="">Todas</option>${colors.map(c => `<option value="${E(c)}" ${S.color === c ? 'selected' : ''}>${E(c)}</option>`).join('')}</select></label>` : ''}</div>
<div id="g">${body()}</div></main>
<footer><div class="wrap"><div><img class="logo" style="width:84px;height:84px" src="${E(s.logo || '/img/logo.jpg')}" alt=""><p style="max-width:28em">Catálogo digital demonstrativo de moda feminina e infantil. Confirme peças e valores com a loja.</p>${s.hours ? `<p>Atendimento: ${E(s.hours)}</p>` : ''}${s.contact ? `<p>${E(s.contact)}</p>` : ''}</div><div><h3>Navegar</h3><a href="#cat">Coleções e categorias</a><a href="#sobre">Sobre a loja</a><a href="#cases">Cases</a><a href="#faq">FAQ</a><button data-a="cat" data-c="Novidades">Novidades</button><button data-a="cat" data-c="Sale">Sale</button></div><div><h3>Contato</h3>${s.instagram ? `<a href="${E(s.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''}<a href="${wa('Olá!') }" target="_blank" rel="noopener">WhatsApp</a></div><div><h3>Informações</h3>${s.delivery ? '<button data-a="info" data-i="delivery">Entregas e trocas</button>' : ''}<a href="/privacidade.html">Política de privacidade</a><a href="/obrigado.html">Página de obrigado</a>${s.terms ? '<button data-a="info" data-i="terms">Termos de compra</button>' : ''}</div></div></footer>
<a class="wa" href="${wa('Olá! Vim pelo catálogo da ' + (s.name || 'Use Modas') + '.') }" target="_blank" rel="noopener" aria-label="Falar no WhatsApp"><span aria-hidden="true">✆</span><b>Falar com a Dani</b></a>${S.m ? prod() : ''}${S.cart ? cartV() : ''}${S.info ? `<div class="ov c" data-a="x"><div class="pn"><h2>${S.info === 'delivery' ? 'Entregas e trocas' : S.info === 'terms' ? 'Termos de compra' : 'Política de privacidade'}</h2><p style="white-space:pre-wrap">${E(D.s[S.info])}</p><button class="btn o" data-a="x">Fechar</button></div></div>` : ''}`;
  $('#so').value = S.sort; go(hi); autoplay(); setupMotion();
  if (heroCleanup) { heroCleanup(); heroCleanup = null; }
  if (!S.m && !S.cart && !S.info && window.UseModasHero3D) heroCleanup = window.UseModasHero3D();
}

function prod() {
  const p = P(S.m); if (!p) return '';
  const sz = p.sizes || [], co = p.colors || [], out = p.soldOut || [];
  return `<div class="ov c" data-a="x"><div class="pn" role="dialog" aria-modal="true" aria-labelledby="product-title"><div style="text-align:right"><button class="ib" data-a="x" aria-label="Fechar">✕</button></div><div class="pd ${S.zm ? 'zm' : ''}"><div><button class="ph" data-a="zm" style="width:100%" aria-label="Ampliar imagem">${img(p, S.img)}</button><div class="th">${(p.images || []).map((u, i) => `<img src="${E(u)}" alt="Foto ${i + 1} de ${E(p.name)}" class="${i === S.img ? 'on' : ''}" data-a="im" data-i="${i}">`).join('')}</div></div><div><span class="demo-flag">${p.demo ? 'Item demonstrativo' : E(catName(p.categoryId))}</span><h2 id="product-title" style="font-size:34px">${E(p.name)}</h2>${p.demo ? '<p class="demo-price-note">Preço demonstrativo</p>' : ''}<p><span class="pr" style="font-size:20px">${M(pr(p))}</span>${sale(p) ? `<span class="old">${M(p.price)}</span>` : ''}</p><p style="color:var(--mu);white-space:pre-wrap">${E(p.description)}</p>${p.demo ? '<p class="demo-note"><strong>Somente demonstração.</strong> Foto, peça e preço são ilustrativos. Estoque, opções reais e condições devem ser confirmados com a loja.</p>' : `<p style="color:${p.inStock ? 'var(--ok)' : 'var(--er)'}">${p.inStock ? (p.stock != null ? `${p.stock} em estoque` : 'Disponível') : 'Indisponível'}</p>`}
${sz.length ? `<b>Tamanho</b><div class="opt">${sz.map(z => `<button class="o1" data-a="sz" data-v="${E(z)}" aria-pressed="${S.sel.size === z}" ${out.includes(z) ? 'disabled' : ''}>${E(z)}</button>`).join('')}</div>` : ''}${co.length ? `<b>Cor</b><div class="opt">${co.map(z => `<button class="o1 swatch-opt" data-a="co" data-v="${E(z)}" aria-pressed="${S.sel.color === z}"><i class="swatch" style="--sw:${colorHex(z)}"></i>${E(z)}</button>`).join('')}</div>` : ''}<div class="q"><button data-a="qm" aria-label="Diminuir">−</button><span>${S.qty}</span><button data-a="qp" aria-label="Aumentar">+</button></div><div style="display:grid;gap:10px;margin-top:16px"><button class="btn" data-a="add" ${p.inStock ? '' : 'disabled'}>Adicionar ao carrinho</button><button class="btn o" data-a="shr">Compartilhar</button></div></div></div></div></div>`;
}

function totals() { let sub = 0, tot = 0; cart.forEach(c => { const p = P(c.id); if (p) { sub += p.price * c.qty; tot += pr(p) * c.qty } }); return { sub, tot, dis: sub - tot } }
function cartV() {
  const t = totals(), hasDemo = cart.some(c => P(c.id)?.demo);
  return `<div class="ov" data-a="x"><div class="pn" role="dialog" aria-modal="true" aria-label="Carrinho"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:30px">Seu pedido</h2><button class="ib" data-a="x" aria-label="Fechar">✕</button></div>${hasDemo ? '<p class="demo-note"><strong>Pedido demonstrativo.</strong> Valores, fotos e disponibilidade não estão confirmados; a loja deve confirmar as condições pelo WhatsApp.</p>' : ''}
${cart.length ? cart.map((c, i) => { const p = P(c.id); return p ? `<div class="ci"><div class="ph">${img(p)}</div><div><b>${E(p.name)}</b>${p.demo ? '<small class="demo-flag">Item demonstrativo</small>' : ''}<small>${[c.size && 'Tam. ' + E(c.size), c.color && E(c.color)].filter(Boolean).join(' · ')}</small>${p.demo ? '<small>Preço demonstrativo</small>' : ''}<small>${M(pr(p))} cada</small><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><div class="q"><button data-a="cm" data-i="${i}" aria-label="Diminuir">−</button><span>${c.qty}</span><button data-a="cp" data-i="${i}" aria-label="Aumentar">+</button></div><b>${M(pr(p) * c.qty)}</b></div><button data-a="rm" data-i="${i}" style="color:var(--er);font-size:13px;padding:8px 0">Remover</button></div></div>` : '' }).join('') + `<div class="f"><div><label for="kn">Nome completo (opcional)</label><input id="kn" autocomplete="name"></div><div><label for="kc">Cidade (opcional)</label><input id="kc"></div><div><label for="kb">Bairro (opcional)</label><input id="kb"></div><div><label for="kd">Entrega ou retirada</label><select id="kd"><option value="">Prefiro combinar</option><option>Entrega</option><option>Retirada</option></select></div></div><div class="row"><span>Subtotal ${hasDemo ? 'ilustrativo' : ''}</span><span>${M(t.sub)}</span></div><div class="row"><span>Desconto</span><span>${M(t.dis)}</span></div><div class="row"><span>Frete</span><span>A combinar</span></div><div class="row tot"><span>Total ${hasDemo ? 'demonstrativo' : 'dos produtos'}</span><span>${M(t.tot)}</span></div><button class="btn" style="width:100%;margin-top:14px" data-a="fin">Finalizar pelo WhatsApp</button>` : '<div class="em" style="margin:30px 0"><p>Seu carrinho está vazio.</p><button class="btn" data-a="x">Ver peças</button></div>'}</div></div>`;
}

async function fin() {
  if (!cart.length) return toast('Seu carrinho está vazio.');
  const v = i => ($(i) ? $(i).value : '').trim(), dados = { n: v('#kn'), c: v('#kc'), b: v('#kb'), d: v('#kd') };
  try { await load() } catch (e) { return toast('Sem conexão. Tente novamente.') }
  const before = cart.length; cart = ld('um_cart', []).filter(c => P(c.id) && P(c.id).inStock);
  if (cart.length !== before) { sv('um_cart', cart); render(); return toast('Alguma peça cadastrada pela loja ficou indisponível e foi removida do carrinho. Confira o total.') }
  const L = []; let n = 0;
  for (const c of cart) {
    const p = P(c.id);
    if ((p.sizes || []).length && (!c.size || (p.soldOut || []).includes(c.size))) return toast(`Escolha um tamanho para ${p.name}.`);
    if ((p.colors || []).length && !c.color) return toast(`Escolha a cor de ${p.name}.`);
    if (!p.demo && c.qty > maxq(p)) return toast(`Só há ${p.stock} de ${p.name} em estoque.`);
    n++; L.push(`${n}. Produto: ${p.name}${p.demo ? ' (DEMONSTRATIVO — confirmar produto e preço)' : ''}${c.size ? `\n   Tamanho: ${c.size}` : ''}${c.color ? `\n   Cor: ${c.color}` : ''}\n   Quantidade: ${c.qty}\n   Valor ${p.demo ? 'demonstrativo: ' : ''}${M(pr(p))}${c.qty > 1 ? ' cada' : ''}`);
  }
  const t = totals(), ex = [['Nome', dados.n], ['Cidade', dados.c], ['Bairro', dados.b], ['Preferência', dados.d]].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join('\n');
  const hasDemo = cart.some(c => P(c.id)?.demo);
  const note = hasDemo ? '\n\nOBSERVAÇÃO: este pedido contém item(ns) demonstrativo(s). Fotos, produtos e preços são ilustrativos e não confirmam estoque. Por favor, confirme disponibilidade, preço final, entrega e condições de pagamento com a loja.' : '';
  const msg = `Olá! Fiz um pedido pelo catálogo digital da ${D.s.name || 'Use Modas'} e gostaria de conversar sobre a compra! 🛍️${note}\n\nMEU PEDIDO:\n\n${L.join('\n\n')}\n\n━━━━━━━━━━━━━━━━\n\nRESUMO ${hasDemo ? 'ILUSTRATIVO' : 'DO PEDIDO'}\n\nSubtotal: ${M(t.sub)}\nDesconto: ${M(t.dis)}\nFrete: A combinar\n\nTOTAL ${hasDemo ? 'DEMONSTRATIVO' : 'DOS PRODUTOS'}: ${M(t.tot)}\n${ex ? `\nMEUS DADOS:\n${ex}\n` : ''}\nGostaria de confirmar os detalhes com a loja antes de concluir.\n\nAguardo atendimento!`;
  window.open(wa(msg), '_blank', 'noopener'); location.href = '/obrigado.html';
}

let motionObserver;
function setupMotion() {
  if (motionObserver) motionObserver.disconnect();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = document.querySelectorAll('.card, .sec, .em, .collection-section');
  if (!reduce && 'IntersectionObserver' in window) {
    motionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); motionObserver.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    nodes.forEach(node => { node.classList.add('reveal'); motionObserver.observe(node); });
  } else nodes.forEach(node => node.classList.add('is-visible'));
}
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = e.target.closest('.card'); if (!card) return;
  const r = card.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
  card.style.transform = `perspective(900px) rotateX(${(-y*3).toFixed(2)}deg) rotateY(${(x*4).toFixed(2)}deg) translateY(-2px)`;
});
document.addEventListener('pointerout', e => { const card = e.target.closest('.card'); if (card && !card.contains(e.relatedTarget)) card.style.transform = ''; });

const saveCart = () => sv('um_cart', cart);
const X = {
  home() { S.cat = 'Todos'; S.fo = false; S.q = ''; S.onlyAv = false; S.size = ''; S.color = ''; render(); scrollTo(0, 0) },
  fo() { S.fo = !S.fo; render() }, cart() { S.cart = true; render() },
  x(el, e) { if (el.classList.contains('ov') && e.target !== el) return; S.m = null; S.cart = false; S.info = null; S.zm = false; render() },
  cat(el) { S.cat = el.dataset.c; S.info = null; render(); $('#cat').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}) },
  collection(el) { S.cat = el.dataset.v; S.fo = false; render(); $('#conteudo').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}) },
  info(el) { S.info = el.dataset.i; render() }, dot(el) { go(+el.dataset.i); autoplay() },
  open(el) { S.m = el.dataset.id; S.sel = {}; S.qty = 1; S.img = 0; S.zm = false; render() },
  fav(el) { const i = el.dataset.id; fav = fav.includes(i) ? fav.filter(x => x !== i) : [...fav, i]; sv('um_fav', fav); render() },
  im(el) { S.img = +el.dataset.i; render() }, zm() { S.zm = !S.zm; render() },
  sz(el) { S.sel.size = el.dataset.v; render() }, co(el) { S.sel.color = el.dataset.v; render() },
  qm() { S.qty = Math.max(1, S.qty - 1); render() },
  qp() { const p = P(S.m); if (S.qty < maxq(p)) S.qty++; else toast(p && p.demo ? 'Limite do pedido demonstrativo.' : 'Quantidade máxima em estoque.'); render() },
  add() {
    const p = P(S.m); if (!p) return;
    if ((p.sizes || []).length && !S.sel.size) return toast('Escolha o tamanho.');
    if ((p.colors || []).length && !S.sel.color) return toast('Escolha a cor.');
    const k = cart.find(c => c.id === p.id && c.size === S.sel.size && c.color === S.sel.color);
    if ((k ? k.qty : 0) + S.qty > maxq(p)) return toast(p.demo ? 'Limite do pedido demonstrativo.' : 'Quantidade acima do estoque.');
    k ? k.qty += S.qty : cart.push({ id: p.id, size: S.sel.size || '', color: S.sel.color || '', qty: S.qty });
    saveCart(); S.m = null; S.cart = true; render();
  },
  async shr() { const p = P(S.m), u = `${location.origin}/?p=${encodeURIComponent(p.id)}`; try { navigator.share ? await navigator.share({ title: p.name, url: u }) : (await navigator.clipboard.writeText(u), toast('Link copiado.')) } catch (e) {} },
  cm(el) { const i = +el.dataset.i; cart[i].qty--; if (cart[i].qty < 1) cart.splice(i, 1); saveCart(); render() },
  cp(el) { const c = cart[+el.dataset.i], p = P(c.id); if (c.qty < maxq(p)) c.qty++; else toast(p && p.demo ? 'Limite do pedido demonstrativo.' : 'Quantidade máxima em estoque.'); saveCart(); render() },
  rm(el) { cart.splice(+el.dataset.i, 1); saveCart(); render() }, fin
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) return; if (el.tagName === 'A') e.preventDefault(); X[el.dataset.a] && X[el.dataset.a](el, e) });
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; const g = $('#g'); if (g) { g.innerHTML = body(); setupMotion(); } } });
document.addEventListener('change', e => {
  const i = e.target.id; if (!['so', 'av', 'sz', 'cor'].includes(i)) return;
  if (i === 'so') S.sort = e.target.value; if (i === 'av') S.onlyAv = e.target.checked; if (i === 'sz') S.size = e.target.value; if (i === 'cor') S.color = e.target.value;
  const g = $('#g'); if (g) { g.innerHTML = body(); setupMotion(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (S.m || S.cart || S.info)) { S.m = null; S.cart = false; S.info = null; render() } });

load().then(() => { render(); const p = new URLSearchParams(location.search).get('p'); if (p && P(p)) X.open({ dataset: { id: p } }) })
  .catch(() => { const app = $('#app'); if (app) app.innerHTML = '<div class="em"><h2>Não foi possível carregar</h2><p>Verifique sua conexão e tente de novo.</p><button class="btn" onclick="location.reload()">Recarregar</button></div>'; });
})();
