/* WiFi QR Sign Generator — client-side only */
(() => {
  const $ = (sel) => document.querySelector(sel);

  const form = $('#wifiForm');
  const ssidEl = $('#ssid');
  const securityEl = $('#security');
  const passwordField = $('#passwordField');
  const passwordEl = $('#password');
  const togglePwBtn = $('#togglePw');
  const showPasswordOnSignEl = $('#showPasswordOnSign');
  const hiddenEl = $('#hidden');
  const eccEl = $('#ecc');
  const headlineEl = $('#headline');
  const paperEl = $('#paper');

  const printBtn = $('#printBtn');
  const copyBtn = $('#copyBtn');
  const resetBtn = $('#resetBtn');

  const signHeadlineEl = $('#signHeadline');
  const signSsidEl = $('#signSsid');
  const signPasswordEl = $('#signPassword');
  const signSecurityEl = $('#signSecurity');
  const pwRowEl = $('#pwRow');
  const qrValueEl = $('#qrValue');
  const statusBadgeEl = $('#statusBadge');
  const yearEl = $('#year');

  const qrcodeContainer = $('#qrcode');

  let qrcode = null;

  function setBadge(kind, text) {
    statusBadgeEl.classList.remove('badge--ok', 'badge--warn');
    if (kind === 'ok') statusBadgeEl.classList.add('badge--ok');
    if (kind === 'warn') statusBadgeEl.classList.add('badge--warn');
    statusBadgeEl.textContent = text;
  }

  // WiFi QR format escaping per common de-facto spec:
  // Escape: backslash, semicolon, comma, colon, double quote.
  function escWifi(s) {
    return String(s ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/:/g, '\\:')
      .replace(/\"/g, '\\"');
  }

  function buildWifiPayload({ ssid, password, security, hidden }) {
    const T = security;
    const S = escWifi(ssid);
    const P = escWifi(password);
    const H = hidden ? 'true' : '';

    // Format: WIFI:T:WPA;S:MyNetwork;P:MyPassword;H:true;;
    // For open networks: T:nopass;S:MyNetwork;;
    let parts = [`WIFI:T:${T};`, `S:${S};`];
    if (T !== 'nopass') parts.push(`P:${P};`);
    if (H) parts.push(`H:${H};`);
    parts.push(';');
    return parts.join('');
  }

  function setPaperSize(paper) {
    // Update print @page size via stylesheet rule (best-effort) and CSS vars for preview.
    if (paper === 'a4') {
      document.documentElement.style.setProperty('--paper-width', '210mm');
      document.documentElement.style.setProperty('--paper-height', '297mm');
      updatePageRule('A4');
    } else {
      document.documentElement.style.setProperty('--paper-width', '8.5in');
      document.documentElement.style.setProperty('--paper-height', '11in');
      updatePageRule('letter');
    }
  }

  function updatePageRule(sizeName) {
    // Try to find the first @page rule and update it.
    try {
      for (const sheet of document.styleSheets) {
        let rules;
        try { rules = sheet.cssRules; } catch { continue; }
        if (!rules) continue;
        for (const rule of rules) {
          if (rule.type === CSSRule.PAGE_RULE) {
            rule.style.size = sizeName;
            return;
          }
        }
      }
    } catch {
      // ignore
    }
  }

  function render() {
    const ssid = ssidEl.value.trim();
    const security = securityEl.value;
    const headline = (headlineEl.value || 'Scan to join Wi‑Fi').trim();
    const hidden = !!hiddenEl.checked;

    const needsPassword = security !== 'nopass';
    passwordField.style.display = needsPassword ? '' : 'none';

    const password = needsPassword ? (passwordEl.value ?? '') : '';

    signHeadlineEl.textContent = headline || 'Scan to join Wi‑Fi';
    signSsidEl.textContent = ssid || '—';
    signSecurityEl.textContent = security === 'nopass' ? 'Open' : security;

    const showPw = !!showPasswordOnSignEl.checked;
    pwRowEl.style.display = (showPw && needsPassword) ? '' : 'none';
    signPasswordEl.textContent = password ? password : '—';

    if (!ssid) {
      qrValueEl.textContent = '—';
      qrcodeContainer.innerHTML = '';
      setBadge('warn', 'Enter an SSID');
      return;
    }

    if (needsPassword && !password) {
      setBadge('warn', 'Password missing');
    } else {
      setBadge('ok', 'QR updated');
    }

    const payload = buildWifiPayload({ ssid, password, security, hidden });
    qrValueEl.textContent = payload;

    // Render QR
    qrcodeContainer.innerHTML = '';
    const ecc = (eccEl.value || 'H').toUpperCase();
    const correctLevelMap = {
      L: QRCode.CorrectLevel.L,
      M: QRCode.CorrectLevel.M,
      Q: QRCode.CorrectLevel.Q,
      H: QRCode.CorrectLevel.H,
    };

    qrcode = new QRCode(qrcodeContainer, {
      text: payload,
      width: 420,
      height: 420,
      colorDark: '#000000',
      colorLight: '#ffffff',
      correctLevel: correctLevelMap[ecc] ?? QRCode.CorrectLevel.H,
    });
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      setBadge('ok', 'Copied');
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setBadge('ok', 'Copied');
    }
  }

  function onSecurityChange() {
    const needsPassword = securityEl.value !== 'nopass';
    passwordField.style.display = needsPassword ? '' : 'none';
    if (!needsPassword) {
      passwordEl.value = '';
      showPasswordOnSignEl.checked = false;
    }
    render();
  }

  togglePwBtn.addEventListener('click', () => {
    const isPw = passwordEl.type === 'password';
    passwordEl.type = isPw ? 'text' : 'password';
    togglePwBtn.textContent = isPw ? 'Hide' : 'Show';
    togglePwBtn.setAttribute('aria-pressed', String(isPw));
  });

  form.addEventListener('input', (e) => {
    // Avoid re-rendering on password field hidden toggles? okay.
    render();
  });

  form.addEventListener('change', (e) => {
    if (e.target === securityEl) onSecurityChange();
    if (e.target === paperEl) setPaperSize(paperEl.value);
    render();
  });

  form.addEventListener('submit', (e) => e.preventDefault());

  printBtn.addEventListener('click', () => {
    setBadge('ok', 'Opening print dialog');
    window.print();
  });

  copyBtn.addEventListener('click', async () => {
    const txt = qrValueEl.textContent;
    if (!txt || txt === '—') {
      setBadge('warn', 'Nothing to copy');
      return;
    }
    await copyText(txt);
  });

  resetBtn.addEventListener('click', () => {
    // allow default reset then rerender
    setTimeout(() => {
      setPaperSize(paperEl.value);
      setBadge('ok', 'Reset');
      render();
    }, 0);
  });

  // Init
  yearEl.textContent = String(new Date().getFullYear());
  setPaperSize(paperEl.value);
  onSecurityChange();
  render();
})();
