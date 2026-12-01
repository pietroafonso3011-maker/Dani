# Dani Modas — catálogo ampliado e passarela 3D

## Objetivo e implementação

Ampliar a vitrine de demonstração existente para ter no mínimo 10 produtos adultos e 10 infantis, com roupas, cores, descrições, tamanhos e fotos ilustrativas. Manter a loja apresentável ao cliente, identificar produtos, imagens, preços e estoque como ilustrativos e preservar os fluxos atuais de catálogo, filtros, detalhes, carrinho e WhatsApp. O destaque visual novo será uma passarela rotativa em CSS 3D usando fotos dos produtos; não depende de arquivo GLB nem troca os modelos originais do usuário. A entrega atual instala cinco novas fotos adultas e reaproveita temporariamente as cinco fotos originais em algumas entradas; dez fotos únicas adicionais (duas adultas e oito infantis) aguardam a renovação da cota diária em 2026-12-01 21:00 UTC-03:00.

A aplicação usa Node/Express, API serverless no Vercel, banco JSON e frontend em JavaScript/CSS sem framework. Reutilizar `src/db.js`, `src/routes/public.js`, `src/routes/admin.js`, `public/js/store.js` e os estilos atuais; não introduzir banco, checkout/pagamento, framework ou dependência 3D externa. Os produtos de demonstração ficam nos dados padrão para continuarem visíveis em inicializações limpas. No Vercel, `data/` e `uploads/` são redirecionados para `/tmp`; documentar que alterações administrativas e uploads não são persistentes após reciclagem da função.

## Estrutura principal

- `src/db.js`: categorias e, ao menos, 20 produtos ilustrativos (10 adultos e 10 infantis) como dados padrão.
- `src/routes/public.js`: API pública consumida pela vitrine, retornando produtos, cores e tamanhos.
- `src/routes/admin.js`: painel de produtos e validação das imagens locais `/img/` e `/uploads/`.
- `public/index.html`: metadados atuais da marca Dani Modas.
- `public/js/store.js`: catálogo, busca, filtros, tamanhos, detalhes, carrinho, WhatsApp e marcação acessível da passarela 3D.
- `public/css/store.css`: visual atual e animação principal da passarela em CSS 3D, responsiva, com pausa/retomada e respeito a `prefers-reduced-motion`.
- `public/img/`: logo, cinco novas fotos adultas WebP e cinco fotos originais; dez fotos únicas adicionais continuam pendentes para que cada produto tenha uma imagem exclusiva.
- `api/index.js`, `server.js`, `vercel.json`: runtime Vercel existente; preservar estrutura.

## Direção visual

- **Estilos considerados:** editorial boutique acolhedor (0,04), minimalismo técnico (0,06), utilitário promocional (0,08).
- **Escolha:** editorial boutique contemporâneo, reutilizando o creme, o carvão, o dourado suave, a marca circular existente e a tipografia já aprovada no site.
- **Design movement:** catálogo editorial de boutique brasileira, com fotografia de moda natural e apresentação limpa de ecommerce.
- **Princípios centrais:** confiança e clareza sobre o conteúdo demonstrativo; roupas e opções de tamanho como foco; leitura confortável em celular; continuidade com a identidade e os fluxos do site existente.
- **Filosofia de cor:** creme e areia deixam as fotografias respirarem, carvão garante contraste e o dourado/caramelo assina a marca sem competir com as roupas.
- **Paradigma de layout:** abertura editorial ampla, faixa demonstrativa discreta, passarela 3D como primeira seção de destaque abaixo do banner, navegação rolável e catálogo responsivo em duas colunas no celular e quatro no desktop.
- **Elementos de assinatura:** marca circular, filetes dourados e cartões de produto com profundidade e rotação.
- **Interação:** manter ações familiares (favoritar, pesquisar, escolher tamanho, ver detalhe e adicionar ao carrinho); cartões da passarela abrem o produto; nenhum texto deve sugerir que dados fictícios sejam estoque real.
- **Animação:** prioridade para a passarela de cartões de moda em perspectiva CSS 3D, rotação suave e contínua, pausa/retomada por botão, pausa por hover/foco e respeito a `prefers-reduced-motion`. A animação usa os produtos existentes sem carregar modelos 3D externos.
- **Tipografia:** Cormorant Garamond em títulos e Jost em controles e corpo, mantendo a hierarquia atual.
- **Essência da marca:** moda feminina e infantil apresentada com curadoria e atendimento próximo; personalidade acolhedora, elegante e versátil.
- **Voz:** português brasileiro, direta e acolhedora. Exemplos: “Escolha sua próxima peça” e “Veja tamanhos e detalhes”.
- **Marca/logotipo:** preservar o logotipo circular existente; não recriar nem substituir a marca.
- **Cor própria:** caramelo dourado `#b99f78`, já presente na interface e reconhecível nos detalhes.

## Entregas do escopo

1. Ampliar o catálogo padrão para pelo menos 10 produtos adultos e 10 infantis, com peças e paletas variadas, descrições, tamanhos adequados e fotos individuais; roupas infantis devem ser cotidianas e apropriadas.
2. Criar uma passarela de produtos em CSS 3D em posição de destaque, usando imagens do catálogo, rotação perceptível, pausa/retomada acessível, comportamento responsivo e respeito a `prefers-reduced-motion`.
3. Manter navegação, busca, filtros, tamanhos, detalhes, carrinho e finalização pelo WhatsApp compatíveis com os produtos novos.
4. Permitir que o painel mantenha imagens estáticas locais em `/img/` ao editar itens, além de imagens em `/uploads/`, sem aceitar URLs arbitrárias.
5. Preservar metadados, marca Dani Modas, telefone, canais de contato e políticas já configurados; identificar produtos, fotos, preços e disponibilidade como demonstração.
6. Verificar sintaxe, build/runtime, API, contagens de produtos e caminhos das imagens; publicar a mudança somente em uma branch de prévia Vercel, sem substituir produção.
7. Se o usuário fornecer posteriormente arquivos de animações 3D próprios (`.glb`/`.gltf` ou equivalentes), integrá-los sem substituir os originais; a passarela CSS 3D atual não depende desses arquivos.

## Dados e limites

- Produtos, imagens, valores, tamanhos e disponibilidade são exemplos, não declarações de estoque ou preços comerciais reais.
- Algumas entradas reutilizam imagens ilustrativas existentes enquanto a cota diária de geração impede criar as dez fotos individuais restantes; as referências não devem ser tratadas como fotos exatas do item até essa substituição.
- Não inventar depoimentos, endereço, dados de pagamento ou promessas de entrega.
- Manter o WhatsApp e demais canais que já existem no projeto.
- Não fazer deploy de produção nem criar projeto novo no Vercel; usar o projeto associado ao repositório e a implantação de prévia.
