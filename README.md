# Girna Healthcare React storefront

A React and Vite conversion of the existing Girna Healthcare prototype. The app and its bundled media work without a CDN, backend, or internet connection once dependencies are installed. The original standalone HTML remains in the workspace root for direct file opening.

## Local development

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Continue as Guest** to enter the storefront. Use demo details on the sign-in and sign-up screens.

## Production build

```sh
npm run build
npm run preview
```

Serve the resulting `dist/` directory with a static server. It includes the favicon, fonts, and product imagery. This React build is served over HTTP, including for local offline use.

The embedded catalogue contains 108 source records. The storefront displays 107 because the verified photo for Girna Bathroom Cleaner is still missing. The shopping bag and wishlist are kept in memory for the current session. Sign-in, sign-up, orders, and checkout remain prototype experiences.


