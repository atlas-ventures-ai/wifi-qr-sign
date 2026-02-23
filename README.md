# WiFi QR Sign Generator (Static Site)

A free, privacy-first WiFi QR code generator that creates a print-ready sign (US Letter or A4).

- 100% client-side (no server calls)
- Pure HTML/CSS/JS (no framework, no build step)
- QR generation via vendored `qrcodejs` (MIT)

## Local development

Open `index.html` directly, or run a tiny static server (recommended):

```bash
cd biz-shared/businesses/wifi-qr-sign/site
python3 -m http.server 8080
# then open http://localhost:8080
```

## Deploy (Cloudflare Pages)

1. Create a new Cloudflare Pages project.
2. Connect your repo (or upload files).
3. Set **Build command**: *(none)*
4. Set **Build output directory** to this folder:

```
biz-shared/businesses/wifi-qr-sign/site
```

Cloudflare Pages will serve `index.html` as the homepage.

## Notes

- WiFi QR payload uses the common `WIFI:` URI format (e.g. `WIFI:T:WPA;S:MyNetwork;P:MyPassword;;`).
- Special characters are escaped in SSID/password for better compatibility.
- The Gumroad link in the UI is currently a placeholder.

## Licenses

See `THIRD_PARTY_NOTICES.md`.
