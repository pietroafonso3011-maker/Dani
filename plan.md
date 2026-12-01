# Use Modas — experiência digital 3D e catálogo demonstrativo

## Contexto confirmado
O repositório existente é um site Express com frontend em HTML, CSS e JavaScript sem framework, API pública em `src/routes/public.js`, painel administrativo em `src/routes/admin.js` e integração com Vercel por `vercel.json`. O nome configurado, o logo, o WhatsApp e o Instagram atuais devem ser preservados. O catálogo atualmente está vazio e possui oito categorias femininas. O novo catálogo terá 20 itens demonstrativos (10 adultos e 10 infantis), com comunicação explícita de que preços e produtos são ilustrativos e estoque/disponibilidade precisam ser confirmados pela loja.

## Direção visual
- **Movimento:** editorial boutique contemporâneo, com referências de fotografia de moda e vitrine de ateliê.
- **Princípios:** preservar a identidade Use Modas; usar profundidade 3D real para destacar a curadoria; tornar coleção e compra fáceis de explorar; manter performance, legibilidade e acessibilidade em dispositivos móveis.
- **Filosofia de cor:** conservar os tons quentes/creme e detalhes elegantes existentes, reforçando contraste e hierarquia comercial sem substituir o logo.
- **Paradigma de layout:** home editorial de ritmo assimétrico: hero visual amplo, seletores de coleção adulta/infantil, blocos de curadoria e catálogo com busca/filtros; detalhes de produto e carrinho continuam em modal responsivo.
- **Elementos assinatura:** palavra-marca e logo Use Modas preservados; objeto de moda 3D interativo; selo visível “produto demonstrativo” e aviso de preço ilustrativo.
- **Interação:** cena 3D com órbita limitada no ponteiro/toque, acessível por controles discretos; filtros e seleções com feedback claro; respeitar `prefers-reduced-motion` e permitir navegação sem WebGL.
- **Animação:** entrada editorial suave, câmera e objeto com movimento lento e controlado, animações de rolagem com IntersectionObserver, transições curtas; reduzir ou suspender efeitos em preferência de movimento reduzido e aparelhos móveis menos capazes.
- **Tipografia:** manter/aperfeiçoar o par serifado editorial + sans-serif funcional já empregado, com escala responsiva e foco em legibilidade.
- **Essência da marca:** moda feminina e infantil escolhida com cuidado, com atendimento próximo da Use Modas pelo WhatsApp; personalidade elegante, acolhedora e confiável.
- **Voz:** acolhedora e direta, sem prometer estoque ou preço final. Exemplos: “Descubra a curadoria Use Modas” e “Valores demonstrativos; confirme detalhes com a loja”.
- **Wordmark/logo:** reutilizar o logo existente; não redesenhar nem substituir a marca.
- **Cor de assinatura:** manter o tom escuro de destaque atual combinado ao fundo creme e detalhes quentes, ajustando contraste conforme necessário.

## Abordagem de implementação
1. Inspecionar todos os arquivos, fluxos do catálogo, dados públicos, painel e hospedagem antes de editar; preservar carrinho, favoritos, filtros, modal, compartilhamento e fechamento do pedido por WhatsApp.
2. Atualizar `public/index.html`, `public/css/store.css`, `public/css/seo-conversion.css` e `public/js/store.js` de modo compatível com o frontend atual, sem introduzir migração de framework nem novos serviços obrigatórios.
3. Criar uma cena WebGL/Three.js leve com geometria de moda tridimensional realmente renderizada, interação limitada por mouse/toque, renderização responsiva, carregamento tardio e fallback visual/funcional quando WebGL ou dependência externa não estiver disponível. Nenhuma imagem estática será apresentada como modelo 3D.
4. Preparar visual editorial original e imagens demonstrativas para produtos adultos e infantis. Cada item terá identidade, descrição, categoria, preço ilustrativo, cores, tamanhos e imagem; indicar explicitamente que não representa inventário real.
5. Ampliar categorias para adultos e infantis e apresentar coleções separadas; aprimorar pesquisa, filtros, estados de carregamento/vazio, detalhes do produto, variações e carrinho sem remover os fluxos existentes.
6. Preservar nome, logo, telefone, Instagram e painel administrativo. Não criar integração de pagamento nem afirmar disponibilidade real. Tornar o caráter demonstrativo claro na listagem, detalhes e resumo/contato.
7. Validar sintaxe dos scripts, configuração Vercel, assets, rotas HTTP, API pública, layout móvel e fallback; inspecionar alterações e corrigir falhas comprovadas.
8. Após validação, atualizar `TODO.md`, integrar mudanças remotas sem reescrever histórico, criar um commit normal e enviar para `main`, onde o projeto Vercel está vinculado ao GitHub. Verificar o resultado do deployment e só afirmar publicação depois de sua confirmação.

## Estrutura atual relevante
- `public/index.html`: shell da loja e metadados.
- `public/css/store.css` e `public/css/seo-conversion.css`: estilo da vitrine e seções editoriais.
- `public/js/store.js`: carregamento dos dados públicos, catálogo, filtros, favoritos, modal de produto, carrinho e WhatsApp.
- `public/admin/`: painel de cadastro de produtos, categorias, banners e configurações; preservar.
- `src/routes/public.js`: endpoints públicos para loja, categorias, banners e produtos.
- `src/routes/admin.js`, `src/auth.js` e `src/db.js`: cadastro, autenticação e persistência; preservar e evitar adulterar dados reais.
- `api/index.js`, `server.js` e `vercel.json`: compatibilidade da aplicação Express e deployment atual.
