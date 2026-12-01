# Entregas desta atualização

- [x] Página 404 com status HTTP 404, navegação de retorno e CTA para WhatsApp.
- [x] CTAs claros, links internos personalizados, página de obrigado e CTA fixo no mobile.
- [x] Breadcrumbs, seção de cases e FAQ com exatamente cinco perguntas.
- [x] Promessa de atendimento honesta e configurável, sem inventar prazo.
- [x] `robots.txt`, `sitemap.xml`, títulos únicos, meta descriptions, canonical e OG/Twitter.
- [x] Dados estruturados de negócio/logo, alt text em imagens, mapa/rotas configuráveis.
- [x] Área preparada para avaliações reais, exibindo somente depoimentos cadastrados.
- [x] Página de privacidade e links de políticas.
- [x] Google Analytics condicional, ativado apenas quando um ID válido for configurado.
- [x] Headers de segurança, limitação de login, checagem de origem nas mutações e respostas sem vazamento de dados.
- [x] Persistência atômica, exclusão de sessões antigas e proteção de arquivos de ambiente.

## Pendências de dados reais

O endereço/rota, o ID do Google Analytics e as avaliações de clientes permanecem vazios até a loja fornecer esses dados ou cadastrá-los pelo painel. Isso é intencional para não publicar informações inventadas.

## Reformulação Use Modas — experiência 3D e catálogo demonstrativo

- [x] **Hero editorial com 3D real:** primeira seção mantém o nome e o logo Use Modas, apresenta uma frase comercial elegante, CTA para explorar a coleção e um elemento de moda tridimensional interativo, com profundidade renderizada, iluminação/sombras, movimento suave de câmera, interação por mouse/toque, resposta à rolagem e animação de entrada. Não apresentar imagem estática como 3D real. Se WebGL não estiver disponível ou falhar, oferecer fallback visual e manter navegação funcional.
- [x] **Catálogo demo adulto e infantil:** cadastrar pelo menos 10 produtos adultos e 10 infantis, distintos entre si (não repetir o mesmo produto apenas alterando cor), cada um com nome, imagem demonstrativa adequada, descrição, preço demonstrativo, categoria, cores e tamanhos disponíveis; avisar claramente que produto e preço são ilustrativos e não afirmar estoque/disponibilidade real. Preservar nome, logo, WhatsApp e Instagram existentes.
- [x] **Apresentação e detalhe dos produtos:** oferecer página ou modal de detalhes com profundidade, transição/zoom suave, feedback de interação e seletores de cor/tamanho; demonstrar variações visualmente quando houver imagem correspondente, sem declarar que uma foto estática é modelo 3D.
- [x] **Navegação e compra:** preservar funcionalidades existentes que já funcionam e melhorar experiência com busca, filtros por categoria/coleção, seleção de tamanho e cor, carrinho, resumo do pedido, navegação entre coleções e detalhes de produto. Não inventar integração de pagamento ou serviços não configurados; manter o fluxo de conclusão pelo WhatsApp e avisar para confirmar preço e disponibilidade com a loja.
- [x] **Identidade, microinterações e acessibilidade:** identidade moderna, elegante e comercial com tipografia profissional, paleta harmoniosa compatível com a marca, espaçamento organizado, ícones modernos, botões personalizados, cards refinados e sombras discretas. Incluir transições suaves, feedback visual, elementos de entrada durante a rolagem, carregamento/estado vazio elegantes; evitar animação genérica/exagerada; respeitar `prefers-reduced-motion` e adaptar controles 3D ao toque.
- [ ] **Responsividade e desempenho:** funcionar em Android, iPhone, tablets e computadores; no mobile, controles confortáveis, elementos sem cortes, carregamento rápido e animações otimizadas. Implementar carregamento progressivo e lazy loading de imagens/3D, otimizar assets e reduzir efeitos em aparelhos menos potentes; fallback quando WebGL não estiver disponível; evitar travamentos ou tela preta.
- [ ] **Qualidade e compatibilidade de produção:** manter estrutura atual em vez de recriar sem necessidade; preservar funcionalidades importantes, manter componentes/código organizados e sem dependências desnecessárias; corrigir erros e links quebrados; garantir compatibilidade com Vercel. Validar sintaxe, conteúdo/API, assets, comportamento responsivo, fallback WebGL e configuração de deployment antes da entrega.
- [ ] **Entrega GitHub/Vercel:** integrar as alterações à branch principal sem reescrever histórico, criar commit e enviar para o repositório existente. Confirmar que o deployment Vercel correspondente concluiu com sucesso antes de declarar o site publicado/concluído.
