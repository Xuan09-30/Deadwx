# DEADWX

A vinyl record shop & listening room powered by your Spotify history.

## Running Locally

1. Start a local static server from this folder:
   ```bash
   python3 -m http.server 5500 --bind 127.0.0.1
   ```
2. Open `http://127.0.0.1:5500/` in your browser.
3. Paste your Spotify App **Client ID** in the **Connect Spotify** screen (saved privately in your browser's `localStorage`; never committed to Git).
   - Redirect URI in Spotify Developer Dashboard: `http://127.0.0.1:5500/`
   - No Client Secret is needed (uses Authorization Code with PKCE).
