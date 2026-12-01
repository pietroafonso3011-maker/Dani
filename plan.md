# Dani Modas — conversão, SEO local e segurança

## Direção visual

- **Estilos considerados:** editorial boutique (0,04), minimalismo técnico (0,06), utilitário promocional (0,08).
- **Escolha:** editorial boutique, preservando a base creme, tipografia serifada e profundidade 3D já existentes.
- **Princípios:** orientar a compra com CTAs explícitos; reduzir dúvidas com FAQ, cases e políticas; tornar cada página rastreável; proteger dados e ações administrativas.
- **Layout:** home longa com hero, benefícios, catálogo, cases, FAQ e contato; páginas utilitárias independentes para 404, obrigado, privacidade e termos.
- **Assinaturas:** CTA de WhatsApp em destaque, breadcrumbs discretos e blocos com borda dourada.
- **Interação:** microinterações mantidas, com respeito a `prefers-reduced-motion`; CTA fixo no mobile sem esconder conteúdo.
- **Voz:** acolhedora, direta e honesta. Exemplos: “Escolha sua próxima peça” e “Fale com a Dani pelo WhatsApp”.

## Implementação

1. Criar documentos públicos `robots.txt`, `sitemap.xml`, `404.html`, `obrigado.html` e `privacidade.html`.
2. Melhorar o HTML inicial com metadados, dados estruturados, OG/Twitter, navegação e acessibilidade.
3. Expandir a vitrine em JavaScript com benefícios, cases somente quando existirem dados, FAQ com cinco perguntas, breadcrumbs, CTAs e links de mapa configuráveis.
4. Adicionar configurações públicas não sensíveis para tempo de resposta, endereço, mapa, analytics e avaliações; nunca expor usuários, sessões ou credenciais.
5. Fortalecer servidor: headers, CSP compatível, 404 real, cookie seguro em HTTPS, validações e respostas de erro sem detalhes internos.
6. Validar sintaxe, rotas HTTP, status 404, documentos SEO e ausência de segredos antes de publicar.

## Dados que não serão inventados

Avaliações de clientes, endereço/rota, ID do Google Analytics e promessa numérica de prazo precisam vir de dados reais da loja. A interface aceita esses dados e mantém uma mensagem honesta quando não foram configurados.
