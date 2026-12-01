# Dani Modas — vitrine de demonstração

Catálogo digital em português brasileiro, com moda feminina e infantil, produtos e imagens ilustrativos, seleção de tamanhos e pedidos pelo fluxo de WhatsApp existente. A faixa da loja identifica valores e peças como demonstração.

## Estrutura

```text
server.js            servidor Express (rotas, segurança, arquivos estáticos)
src/db.js            banco JSON local e catálogo padrão de demonstração
src/auth.js          senha (scrypt), sessão persistente de 1 ano, limite de tentativas
src/routes/public.js API pública: /api/store e /api/products
src/routes/admin.js  API do painel (protegida): produtos, categorias, banners, loja, upload, senha
public/              loja (index.html, css/, js/store.js, img/)
public/admin/        painel (login.html, index.html, admin.js, admin.css)
public/img/          logo e fotos de catálogo geradas para esta demonstração
uploads/             fotos enviadas pela lojista (fora do Git)
```

## Rodar localmente

```sh
npm install
npm start          # http://localhost:3000   |   painel: http://localhost:3000/admin/
```

Primeiro acesso: usuário e senha definidos em `ADMIN_USER` / `ADMIN_PASS` (padrão do `.env.example`). **Troque a senha no painel (aba Conta) logo no primeiro acesso.**

## Login e hospedagem

O cookie de sessão é HttpOnly e renovado a cada dia de uso. Em hospedagens com disco persistente, aponte `DATA_DIR` e `UPLOAD_DIR` para o disco e faça backup periódico dessas pastas. Use HTTPS (o cookie vira `Secure` automaticamente).

No Vercel, o projeto usa `/tmp` para o banco JSON e uploads; esse armazenamento é efêmero. Assim, edições feitas pelo painel e arquivos enviados não têm garantia de persistência após reciclagem das funções. O catálogo ilustrativo versionado como dado padrão reaparece em inicializações limpas, mas não substitui uma configuração de armazenamento durável para operar uma loja real.

## Experiência visual e catálogo

A vitrine reutiliza a paleta creme, carvão e dourado, tipografia Cormorant Garamond/Jost, animações de entrada ao rolar e inclinação 3D sutil nos cartões em computadores. Os efeitos respeitam `prefers-reduced-motion`. A seleção de tamanhos, carrinho e finalização pelo WhatsApp usam a estrutura já existente.

As cinco fotos de catálogo desta versão são imagens geradas por IA para demonstração, sem representar produtos, pessoas ou estoque reais. Os valores e as opções de tamanho também são exemplos; confirme dados comerciais reais antes de operar a loja.

## Conversão, SEO e segurança

A aplicação inclui `404.html`, `obrigado.html`, `privacidade.html`, `robots.txt`, `sitemap.xml`, breadcrumbs, FAQ, cases, CTAs de WhatsApp, rota configurável, dados estruturados de negócio, metadados sociais e CTA expandido no mobile. Avaliações, endereço, promessa de atendimento e Google Analytics só aparecem quando dados reais são configurados no painel.

O servidor envia headers de segurança, limita tentativas de login, usa cookies HttpOnly seguros em HTTPS, verifica a origem das mutações administrativas, valida entradas e mantém `data/`, `uploads/` e arquivos `.env` fora do Git. Em produção, defina `ADMIN_USER` e `ADMIN_PASS` antes da primeira execução; não existe senha administrativa padrão.
