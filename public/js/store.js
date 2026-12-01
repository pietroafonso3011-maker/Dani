// Vitrine: carrega dados da API, controla carrinho/favoritos (localStorage) e envia o pedido ao WhatsApp.
(() => {
const $ = s => document.querySelector(s);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const M = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };

let D = { s: {}, cats: [], banners: [], testimonials: [], p: [] }, cart = ld('um_cart', []), fav = ld('um_fav', []);
const S = { cat: 'Todos', q: '', sort: 'rel', fo: false, onlyAv: false, size: '', m: null, sel: {}, qty: 1, img: 0, zm: false, cart: false, info: null, motion3d: false };
const P = id => D.p.find(x => x.id === id);
const pr = p => p.promoPrice && p.promoPrice < p.price ? p.promoPrice : p.price;
const sale = p => pr(p) < p.price;
const maxq = p => p.stock == null ? 99 : p.stock;
const catName = id => (D.cats.find(c => c.id === id) || {}).name || '';
const wa = t => `https://wa.me/${String(D.s.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(t)}`;
const img = (p, i = 0) => p.images && p.images[i] ? `<img src="${E(p.images[i])}" alt="${E(p.name)}" loading="lazy" decoding="async">` : '<span>Sem foto</span>';

function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2800) }

async function load() {
  const [s, p] = await Promise.all([fetch('/api/store').then(r => r.json()), fetch('/api/products').then(r => r.json())]);
  D = { s: s.settings, cats: s.categories, banners: s.banners, testimonials: s.testimonials || [], p };
  cart = cart.filter(c => P(c.id)); sv('um_cart', cart);
}

function list() {
  const q = S.q.toLowerCase();
  const l = D.p.filter(p => {
    if (S.fo && !fav.includes(p.id)) return 0;
    if (S.onlyAv && !p.inStock) return 0;
    if (S.size && !(p.sizes || []).includes(S.size)) return 0;
    if (S.cat === 'Novidades' && !p.isNew) return 0;
    if (S.cat === 'Sale' && !sale(p)) return 0;
    if (!['Todos', 'Novidades', 'Sale'].includes(S.cat) && catName(p.categoryId) !== S.cat) return 0;
    return !q || [p.name, catName(p.categoryId), (p.colors || []).join(' '), p.description].join(' ').toLowerCase().includes(q);
  });
  if (S.sort === 'min') l.sort((a, b) => pr(a) - pr(b));
  if (S.sort === 'max') l.sort((a, b) => pr(b) - pr(a));
  if (S.sort === 'new') l.sort((a, b) => !!b.isNew - !!a.isNew);
  return l;
}

function card(p) {
  const tag = !p.inStock ? '<span class="tag">Esgotado</span>' : sale(p) ? '<span class="tag s">Promoção</span>' : p.isNew ? '<span class="tag">Novidade</span>' : '';
  return `<div class="card"><button class="ph" data-a="open" data-id="${p.id}" aria-label="Ver ${E(p.name)}" style="width:100%">${img(p)}</button>${tag}
<button class="hb" data-a="fav" data-id="${p.id}" aria-label="Favoritar ${E(p.name)}" aria-pressed="${fav.includes(p.id)}">${fav.includes(p.id) ? '♥' : '♡'}</button>
<h3>${E(p.name)}</h3><div><span class="pr">${M(pr(p))}</span>${sale(p) ? `<span class="old">${M(p.price)}</span>` : ''}</div>
<button class="o1" style="margin-top:8px;width:100%" data-a="open" data-id="${p.id}">Ver detalhes</button></div>`;
}
const gridOf = l => l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<div class="em"><p>Nenhuma peça encontrada com esses filtros.</p></div>';
const sec = (t, l) => l.length ? `<section class="sec"><div class="sec"><h2>${t}</h2></div><div class="grid">${l.slice(0, 4).map(card).join('')}</div></section>` : '';

function trustSections() {
  const s = D.s, cases = D.testimonials.length ? `<div class="case-grid">${D.testimonials.map(t => `<figure class="case"><div class="stars" aria-label="${t.rating} de 5 estrelas">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div><blockquote>“${E(t.text)}”</blockquote><figcaption>${E(t.name)}${t.date ? ` · ${E(t.date)}` : ''}</figcaption></figure>`).join('')}</div>` : `<div class="empty-trust"><p>As primeiras avaliações de clientes aparecerão aqui após autorização delas.</p><a class="text-link" href="${wa('Olá! Gostaria de enviar uma avaliação sobre minha compra.') }" target="_blank" rel="noopener">Enviar uma avaliação</a></div>`;
  const map = s.mapsUrl || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : '');
  return `<section class="trust-band reveal" id="sobre"><div><p class="eyebrow">A experiência Dani Modas</p><h2>Escolha com calma. Compre com confiança.</h2><p>${E(s.responseTime || 'Atendimento próximo pelo WhatsApp, com confirmação de disponibilidade antes da compra.')}</p><a class="btn" href="${wa('Olá! Quero conhecer a coleção da ' + s.name + '.') }" target="_blank" rel="noopener">Falar com a Dani</a></div><div class="benefits"><div><strong>01</strong><span>Moda feminina e infantil</span></div><div><strong>02</strong><span>Pedido acompanhado</span></div><div><strong>03</strong><span>Compra confirmada no WhatsApp</span></div></div></section><section class="content-section" id="cases"><div class="sec"><div><p class="eyebrow">Cases e avaliações</p><h2>Quem compra, conta</h2></div></div>${cases}</section><section class="content-section faq" id="faq"><div class="sec"><div><p class="eyebrow">Dúvidas rápidas</p><h2>Antes de pedir</h2></div></div><details><summary>Como faço meu pedido?</summary><p>Escolha uma peça, selecione as opções disponíveis e toque em “Finalizar pelo WhatsApp”. A equipe confirma tudo com você.</p></details><details><summary>Como confirmo tamanho e cor?</summary><p>As opções disponíveis aparecem no detalhe do produto. Se precisar de ajuda, envie uma mensagem antes de finalizar.</p></details><details><summary>Como funciona a entrega?</summary><p>${E(s.delivery || 'As opções de entrega ou retirada são combinadas diretamente com a loja.')}</p></details><details><summary>Em quanto tempo tenho resposta?</summary><p>${E(s.responseTime || 'O tempo varia conforme o horário. Fale conosco pelo WhatsApp para uma resposta atualizada.')}</p></details><details><summary>Posso trocar uma peça?</summary><p>Consulte as condições de troca diretamente com a loja antes de concluir o pedido.</p></details></section><section class="content-section route-card" id="contato"><div><p class="eyebrow">Visite ou fale com a gente</p><h2>Seu próximo look começa aqui.</h2><p>${E(s.address || s.contact || 'Atendimento online pelo WhatsApp.')}</p></div><div class="utility-actions"><a class="btn" href="${wa('Olá! Vim pelo site e quero atendimento.') }" target="_blank" rel="noopener">Pedir pelo WhatsApp</a>${map ? `<a class="btn o" href="${E(map)}" target="_blank" rel="noopener">Abrir rota</a>` : ''}</div></section>`;
}

function analytics(id) {
  if (!/^G-[A-Z0-9-]+$/i.test(id || '')) return;
  if (window.gtag) return;
  const sc = document.createElement('script'); sc.async = true; sc.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`; document.head.appendChild(sc);
  window.dataLayer = window.dataLayer || []; window.gtag = function(){ dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', id, { anonymize_ip: true });
}

function body() {
  if (!D.p.length) return `<div class="em"><h2>Catálogo em preparação</h2><p>Em breve as primeiras peças estarão aqui. Fale com a loja pelo WhatsApp enquanto isso.</p><a class="btn" href="${wa('Olá! Vim pelo catálogo da ' + D.s.name + '.')}" target="_blank" rel="noopener">Falar no WhatsApp</a></div>` + trustSections();
  const home = S.cat === 'Todos' && !S.q && !S.fo && !S.onlyAv && !S.size;
  if (!home) return gridOf(list());
  return sec('Mais vendidos', D.p.filter(p => p.bestSeller)) + sec('Novidades', D.p.filter(p => p.isNew)) +
    sec('Ofertas especiais', D.p.filter(sale)) + sec('Em destaque', D.p.filter(p => p.featured)) +
    `<section class="sec" id="colecao"><div class="sec"><div><p class="eyebrow">Peças escolhidas para você</p><h2>Nossa coleção</h2></div></div>${gridOf(list())}</section>` + trustSections();
}

function hero() {
  const b = D.banners.length ? D.banners : [{ title: D.s.name, text: '', image: '' }];
  return `<section class="hero-c" aria-roledescription="carousel" aria-label="Destaques">${b.map((x, i) =>
    `<div class="sl ${i ? '' : 'on'} ${x.image ? 'im' : ''}" ${x.image ? `style="background-image:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.35)),url('${E(x.image)}')"` : ''}><div class="in"><h1>${E(x.title)}</h1>${x.text ? `<p>${E(x.text)}</p>` : ''}<a class="btn" href="#cat">Explorar coleção</a></div></div>`).join('')}
${b.length > 1 ? `<div class="dots">${b.map((_, i) => `<button data-a="dot" data-i="${i}" class="${i ? '' : 'on'}" aria-label="Banner ${i + 1}"></button>`).join('')}</div>` : ''}</section>`;
}

function runway() {
  const adults = D.p.filter(p => p.categoryId !== 'c9');
  const kids = D.p.filter(p => p.categoryId === 'c9');
  const picks = [adults[0], kids[0], adults[3] || adults[1], kids[3] || kids[1], adults[6] || adults[2]].filter(Boolean);
  if (!picks.length) return '';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = picks.map((p, i) => {
    const angle = i * 360 / picks.length;
    return `<button class="runway-card" data-a="open" data-id="${E(p.id)}" aria-label="Abrir ${E(p.name)}" style="--angle:${angle}deg;--reverse:${-angle}deg;--delay:${i * -.65}s"><span class="runway-photo">${img(p)}</span><span class="runway-info"><strong>${E(p.name)}</strong><small>${E((p.colors || []).slice(0, 2).join(' · '))}</small></span></button>`;
  }).join('');
  return `<section class="runway${S.motion3d ? ' is-paused' : ''}" aria-label="Passarela 3D da coleção"><div class="runway-copy"><p class="eyebrow">Vitrine em movimento</p><h2>Uma volta pela coleção</h2><p>Looks adultos e infantis em uma passarela 3D. Toque em uma peça para ver tamanhos e detalhes.</p><button class="btn o runway-toggle" data-a="toggle3d" aria-pressed="${S.motion3d}" ${reduced ? 'disabled' : ''}>${reduced ? 'Movimento reduzido' : S.motion3d ? 'Retomar animação' : 'Pausar animação'}</button></div><div class="runway-stage"><div class="runway-ring" aria-hidden="true"></div><div class="runway-track">${cards}</div><span class="runway-orbit-note">TOQUE NUM LOOK PARA VER DETALHES</span></div></section>`;
}
let hi = 0, ht;
function go(i) {
  const sl = document.querySelectorAll('.sl'); if (!sl.length) return;
  hi = (i + sl.length) % sl.length;
  sl.forEach((e, k) => e.classList.toggle('on', k === hi));
  document.querySelectorAll('.dots button').forEach((e, k) => e.classList.toggle('on', k === hi));
}
function autoplay() { clearInterval(ht); if (!matchMedia('(prefers-reduced-motion:reduce)').matches && D.banners.length > 1) ht = setInterval(() => go(hi + 1), 5500) }

function render() {
  const s = D.s, cnt = cart.reduce((a, c) => a + c.qty, 0);
  const sizes = [...new Set(D.p.flatMap(p => p.sizes || []))];
  document.title = S.m && P(S.m) ? `${P(S.m).name} — ${s.name}` : `${s.name} — Moda feminina e infantil`;
  const canonical = document.querySelector('link[rel=canonical]'); if (canonical) canonical.href = location.origin + location.pathname;
  analytics(s.analyticsId);
  const schema = $('#business-schema'); if (schema) schema.textContent = JSON.stringify({'@context':'https://schema.org','@type':'ClothingStore',name:s.name,url:location.origin,logo:location.origin + (s.logo || '/img/logo.jpg'),image:location.origin + (s.logo || '/img/logo.jpg'),telephone:s.whatsapp ? '+' + s.whatsapp : undefined,address:s.address || undefined,sameAs:s.instagram ? [s.instagram] : []});
  $('#app').innerHTML = `<header><div></div><a href="/" data-a="home" aria-label="${E(s.name)}"><img class="logo" src="${E(s.logo)}" alt="${E(s.name)}"></a>
<div class="r"><button class="ib" data-a="fo" aria-label="Favoritos" aria-pressed="${S.fo}">${S.fo ? '♥' : '♡'}</button><button class="ib" data-a="cart" aria-label="Carrinho com ${cnt} itens">🛍<span class="bd">${cnt}</span></button></div></header>
${s.promoText ? `<div style="background:var(--tx);color:var(--bg);text-align:center;padding:8px;font-size:13px">${E(s.promoText)}</div>` : ''}
${hero()}${runway()}
<div class="breadcrumbs wrap" aria-label="Breadcrumbs"><a href="/">Início</a><span aria-hidden="true">/</span><span>Catálogo</span></div>
<nav class="chips" id="cat" aria-label="Categorias">${['Todos', 'Novidades', ...D.cats.map(c => c.name), 'Sale'].map(c => `<button class="chip" data-a="cat" data-c="${E(c)}" aria-pressed="${S.cat === c}">${E(c)}</button>`).join('')}</nav>
<main class="wrap" id="conteudo"><div class="bar"><input id="q" type="search" placeholder="Buscar por nome, cor ou categoria" value="${E(S.q)}" aria-label="Buscar" style="flex:1;padding:11px 12px;border:1px solid var(--ln);border-radius:2px;background:var(--sf)">
<select id="so" aria-label="Ordenar"><option value="rel">Ordenar</option><option value="min">Menor preço</option><option value="max">Maior preço</option><option value="new">Novidades</option></select></div>
<div class="fl"><label><input type="checkbox" id="av" ${S.onlyAv ? 'checked' : ''}> Só disponíveis</label>${sizes.length ? `<label>Tamanho <select id="sz" style="padding:8px"><option value="">Todos</option>${sizes.map(z => `<option ${S.size === z ? 'selected' : ''}>${E(z)}</option>`).join('')}</select></label>` : ''}</div>
<div id="g">${body()}</div></main>
<footer><div class="wrap"><div><img class="logo" style="width:84px;height:84px" src="${E(s.logo)}" alt=""><p style="max-width:28em">Vitrine de demonstração de moda feminina e infantil. Escolha suas peças e finalize pelo WhatsApp.</p>${s.hours ? `<p>Atendimento: ${E(s.hours)}</p>` : ''}${s.contact ? `<p>${E(s.contact)}</p>` : ''}</div>
<div><h3>Navegar</h3><a href="#cat">Categorias</a><a href="#sobre">Sobre a loja</a><a href="#cases">Cases</a><a href="#faq">FAQ</a><button data-a="cat" data-c="Novidades">Novidades</button><button data-a="cat" data-c="Sale">Sale</button></div>
<div><h3>Contato</h3>${s.instagram ? `<a href="${E(s.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''}<a href="${wa('Olá!')}" target="_blank" rel="noopener">WhatsApp</a></div>
<div><h3>Informações</h3>${s.delivery ? '<button data-a="info" data-i="delivery">Entregas e trocas</button>' : ''}<a href="/privacidade.html">Política de privacidade</a><a href="/obrigado.html">Página de obrigado</a>${s.terms ? '<button data-a="info" data-i="terms">Termos de compra</button>' : ''}</div></div></footer>
<a class="wa" href="${wa('Olá! Vim pelo catálogo da ' + s.name + '.')}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp"><span aria-hidden="true">✆</span><b>Falar com a Dani</b></a>
${S.m ? prod() : ''}${S.cart ? cartV() : ''}${S.info ? `<div class="ov c" data-a="x"><div class="pn"><h2>${S.info === 'delivery' ? 'Entregas e trocas' : S.info === 'terms' ? 'Termos de compra' : 'Política de privacidade'}</h2><p style="white-space:pre-wrap">${E(D.s[S.info])}</p><button class="btn o" data-a="x">Fechar</button></div></div>` : ''}`;
  $('#so').value = S.sort; go(hi); autoplay(); setupMotion();
}

function prod() {
  const p = P(S.m); if (!p) return '';
  const sz = p.sizes || [], co = p.colors || [], out = p.soldOut || [];
  return `<div class="ov c" data-a="x"><div class="pn" role="dialog" aria-label="${E(p.name)}"><div style="text-align:right"><button class="ib" data-a="x" aria-label="Fechar">✕</button></div>
<div class="pd ${S.zm ? 'zm' : ''}"><div><button class="ph" data-a="zm" style="width:100%" aria-label="Ampliar imagem">${img(p, S.img)}</button><div class="th">${(p.images || []).map((u, i) => `<img src="${E(u)}" alt="Foto ${i + 1}" class="${i === S.img ? 'on' : ''}" data-a="im" data-i="${i}">`).join('')}</div></div>
<div><h2 style="font-size:34px">${E(p.name)}</h2><p><span class="pr" style="font-size:20px">${M(pr(p))}</span>${sale(p) ? `<span class="old">${M(p.price)}</span>` : ''}</p>
<p style="color:var(--mu);white-space:pre-wrap">${E(p.description)}</p><p style="color:${p.inStock ? 'var(--ok)' : 'var(--er)'}">${p.inStock ? (p.stock != null ? `${p.stock} em estoque` : 'Disponível') : 'Indisponível'}</p>
${sz.length ? `<b>Tamanho</b><div class="opt">${sz.map(z => `<button class="o1" data-a="sz" data-v="${E(z)}" aria-pressed="${S.sel.size === z}" ${out.includes(z) ? 'disabled' : ''}>${E(z)}</button>`).join('')}</div>` : ''}
${co.length ? `<b>Cor</b><div class="opt">${co.map(z => `<button class="o1" data-a="co" data-v="${E(z)}" aria-pressed="${S.sel.color === z}">${E(z)}</button>`).join('')}</div>` : ''}
<div class="q"><button data-a="qm" aria-label="Diminuir">−</button><span>${S.qty}</span><button data-a="qp" aria-label="Aumentar">+</button></div>
<div style="display:grid;gap:10px;margin-top:16px"><button class="btn" data-a="add" ${p.inStock ? '' : 'disabled'}>Adicionar ao carrinho</button><button class="btn o" data-a="shr">Compartilhar</button></div></div></div></div></div>`;
}

function totals() { let sub = 0, tot = 0; cart.forEach(c => { const p = P(c.id); if (p) { sub += p.price * c.qty; tot += pr(p) * c.qty } }); return { sub, tot, dis: sub - tot } }
function cartV() {
  const t = totals();
  return `<div class="ov" data-a="x"><div class="pn" role="dialog" aria-label="Carrinho"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:30px">Seu pedido</h2><button class="ib" data-a="x" aria-label="Fechar">✕</button></div>
${cart.length ? cart.map((c, i) => { const p = P(c.id); return p ? `<div class="ci"><div class="ph">${img(p)}</div><div><b>${E(p.name)}</b><small>${[c.size && 'Tam. ' + E(c.size), c.color && E(c.color)].filter(Boolean).join(' · ')}</small><small>${M(pr(p))} cada</small>
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><div class="q"><button data-a="cm" data-i="${i}" aria-label="Diminuir">−</button><span>${c.qty}</span><button data-a="cp" data-i="${i}" aria-label="Aumentar">+</button></div><b>${M(pr(p) * c.qty)}</b></div>
<button data-a="rm" data-i="${i}" style="color:var(--er);font-size:13px;padding:8px 0">Remover</button></div></div>` : '' }).join('') + `
<div class="f"><div><label for="kn">Nome completo (opcional)</label><input id="kn" autocomplete="name"></div><div><label for="kc">Cidade (opcional)</label><input id="kc"></div><div><label for="kb">Bairro (opcional)</label><input id="kb"></div><div><label for="kd">Entrega ou retirada</label><select id="kd"><option value="">Prefiro combinar</option><option>Entrega</option><option>Retirada</option></select></div></div>
<div class="row"><span>Subtotal</span><span>${M(t.sub)}</span></div><div class="row"><span>Desconto</span><span>${M(t.dis)}</span></div><div class="row"><span>Frete</span><span>A combinar</span></div><div class="row tot"><span>Total dos produtos</span><span>${M(t.tot)}</span></div>
<button class="btn" style="width:100%;margin-top:14px" data-a="fin">Finalizar pelo WhatsApp</button>` : '<div class="em" style="margin:30px 0"><p>Seu carrinho está vazio.</p><button class="btn" data-a="x">Ver peças</button></div>'}</div></div>`;
}

async function fin() {
  if (!cart.length) return toast('Seu carrinho está vazio.');
  const v = i => ($(i) ? $(i).value : '').trim(), dados = { n: v('#kn'), c: v('#kc'), b: v('#kb'), d: v('#kd') };
  try { await load() } catch (e) { return toast('Sem conexão. Tente novamente.') }   // preços e estoque sempre atualizados
  const before = cart.length; cart = ld('um_cart', []).filter(c => P(c.id) && P(c.id).inStock);
  if (cart.length !== before) { sv('um_cart', cart); render(); return toast('Alguma peça ficou indisponível e foi removida do carrinho. Confira o total.') }
  const L = []; let n = 0;
  for (const c of cart) {
    const p = P(c.id);
    if ((p.sizes || []).length && (!c.size || (p.soldOut || []).includes(c.size))) return toast(`Escolha um tamanho disponível para ${p.name}.`);
    if ((p.colors || []).length && !c.color) return toast(`Escolha a cor de ${p.name}.`);
    if (c.qty > maxq(p)) return toast(`Só há ${p.stock} de ${p.name} em estoque.`);
    n++; L.push(`${n}. Produto: ${p.name}${c.size ? `\n   Tamanho: ${c.size}` : ''}${c.color ? `\n   Cor: ${c.color}` : ''}\n   Quantidade: ${c.qty}\n   Valor: ${M(pr(p))}${c.qty > 1 ? ' cada' : ''}`);
  }
  const t = totals(), ex = [['Nome', dados.n], ['Cidade', dados.c], ['Bairro', dados.b], ['Preferência', dados.d]].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join('\n');
  const msg = `Olá! Fiz um pedido pelo catálogo digital da ${D.s.name} e gostaria de finalizar minha compra! 🛍️\n\nMEU PEDIDO:\n\n${L.join('\n\n')}\n\n━━━━━━━━━━━━━━━━\n\nRESUMO DO PEDIDO\n\nSubtotal: ${M(t.sub)}\nDesconto: ${M(t.dis)}\nFrete: A combinar\n\nTOTAL DOS PRODUTOS: ${M(t.tot)}\n${ex ? `\nMEUS DADOS:\n${ex}\n` : ''}\nGostaria de confirmar a disponibilidade dos produtos e combinar a entrega e a forma de pagamento.\n\nAguardo atendimento! ❤️`;
  window.open(wa(msg), '_blank', 'noopener'); location.href = '/obrigado.html';
}


// Animações progressivas e inclinação 3D discreta nos cartões (sem bibliotecas externas).
let motionObserver;
function setupMotion() {
  if (motionObserver) motionObserver.disconnect();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = document.querySelectorAll('.card, .sec, .em');
  if (!reduce && 'IntersectionObserver' in window) {
    motionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); motionObserver.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    nodes.forEach(node => { node.classList.add('reveal'); motionObserver.observe(node); });
  } else nodes.forEach(node => node.classList.add('is-visible'));
}
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = e.target.closest('.card');
  if (!card) return;
  const r = card.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
  card.style.transform = `perspective(900px) rotateX(${(-y*4).toFixed(2)}deg) rotateY(${(x*5).toFixed(2)}deg) translateY(-3px)`;
});
document.addEventListener('pointerout', e => {
  const card = e.target.closest('.card');
  if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
});

const saveCart = () => sv('um_cart', cart);
const X = {
  home() { S.cat = 'Todos'; S.fo = false; S.q = ''; S.onlyAv = false; S.size = ''; render(); scrollTo(0, 0) },
  fo() { S.fo = !S.fo; render() }, cart() { S.cart = true; render() },
  x(el, e) { if (el.classList.contains('ov') && e.target !== el) return; S.m = null; S.cart = false; S.info = null; S.zm = false; render() },
  cat(el) { S.cat = el.dataset.c; S.info = null; render(); $('#cat').scrollIntoView() }, info(el) { S.info = el.dataset.i; render() },
  dot(el) { go(+el.dataset.i); autoplay() }, toggle3d() { S.motion3d = !S.motion3d; render() },
  open(el) { S.m = el.dataset.id; S.sel = {}; S.qty = 1; S.img = 0; S.zm = false; render() },
  fav(el) { const i = el.dataset.id; fav = fav.includes(i) ? fav.filter(x => x !== i) : [...fav, i]; sv('um_fav', fav); render() },
  im(el) { S.img = +el.dataset.i; render() }, zm() { S.zm = !S.zm; render() },
  sz(el) { S.sel.size = el.dataset.v; render() }, co(el) { S.sel.color = el.dataset.v; render() },
  qm() { S.qty = Math.max(1, S.qty - 1); render() },
  qp() { const p = P(S.m); if (S.qty < maxq(p)) S.qty++; else toast('Quantidade máxima em estoque.'); render() },
  add() {
    const p = P(S.m);
    if ((p.sizes || []).length && !S.sel.size) return toast('Escolha o tamanho.');
    if ((p.colors || []).length && !S.sel.color) return toast('Escolha a cor.');
    const k = cart.find(c => c.id === p.id && c.size === S.sel.size && c.color === S.sel.color);
    if ((k ? k.qty : 0) + S.qty > maxq(p)) return toast('Quantidade acima do estoque.');
    k ? k.qty += S.qty : cart.push({ id: p.id, size: S.sel.size || '', color: S.sel.color || '', qty: S.qty });
    saveCart(); S.m = null; S.cart = true; render();
  },
  async shr() { const p = P(S.m), u = `${location.origin}/?p=${p.id}`; try { navigator.share ? await navigator.share({ title: p.name, url: u }) : (await navigator.clipboard.writeText(u), toast('Link copiado.')) } catch (e) {} },
  cm(el) { const i = +el.dataset.i; cart[i].qty--; if (cart[i].qty < 1) cart.splice(i, 1); saveCart(); render() },
  cp(el) { const c = cart[+el.dataset.i]; if (c.qty < maxq(P(c.id))) c.qty++; else toast('Quantidade máxima em estoque.'); saveCart(); render() },
  rm(el) { cart.splice(+el.dataset.i, 1); saveCart(); render() }, fin
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) return; if (el.tagName === 'A') e.preventDefault(); X[el.dataset.a] && X[el.dataset.a](el, e) });
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; $('#g').innerHTML = body() } });
document.addEventListener('change', e => {
  const i = e.target.id; if (!['so', 'av', 'sz'].includes(i)) return;
  if (i === 'so') S.sort = e.target.value; if (i === 'av') S.onlyAv = e.target.checked; if (i === 'sz') S.size = e.target.value;
  $('#g').innerHTML = body();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (S.m || S.cart || S.info)) { S.m = null; S.cart = false; S.info = null; render() } });

load().then(() => { render(); const p = new URLSearchParams(location.search).get('p'); if (p && P(p)) X.open({ dataset: { id: p } }) })
  .catch(() => { $('#app').innerHTML = '<div class="em"><h2>Não foi possível carregar</h2><p>Verifique sua conexão e tente de novo.</p><button class="btn" onclick="location.reload()">Recarregar</button></div>' });
})();
