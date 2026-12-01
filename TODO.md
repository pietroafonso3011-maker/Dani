# Entregas — vitrine de demonstração Dani Modas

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

## Critérios desta solicitação

- [x] Usar o repositório GitHub Dani existente e preservar a arquitetura atual da loja.
- [x] “Criar no site vários produtos usando fotos de IA, não IAs, mas pessoas adultas, fotos de crianças usando roupas, criar tamanhos, como se fossem produtos normais.” Foram cadastradas cinco peças ilustrativas na estrutura existente.
- [x] Usar a vitrine como exemplo para apresentar ao cliente como ficaria o site. A marca Dani Modas foi alinhada ao logotipo já existente.
- [x] Gerar fotos de catálogo distintas: três looks adultos e dois infantis, com roupa cotidiana apropriada, sem marcas ou textos inventados.
- [x] Incluir tamanhos por produto e fazê-los funcionar na estrutura atual de filtros, detalhe e carrinho.
- [x] Identificar claramente produtos, imagens, valores e disponibilidade fictícios como material de demonstração.
- [x] Salvar em branch de demonstração `demo/dani-vitrine-20261201` e obter uma prévia Vercel `READY`, sem alterar `main`/produção. A proteção SSO permanente do projeto não foi alterada; foi criado um link temporário de compartilhamento para apresentação (válido por até 23 horas).
- [ ] Integrar as animações 3D criadas pelo usuário sem substituir os arquivos originais. Não foram encontrados modelos `.glb`/`.gltf` ou similares no repositório nem nas pastas compartilhadas; aguarda-se o envio dos arquivos ou de uma URL acessível.

## Validação realizada

- [x] `node --check` para servidor, API, painel e JavaScript da vitrine.
- [x] `git diff --check` sem erros.
- [x] Teste HTTP local: página inicial 200, API da loja com a faixa de demonstração e categoria Infantil, cinco produtos com tamanhos adultos e infantis e cinco imagens WebP acessíveis.

## Dados reais pendentes

O endereço/rota, o ID do Google Analytics e as avaliações de clientes permanecem vazios até a loja fornecer esses dados ou cadastrá-los pelo painel. Isso é intencional para não publicar informações inventadas.

## Limitações de hospedagem existentes

O Vercel usa `/tmp` para o banco JSON e para uploads; portanto, alterações feitas no painel e arquivos enviados não têm garantia de persistência após reciclagem da função. Os produtos ilustrativos versionados como dados padrão devem continuar visíveis em inicializações limpas. Uma solução de persistência durável exigirá provisionamento/configuração adicional.
