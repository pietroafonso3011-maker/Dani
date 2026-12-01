# Dani Modas — vitrine de demonstração com catálogo adulto e infantil

## Objetivo e implementação

Evoluir o site existente do repositório `pietroafonso3011-maker/Dani` para uma vitrine apresentável a clientes, com vários produtos ilustrativos fotografados por IA, modelos adultos e infantis em roupas apropriadas, tamanhos por produto e funcionamento integrado ao catálogo, aos filtros, aos detalhes e ao carrinho já existentes. Manter a marca e o fluxo atuais de atendimento via WhatsApp; identificar com clareza que imagens, produtos, preços e estoque são de demonstração. As animações 3D criadas pelo usuário serão integradas quando os respectivos arquivos estiverem disponíveis: não há modelos 3D no checkout nem na pasta de arquivos compartilhados.

A aplicação existente usa Node/Express e API serverless no Vercel, com banco JSON e frontend em JavaScript/CSS sem framework. Reutilizar `src/db.js`, `src/routes/public.js`, `src/routes/admin.js`, `public/js/store.js` e o CSS atual; não introduzir banco, loja de pagamentos ou stack substituta. Os produtos de demonstração devem fazer parte dos dados padrão do projeto para continuarem visíveis em inicializações limpas. No Vercel, `data/` e `uploads/` são redirecionados para `/tmp`, logo alterações administrativas e uploads não são persistentes após reciclagem da função; documentar a limitação em vez de prometer persistência.

## Estrutura principal

- `src/db.js`: definições padrão da loja, categorias e produtos de demonstração.
- `src/routes/public.js`: API pública consumida pela vitrine.
- `src/routes/admin.js`: painel de produtos e validação das URLs de imagens locais.
- `public/index.html`: título, metadados e dados estruturados da marca.
- `public/js/store.js`: catálogo, categorias, busca, filtros, modal de produto, carrinho e WhatsApp.
- `public/css/store.css` e `public/css/seo-conversion.css`: sistema visual, responsividade e movimento.
- `public/img/`: logo existente e cinco fotos geradas para os cartões do catálogo.
- `api/index.js`, `server.js`, `vercel.json`: runtime Vercel existente; preservar estrutura.

## Direção visual

- **Estilos considerados:** editorial boutique acolhedor (0,04), minimalismo técnico (0,06), utilitário promocional (0,08).
- **Escolha:** editorial boutique contemporâneo, reutilizando o creme, o carvão, o dourado suave, a marca circular existente e a tipografia já aprovada no site.
- **Design movement:** catálogo editorial de boutique brasileira, com fotografia de moda natural e apresentação limpa de ecommerce.
- **Princípios centrais:** confiança e clareza sobre o conteúdo demonstrativo; roupas e opções de tamanho como foco; leitura confortável em celular; continuidade com a identidade e os fluxos do site existente.
- **Filosofia de cor:** creme e areia deixam as fotografias respirarem, carvão garante contraste e o dourado/caramelo assina a marca sem competir com as roupas.
- **Paradigma de layout:** abertura editorial em largura ampla, faixa demonstrativa discreta, navegação de categorias rolável, catálogo responsivo em duas colunas no celular e quatro no desktop, detalhes e carrinho em painéis sobrepostos.
- **Elementos de assinatura:** marca circular, filetes dourados e profundidade inclinada sutil nos cartões.
- **Interação:** priorizar ações familiares de compra (favoritar, pesquisar, escolher tamanho, ver detalhe e adicionar ao carrinho); nenhuma ação deve sugerir que os dados fictícios são inventário real.
- **Animação:** preservar revelações ao rolar, transições e inclinação 3D suave existentes; respeitar `prefers-reduced-motion`. Não acrescentar um visualizador de modelos 3D antes de receber os arquivos do usuário.
- **Tipografia:** Cormorant Garamond em títulos e Jost em controles e corpo, mantendo a hierarquia atual.
- **Essência da marca:** moda feminina e infantil apresentada com curadoria e atendimento próximo; personalidade acolhedora, elegante e versátil.
- **Voz:** português brasileiro, direta e acolhedora. Exemplos: “Escolha sua próxima peça” e “Veja tamanhos e detalhes”.
- **Marca/logotipo:** preservar o logotipo circular existente; não recriar nem substituir a marca.
- **Cor própria:** caramelo dourado `#b99f78`, já presente na interface e reconhecível nos detalhes.

## Entregas do escopo

1. Criar cinco imagens fotorrealistas originais, sem marcas ou textos: três produtos adultos femininos e dois produtos infantis com vestimenta cotidiana apropriada e pose de catálogo familiar.
2. Preencher o catálogo padrão com vários itens de demonstração, fotos individuais, categorias, descrições, cores e opções de tamanho; identificar na faixa superior que produtos, preços e disponibilidade são ilustrativos.
3. Manter navegação, busca, filtros, seleção de tamanhos, detalhes, carrinho e finalização pelo WhatsApp compatíveis com a estrutura de dados existente.
4. Permitir que o painel mantenha imagens estáticas locais em `/img/` ao editar itens, além de imagens já carregadas em `/uploads/`, sem aceitar URLs arbitrárias.
5. Alinhar metadados e textos centrais com a marca Dani Modas e a ampliação da vitrine para moda feminina e infantil, preservando telefone, links de contato e políticas já configurados.
6. Verificar sintaxe, build/runtime, API e caminhos das imagens. Usar uma prévia Vercel para evitar substituir conteúdo de produção antes de confirmação explícita.
7. Deixar a integração das animações 3D do usuário como dependência externa: o usuário precisa fornecer os arquivos `.glb`/`.gltf` ou uma URL acessível; não substituir esses modelos por conteúdo gerado.

## Dados e limites

- As cinco peças, imagens, valores, tamanhos e disponibilidade serão exemplos, não declarações de estoque ou preços comerciais reais.
- Não inventar depoimentos, endereço, dados de pagamento ou promessas de entrega.
- Manter o WhatsApp e demais canais que já existem no projeto.
- Não fazer deploy de produção nem criar projeto novo no Vercel sem necessidade; usar o projeto associado ao repositório e uma implantação de prévia quando disponível.
