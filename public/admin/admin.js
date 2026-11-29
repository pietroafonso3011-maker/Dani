(() => {
const $ = s => document.querySelector(s);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const M = n => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
let D = null; const S = { tab: 'r', ed: null, bn: null };

function toast(m, err) { const t = document.createElement('div'); t.className = 'toast' + (err ? ' e' : ''); t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3000) }
async function api(path, method = 'GET', body) {
  const isF = body instanceof FormData;
  const r = await fetch('/api/admin' + path, { method, credentials: 'same-origin', headers: body && !isF ? { 'Content-Type': 'application/json' } : {}, body: body ? (isF ? body : JSON.stringify(body)) : undefined });
  if (r.status === 401) { location.replace('/admin/login.html'); throw new Error('Sessão encerrada.') }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Erro inesperado.'); return j;
}
const run = async fn => { try { await fn() } catch (e) { toast(e.message, true) } };
async function refresh() { D = await api('/data'); render() }
async function up(files) { const f = new FormData(); [...files].forEach(x => f.append('files', x)); return (await api('/upload', 'POST', f)).urls }
const cat = id => (D.categories.find(c => c.id === id) || {}).name || '—';
const pr = p => p.promoPrice && p.promoPrice < p.price ? p.promoPrice : p.price;
const inStock = p => p.available !== false && (p.stock == null || p.stock > 0);

function render() {
  const tabs = [['r', 'Resumo'], ['p', 'Produtos'], ['c', 'Categorias'], ['b', 'Banners'], ['l', 'Loja'], ['a', 'Conta']];
  $('#app').innerHTML = `<div class="top"><div style="display:flex;gap:10px;align-items:center"><img src="${E(D.settings.logo)}" alt=""><b>Loja · Painel</b></div><div class="acts"><a class="btn o s" href="/" target="_blank" style="text-decoration:none;display:grid;place-items:center">Ver loja</a><button class="btn o s" data-a="out">Sair</button></div></div>
<div class="tabs">${tabs.map(t => `<button data-a="tab" data-t="${t[0]}" aria-pressed="${S.tab === t[0]}">${t[1]}</button>`).join('')}</div><main>${S.tab === 'r' ? resumo() : S.tab === 'p' ? (S.ed ? pform() : plist()) : S.tab === 'c' ? cats() : S.tab === 'b' ? banners() : S.tab === 'l' ? loja() : conta()}</main>`;
}
function resumo() {
  const p = D.products;
  return `<h2 style="font-size:30px;margin:8px 0">Resumo</h2><div class="stats">${[['Produtos', p.length], ['Categorias', D.categories.length], ['Em promoção', p.filter(x => x.promoPrice && x.promoPrice < x.price).length], ['Indisponíveis', p.filter(x => !inStock(x)).length], ['Em destaque', p.filter(x => x.featured).length], ['Banners', D.banners.length]].map(s => `<div class="stat"><b>${s[1]}</b><span>${s[0]}</span></div>`).join('')}</div>
${p.length ? '' : '<p>Nenhum produto ainda. Vá em <b>Produtos</b> e clique em “Novo produto”.</p>'}`;
}
function plist() {
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><h2 style="font-size:30px">Produtos</h2><button class="btn" data-a="np">Novo produto</button></div>
${D.products.map(p => `<div class="row"><div class="i">${p.images[0] ? `<img src="${E(p.images[0])}" alt="">` : '<img alt="">'}<span><b>${E(p.name)}</b><small>${cat(p.categoryId)} · ${M(pr(p))} · ${inStock(p) ? (p.stock == null ? 'Disponível' : p.stock + ' em estoque') : 'Indisponível'}</small></span></div><div class="acts"><button class="btn o s" data-a="ep" data-id="${p.id}">Editar</button><button class="btn d s" data-a="dp" data-id="${p.id}">Excluir</button></div></div>`).join('') || '<p>Nenhum produto cadastrado.</p>'}`;
}
function pform() {
  const p = S.ed, ck = (id, l, v) => `<label class="chk"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}> ${l}</label>`;
  const categoryName = D.categories.find(c => c.id === p.categoryId)?.name || '';
  return `<h2 style="font-size:30px;margin:8px 0">${p.id ? 'Editar produto' : 'Novo produto'}</h2><div class="f">
<div><label for="pn">Nome</label><input id="pn" value="${E(p.name)}"></div><div><label for="pd">Descrição</label><textarea id="pd" rows="4">${E(p.description)}</textarea></div>
<div><label for="pc">Categoria</label><input id="pc" list="category-options" value="${E(categoryName)}" placeholder="Digite a categoria que quiser" maxlength="40"><datalist id="category-options">${D.categories.map(c => `<option value="${E(c.name)}">`).join('')}</datalist><small>Digite um nome próprio ou escolha uma sugestão. Uma categoria nova será criada ao salvar.</small></div>
<div class="g2"><div><label for="pp">Preço (R$)</label><input id="pp" inputmode="decimal" value="${p.price || ''}"></div><div><label for="po">Preço promocional</label><input id="po" inputmode="decimal" value="${p.promoPrice || ''}"></div></div>
<div><label for="ps">Tamanhos (separe por vírgula: P, M, G ou Tamanho único)</label><input id="ps" value="${E((p.sizes || []).join(', '))}"></div>
<div><label for="px">Tamanhos indisponíveis</label><input id="px" value="${E((p.soldOut || []).join(', '))}"></div>
<div><label for="pk">Cores (separe por vírgula)</label><input id="pk" value="${E((p.colors || []).join(', '))}"></div>
<div><label for="pt">Estoque (deixe vazio para não controlar)</label><input id="pt" inputmode="numeric" value="${p.stock ?? ''}"></div>
${ck('pa', 'Disponível para venda', p.available !== false)}${ck('pw', 'Novidade', p.isNew)}${ck('pb', 'Mais vendido', p.bestSeller)}${ck('pf', 'Destaque na página inicial', p.featured)}
<div><label for="pi">Fotos (pode escolher várias)</label><input id="pi" type="file" accept="image/*" multiple data-up="prod"></div>
<div class="th">${p.images.map((u, i) => `<div><img src="${E(u)}" alt="Foto ${i + 1}"><button data-a="ri" data-i="${i}" aria-label="Remover foto">✕</button></div>`).join('')}</div>
<button class="btn" data-a="sp">Salvar produto</button><button class="btn o" data-a="cp">Cancelar</button></div>`;
}
function cats() {
  return `<h2 style="font-size:30px;margin:8px 0">Categorias</h2><div class="g2" style="grid-template-columns:1fr auto"><input id="nc" placeholder="Ex.: Blusas masculinas"><button class="btn" data-a="ac">Adicionar</button></div>
${D.categories.map((c, i) => `<div class="row"><span>${E(c.name)}</span><div class="acts"><button class="btn o s" data-a="cu" data-i="${i}" aria-label="Subir">↑</button><button class="btn o s" data-a="cd" data-i="${i}" aria-label="Descer">↓</button><button class="btn o s" data-a="cr" data-id="${c.id}">Renomear</button><button class="btn d s" data-a="cx" data-id="${c.id}">Excluir</button></div></div>`).join('')}`;
}
function banners() {
  const b = S.bn || (S.bn = JSON.parse(JSON.stringify(D.banners)));
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0"><h2 style="font-size:30px">Banners</h2><button class="btn o" data-a="nb">Adicionar</button></div>
${b.map((x, i) => `<div class="row" style="display:block"><div class="f" style="margin:0"><div><label for="bt${i}">Título</label><input id="bt${i}" data-b="${i}" data-k="title" value="${E(x.title)}"></div><div><label for="bx${i}">Texto</label><input id="bx${i}" data-b="${i}" data-k="text" value="${E(x.text)}"></div>
${x.image ? `<div class="th"><div><img src="${E(x.image)}" alt="" style="width:120px;height:70px"></div></div>` : ''}<div><label for="bi${i}">Imagem</label><input id="bi${i}" type="file" accept="image/*" data-up="banner" data-i="${i}"></div><button class="btn d s" data-a="xb" data-i="${i}">Remover banner</button></div></div>`).join('') || '<p>Nenhum banner. A loja mostra o nome da marca no topo.</p>'}
<button class="btn" data-a="sb" style="margin-top:12px">Salvar banners</button>`;
}
function loja() {
  const s = D.settings, f = (k, l, t) => `<div><label for="s_${k}">${l}</label>${t ? `<textarea id="s_${k}" rows="3" data-s="${k}">${E(s[k])}</textarea>` : `<input id="s_${k}" data-s="${k}" value="${E(s[k])}">`}</div>`;
  return `<h2 style="font-size:30px;margin:8px 0">Loja</h2><div class="f">${f('name', 'Nome da loja')}${f('whatsapp', 'WhatsApp (DDD + número; código 55 automático)')}${f('instagram', 'Link do Instagram')}${f('promoText', 'Faixa promocional (topo do site)')}${f('hours', 'Horário de atendimento')}${f('contact', 'Informações de contato')}${f('delivery', 'Entregas e trocas', 1)}${f('privacy', 'Política de privacidade', 1)}
<div><label for="lg">Trocar logo</label><input id="lg" type="file" accept="image/*" data-up="logo"></div><button class="btn" data-a="ss">Salvar loja</button></div>`;
}
function conta() {
  return `<h2 style="font-size:30px;margin:8px 0">Conta</h2><div class="f"><div><label for="pw0">Senha atual</label><input id="pw0" type="password" autocomplete="current-password"></div><div><label for="pw1">Nova senha (mínimo 8 caracteres)</label><input id="pw1" type="password" autocomplete="new-password"></div><button class="btn" data-a="pw">Trocar senha</button></div>`;
}

const val = id => $(id).value.trim();
function readP() {
  const p = S.ed; Object.assign(p, { name: val('#pn'), description: val('#pd'), categoryName: val('#pc'), price: val('#pp'), promoPrice: val('#po'), sizes: val('#ps'), soldOut: val('#px'), colors: val('#pk'), stock: val('#pt'), available: $('#pa').checked, isNew: $('#pw').checked, bestSeller: $('#pb').checked, featured: $('#pf').checked }); return p;
}
const A = {
  tab(el) { S.tab = el.dataset.t; S.ed = null; S.bn = null; render() },
  out: () => run(async () => { await api('/logout', 'POST'); location.replace('/admin/login.html') }),
  np() { S.ed = { name: '', description: '', categoryId: '', categoryName: '', price: '', promoPrice: '', sizes: [], soldOut: [], colors: [], stock: '', available: true, images: [] }; render() },
  ep(el) { S.ed = JSON.parse(JSON.stringify(D.products.find(p => p.id === el.dataset.id))); render() },
  cp() { S.ed = null; render() }, ri(el) { readP(); S.ed.images.splice(+el.dataset.i, 1); render() },
  sp: () => run(async () => { const p = readP(); await api(p.id ? '/products/' + p.id : '/products', p.id ? 'PUT' : 'POST', p); S.ed = null; await refresh(); toast('Produto salvo. Já está na loja.') }),
  dp: el => run(async () => { if (!confirm('Excluir este produto?')) return; await api('/products/' + el.dataset.id, 'DELETE'); await refresh(); toast('Produto excluído.') }),
  ac: () => run(async () => { await api('/categories', 'POST', { name: val('#nc') }); await refresh(); toast('Categoria criada.') }),
  cr: el => run(async () => { const n = prompt('Novo nome da categoria:'); if (!n) return; await api('/categories/' + el.dataset.id, 'PUT', { name: n }); await refresh() }),
  cx: el => run(async () => { if (!confirm('Excluir esta categoria?')) return; await api('/categories/' + el.dataset.id, 'DELETE'); await refresh() }),
  cu: el => mv(+el.dataset.i, -1), cd: el => mv(+el.dataset.i, 1),
  nb() { S.bn.push({ title: '', text: '', image: '' }); render() }, xb(el) { S.bn.splice(+el.dataset.i, 1); render() },
  sb: () => run(async () => { await api('/banners', 'PUT', { banners: S.bn }); S.bn = null; await refresh(); toast('Banners salvos.') }),
  ss: () => run(async () => { const b = {}; document.querySelectorAll('[data-s]').forEach(i => b[i.dataset.s] = i.value.trim()); await api('/settings', 'PUT', b); await refresh(); toast('Loja atualizada.') }),
  pw: () => run(async () => { await api('/password', 'PUT', { current: $('#pw0').value, next: $('#pw1').value }); $('#pw0').value = $('#pw1').value = ''; toast('Senha alterada.') })
};
function mv(i, d) { run(async () => { const ids = D.categories.map(c => c.id), j = i + d; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; await api('/categories-order', 'PUT', { ids }); await refresh() }) }

document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && A[el.dataset.a]) A[el.dataset.a](el) });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.b != null && S.bn) S.bn[+t.dataset.b][t.dataset.k] = t.value });
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset.up; if (!k || !t.files.length) return;
  run(async () => {
    const urls = await up(t.files);
    if (k === 'prod') { readP(); S.ed.images.push(...urls); render() }
    else if (k === 'banner') { S.bn[+t.dataset.i].image = urls[0]; render() }
    else if (k === 'logo') { const b = { ...D.settings, logo: urls[0] }; await api('/settings', 'PUT', b); await refresh(); toast('Logo atualizada.') }
  });
});
run(async () => { await api('/me'); await refresh() });
})();
