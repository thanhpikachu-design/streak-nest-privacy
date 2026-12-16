"use strict";
const byId = id => document.getElementById(id);
function language(tags) {
  for (const tag of tags) {
    if (/^zh-(Hant|TW|HK|MO)/i.test(tag)) return 'zh-TW';
    if (/^fil(-|$)/i.test(tag)) return 'tl';
    if (/^pt-BR/i.test(tag)) return 'pt-BR';
    const lang = tag.split('-')[0].toLowerCase();
    if (Object.prototype.hasOwnProperty.call(labels, lang)) return lang;
  }
  return 'en';
}
const locale = language(navigator.languages || [navigator.language]);
document.documentElement.lang = locale;
document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
const [title, openApp, play, help, copy, copied, invalid, privacy] = labels[locale];
byId('privacy').textContent = privacy;
byId('play').textContent = play;
document.title = `StreakNest · ${title}`;
function display() {
  const code = location.hash.slice(1);
  const valid = /^[2-9A-HJKMNP-Z]{8}$/.test(code);
  byId('title').textContent = valid ? title : invalid;
  byId('invite').hidden = !valid;
  byId('open').removeAttribute('href');
  if (!valid) return;
  byId('code').textContent = `${code.slice(0,4)}-${code.slice(4)}`;
  byId('help').textContent = help;
  byId('copy').textContent = copy;
  byId('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(code);
      byId('copy').textContent = copied;
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents(byId('code'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
  };
  byId('open').textContent = openApp;
  const store = encodeURIComponent(byId('play').href);
  byId('open').href = `intent://invite/${code}#Intent;scheme=streaknest;package=com.thanhdesign.streaknest;S.browser_fallback_url=${store};end`;
}
display();
window.addEventListener('hashchange', display);
