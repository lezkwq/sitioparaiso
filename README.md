# Sítio Paraíso

Site estático em português para apresentar o espaço em Marituba e abrir consultas de orçamento e Day Pet no WhatsApp.

## Desenvolvimento

Com Node.js 20.19+ na linha 20 ou Node.js 22.12+, execute os comandos abaixo.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

O Vite monta o HTML completo antes de servir a página. O build gera `dist/`, que pode ser servido pela Vercel com o comando `npm run build` e a saída `dist`. Os dados do formulário ficam em memória durante a visita. O botão final abre a conversa com a mensagem preenchida para revisão.

## Manutenção

- Edite contatos, categorias, fotos, avaliações, regras e horários em `src/conteudo.ts`. Os textos de apresentação ficam em `index.html`.
- Use JPG ou PNG em `public/images/` e atualize as dimensões junto com o caminho. A marca completa usa `public/images/identidade/logo.png`. A imagem social fica em `public/og-sitio-paraiso.png`.
- Aboreto e Lato são servidas localmente. As licenças SIL Open Font License acompanham os arquivos em `public/fonts/`.
- Configure `SITE_URL` com a origem HTTPS do site. Quando estiver ausente, o build usa `VERCEL_URL` se disponível. Builds locais usam caminhos relativos à raiz. A indexação só é habilitada com `SITE_INDEXABLE=true` e origem HTTPS, em produção. Ative essa opção após a aprovação.

## Testes

```sh
npx playwright install chromium
npm test
```

Para usar o Chrome instalado, defina `PLAYWRIGHT_CHANNEL=chrome`. A suíte serve o build por HTTP e intercepta as conversas do WhatsApp durante os testes.
