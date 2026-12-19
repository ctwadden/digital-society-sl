/* Journey art kit · "Send to my teacher" (v1, 19 Dec 2026)
   The same hand-in Lantern Line City uses (dist/city/form.js + openForm in
   city.js): the student's answers from this lab open inside a pre-filled
   Google Form, the student checks them and presses Submit in Google.
   The Google Form is the record (ADR 0010). This file saves nothing and sends
   nothing itself: only the student's Submit inside Google sends.

   Use (classic <script>, after components.css):
     JKSend.mount(document.getElementById('send'), {
       lab: 'Who\'s at the door? · MFA lab',
       form: { url: 'https://docs.google.com/forms/d/e/…/viewform',   // '' until the Form exists
               entries: { lab: 'entry.111', predict: 'entry.222' } },  // from the Form's "Get pre-filled link"
       fields: [ { key: 'lab', label: 'Lab', value: () => 'MFA door' },
                 { key: 'predict', label: 'My prediction', value: () => S.prediction } ]
     });
   Page CSP must allow: frame-src https://docs.google.com; and keep connect-src 'none'.
   With no form.url the card still works: it copies the answers for pasting. */
(function () {
  'use strict';
  const MAX = 7500, EMBED = '&embedded=true', TRIM = encodeURIComponent('…(trimmed)');
  const missing = 'Not answered in the lab';
  const clean = v => (typeof v === 'string' && v.trim() ? v.trim() : missing).replace(/[\uD800-\uDFFF]/gu, '�');

  function collect(cfg) {
    return cfg.fields.map(f => { let v; try { v = f.value(); } catch (e) { v = ''; } return { key: f.key, label: f.label, text: clean(v) }; });
  }

  // Ported from dist/city/form.js: fit short answers first, share what is
  // left among long ones, and mark anything cut with "…(trimmed)".
  function formUrl(cfg, rows, embedded) {
    const base = cfg.form.url + '?usp=pp_url';
    const fields = rows.filter(r => cfg.form.entries[r.key]).map(r => ({ prefix: '&' + cfg.form.entries[r.key] + '=', text: r.text, encoded: encodeURIComponent(r.text) }));
    let left = MAX - base.length - EMBED.length - fields.reduce((n, f) => n + f.prefix.length, 0);
    [...fields].sort((a, b) => a.encoded.length - b.encoded.length).forEach((field, i, all) => {
      const limit = Math.floor(left / (all.length - i));
      if (field.encoded.length > limit) {
        let prefix = '';
        for (const ch of field.text) { const part = encodeURIComponent(ch); if (prefix.length + part.length + TRIM.length > limit) break; prefix += part; }
        field.encoded = prefix + TRIM;
      }
      left -= field.encoded.length;
    });
    return base + fields.map(f => f.prefix + f.encoded).join('') + (embedded ? EMBED : '');
  }

  const asText = (cfg, rows) => cfg.lab + '\n\n' + rows.map(r => r.label + '\n' + r.text).join('\n\n');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function mount(host, cfg) {
    const ready = !!(cfg.form && cfg.form.url);
    host.classList.add('jk-send', 'jk-card');
    host.innerHTML =
      '<div class="jk-send-head"><span class="jk-badge check" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg></span>' +
      '<div><h2 class="jk-send-title">Send to my teacher</h2><p class="jk-send-note">' +
      (ready ? 'Your answers open in your class Google Form. Check them, then press <b>Submit</b> in Google. That is your hand-in.'
             : 'Copy your answers, then paste them into the Google Form your teacher posted in Classroom.') +
      '</p></div></div><ol class="jk-send-list"></ol><div class="jk-send-actions">' +
      (ready ? '<button type="button" class="jk-btn jk-primary" data-jk="send">Send to my teacher</button>' : '') +
      '<button type="button" class="jk-btn ' + (ready ? 'jk-soft' : 'jk-primary') + '" data-jk="copy">Copy my answers</button>' +
      '</div><p class="jk-send-status" role="status" aria-live="polite"></p>';
    const list = host.querySelector('.jk-send-list'), status = host.querySelector('.jk-send-status');
    function preview() {
      list.innerHTML = collect(cfg).map(r => '<li><b>' + esc(r.label) + '</b><span' + (r.text === missing ? ' class="jk-send-missing"' : '') + '>' + esc(r.text) + '</span></li>').join('');
    }
    preview();
    host.addEventListener('focusin', preview);
    host.addEventListener('pointerenter', preview);

    host.querySelector('[data-jk="copy"]').onclick = async () => {
      const text = asText(cfg, collect(cfg));
      try { await navigator.clipboard.writeText(text); status.textContent = 'Copied. Paste it into your Google Form.'; }
      catch (e) {
        const box = document.createElement('textarea'); box.value = text; box.className = 'jk-send-copybox'; box.setAttribute('aria-label', 'Your answers to copy');
        host.querySelector('.jk-send-copybox')?.remove(); host.appendChild(box); box.focus(); box.select();
        status.textContent = 'Press Ctrl+C or Command+C to copy the selected text.';
      }
    };
    if (ready) host.querySelector('[data-jk="send"]').onclick = () => open(cfg, host, status);
    return { refresh: preview, url: embedded => formUrl(cfg, collect(cfg), embedded) };
  }

  // A dialog with the Form inside, like the city's. Closing returns focus.
  function open(cfg, host, status) {
    const rows = collect(cfg), trigger = document.activeElement;
    const d = document.createElement('dialog');
    d.className = 'jk-send-dialog';
    d.setAttribute('aria-label', 'Google Form · ' + cfg.lab);
    const embedded = formUrl(cfg, rows, true), tab = formUrl(cfg, rows, false);
    d.innerHTML = '<header><b>' + esc(cfg.lab) + '</b><span>Check your answers, then press Submit in Google.</span>' +
      '<button type="button" class="jk-btn jk-soft jk-small" data-jk="close">Close</button></header>' +
      (embedded.includes(TRIM) ? '<p class="jk-fb wait">One long answer was shortened to fit. Finish it inside the Form.</p>' : '') +
      '<iframe title="Google Form · ' + esc(cfg.lab) + '" referrerpolicy="no-referrer"></iframe>' +
      '<footer><a class="jk-btn jk-soft jk-small" target="_blank" rel="noopener noreferrer">Form not loading? Open it in a new tab</a>' +
      '<button type="button" class="jk-btn jk-primary jk-small" data-jk="done">I pressed Submit in Google</button></footer>';
    d.querySelector('iframe').src = embedded;
    d.querySelector('footer a').href = tab;
    const close = () => d.close();
    d.querySelector('[data-jk="close"]').onclick = close;
    d.querySelector('[data-jk="done"]').onclick = () => {
      status.textContent = 'Sent. Your Google Form confirmation is your receipt.';
      host.querySelector('[data-jk="send"]').textContent = 'Send again';
      close();
    };
    d.addEventListener('close', () => { d.remove(); if (trigger && trigger.focus) trigger.focus(); });
    document.body.appendChild(d);
    d.showModal();
  }

  globalThis.JKSend = { version: '1.0.0', mount, formUrl: (cfg, embedded) => formUrl(cfg, collect(cfg), embedded) };
})();
