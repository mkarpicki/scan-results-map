# HERE + Next.js Starter

## Setup
1. `npm install`
2. Put your HERE API key into `public/config.json`:
   `{ "here_apikey": "YOUR_KEY" }`
3. Recommended: generate locally-trusted certs with mkcert:
   - `mkcert -install`
   - `mkcert -key-file ./certs/localhost-key.pem -cert-file ./certs/localhost.pem localhost 127.0.0.1 ::1`
4. Dev (mkcert): `npm run dev:https:mkcert` OR quick dev: `npm run dev`
5. Open `https://localhost:3000` in your browser.

## Notes
- The key in `public/config.json` is client-visible. For production, store secret keys server-side and/or restrict the key in HERE Developer Portal to allowed origins.
- HERE JS scripts are loaded dynamically by the client component. See HERE docs for advanced modules and latest version. :contentReference[oaicite:8]{index=8}