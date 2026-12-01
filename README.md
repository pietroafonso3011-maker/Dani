# Use Modas — Catálogo digital com pedidos via WhatsApp

## Estrutura
```
server.js            servidor Express (rotas, segurança, arquivos estáticos)
src/db.js            banco em arquivo JSON (data/db.json), gravação atômica
src/auth.js          senha (scrypt), sessão persistente de 1 ano, limite de tentativas
src/routes/public.js API pública: /api/store e /api/products
src/routes/admin.js  API do painel (protegida): produtos, categorias, banners, loja, upload, senha
public/              loja (index.html, css/, js/store.js, img/)
public/admin/        painel (login.html, index.html, admin.js, admin.css)
uploads/             fotos enviadas pela lojista
```

## Rodar
```
npm install
npm start          # http://localhost:3000   |   painel: http://localhost:3000/admin/
```
Primeiro acesso: usuário e senha definidos em `ADMIN_USER` / `ADMIN_PASS` (padrão do `.env.example`).
**Troque a senha no painel (aba Conta) logo no primeiro acesso.**

## Login
Cookie HttpOnly de 1 ano, renovado a cada dia de uso. Ela só sai ao clicar em "Sair".

## Hospedagem
Precisa de Node 18+ e **disco persistente** (para `data/` e `uploads/`). Ex.: Render ou Railway com disco,
ou VPS. Aponte `DATA_DIR` e `UPLOAD_DIR` para o disco. Use HTTPS (o cookie vira `Secure` automaticamente).
Faça backup periódico das duas pastas.


## Experiência visual

A vitrine inclui animações de entrada ao rolar, profundidade visual no banner, microinterações e inclinação 3D sutil nos cartões em computadores. Os efeitos respeitam `prefers-reduced-motion` e não exigem bibliotecas extras.

## Conversão, SEO e segurança

A aplicação inclui `404.html`, `obrigado.html`, `privacidade.html`, `robots.txt`, `sitemap.xml`, breadcrumbs, FAQ, cases, CTAs de WhatsApp, rota configurável, dados estruturados de negócio, metadados sociais e CTA expandido no mobile. Avaliações, endereço, promessa de atendimento e Google Analytics só aparecem quando dados reais são configurados no painel.

O servidor envia headers de segurança, limita tentativas de login, usa cookies HttpOnly seguros em HTTPS, verifica a origem das mutações administrativas, valida entradas e mantém `data/`, `uploads/` e arquivos `.env` fora do Git. Em produção, defina `ADMIN_USER` e `ADMIN_PASS` antes da primeira execução; não existe mais senha administrativa padrão.
