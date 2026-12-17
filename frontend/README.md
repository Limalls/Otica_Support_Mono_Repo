# Loja (frontend)

Site que o cliente usa: catálogo, produto, carrinho, checkout e agendamento de exame. Veja o README da raiz para rodar o projeto inteiro.

```bash
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
npm run lint
npm run build
```

Páginas em `src/pages`, chamadas à API em `src/services/api.js` (e hooks em `src/hooks/useApi.js`), carrinho em `src/store/useCartStore.js`. As cores e fontes estão em `src/index.css`.
