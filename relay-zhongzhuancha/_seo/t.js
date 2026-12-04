(function () {
var w = window, d = document;
if (w.__seoTracker) return; w.__seoTracker = 1;
var EP = '/_seo/collect', CT = 'text/plain;charset=UTF-8', SS = w.sessionStorage, cur = d.currentScript;
var M = { 'zhongzhuancha.com': 'zhongzhuancha', 'apicha.cn': 'apicha', 'tokencha.cn': 'tokencha', 'easycha.com': 'easycha' };
var site = (cur && cur.getAttribute('data-site')) || w.SEO_SITE || M[location.hostname.replace(/^www\./, '')] || '';
if (!site) return;
function sid() {
var s = null;
try { s = SS.getItem('seo_sid'); } catch (e) {}
if (!s) { var b = new Uint8Array(16); w.crypto.getRandomValues(b); s = '';
for (var i = 0; i < 16; i++) s += (b[i] + 256).toString(16).slice(1);
try { SS.setItem('seo_sid', s); } catch (e) {} }
return s;
}
var SID = sid(), UTM = null, REF = '';
(function () {
var o = {}, n = 0, q = location.search.slice(1).split('&'), s = null;
for (var i = 0; i < q.length; i++) {
var p = q[i].split('='), k = decodeURIComponent(p[0] || '');
if (k.indexOf('utm_') !== 0) continue;
var kk = k.slice(4);
if (!/^(source|medium|campaign|term|content)$/.test(kk)) continue;
var v = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')).slice(0, 96);
if (v) { o[kk] = v; n = 1; }
}
try { s = SS.getItem('seo_utm'); } catch (e) {}
if (n) { try { SS.setItem('seo_utm', JSON.stringify(o)); } catch (e) {} UTM = o; return; }
if (s) { try { UTM = JSON.parse(s); } catch (e) {} }
})();
try { var ru = new URL(d.referrer); REF = (ru.host + ru.pathname).slice(0, 200); } catch (e) {}
function send(type, o) {
o = o || {};
var p = { site: site, type: type, path: (location.pathname || '/').slice(0, 200), session: SID };
if (o.target) p.target = String(o.target).slice(0, 120);
if (typeof o.value === 'number' && isFinite(o.value)) p.value = o.value;
if (o.meta) p.meta = o.meta;
if (REF) p.referrer = REF;
if (UTM) p.utm = UTM;
var body = JSON.stringify(p);
try { if (navigator.sendBeacon) { navigator.sendBeacon(EP, new Blob([body], { type: CT })); return; } } catch (e) {}
try { fetch(EP, { method: 'POST', body: body, keepalive: true, headers: { 'content-type': CT } }); } catch (e) {}
}
w.seoEvent = function (t, o) { if (t) send(t, o); };
var last = '', enter = Date.now(), dw = 0, s50 = 0, s90 = 0, tick = 0, cpat = 0;
function view() {
var p = location.pathname || '/';
if (p === last) return;
last = p; enter = Date.now(); s50 = 0; s90 = 0;
send('page_view');
setTimeout(scroll, 60);
}
function dwell() { if (dw) return; dw = 1; send('dwell', { value: Date.now() - enter }); }
function scroll() {
var de = d.documentElement, b = d.body || {};
var h = Math.max(de.scrollHeight || 0, b.scrollHeight || 0), vh = w.innerHeight || de.clientHeight || 0;
var r = h <= vh ? 1 : ((w.pageYOffset || de.scrollTop || 0) + vh) / h;
if (r >= 0.5 && !s50) { s50 = 1; send('scroll_50', { value: 50 }); }
if (r >= 0.9 && !s90) { s90 = 1; send('scroll_90', { value: 90 }); }
}
function host() { return location.hostname.replace(/^www\./, ''); }
d.addEventListener('click', function (e) {
var t = e.target, a = null, c = null, p = null, n = 0;
while (t && n++ < 6) {
if (!a && t.tagName === 'A' && t.getAttribute('href')) a = t;
if (!c && t.getAttribute && t.getAttribute('data-seo-cta') !== null) c = t;
if (!p && t.getAttribute && (t.getAttribute('data-seo-copy') !== null || t.getAttribute('data-copy-code') !== null)) p = t;
t = t.parentNode;
}
if (a && /^https?:\/\//i.test(a.getAttribute('href') || '')) {
try { var u = new URL(a.getAttribute('href'), location.href);
if (u.hostname.replace(/^www\./, '') !== host()) send('outbound_click', { target: (u.host + u.pathname).slice(0, 200) }); } catch (err) {}
}
if (c) send('cta_click', { target: c.getAttribute('data-seo-cta') || (c.textContent || '').trim().slice(0, 60) || 'cta' });
if (p) { cpat = Date.now(); send('copy_code', { target: p.getAttribute('data-seo-copy') || p.getAttribute('data-copy-code') || 'copy' }); }
}, true);
d.addEventListener('copy', function () { if (Date.now() - cpat > 1000) send('copy_code', { target: 'copy' }); }, true);
d.addEventListener('submit', function (e) {
var f = e.target; if (!f || f.tagName !== 'FORM') return;
var h = (f.getAttribute('data-seo-form') || f.id || f.name || f.getAttribute('action') || '').toLowerCase();
var t = f.getAttribute('data-seo-event') || (/detect|check|scan|probe/.test(h) ? 'detect_submit' : /inquiry|contact|lead|quote|consult/.test(h) ? 'inquiry_submit' : 'form_submit');
send(t, { target: h.slice(0, 80) || 'form' });
}, true);
w.addEventListener('pagehide', dwell);
d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'hidden') dwell(); });
w.addEventListener('scroll', function () {
if (tick) return; tick = 1;
w.requestAnimationFrame(function () { tick = 0; scroll(); });
}, { passive: !0 });
['pushState', 'replaceState'].forEach(function (m) {
var o = history[m]; if (!o) return;
history[m] = function () { var r = o.apply(this, arguments); setTimeout(view, 0); return r; };
});
w.addEventListener('popstate', function () { setTimeout(view, 0); });
if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', view); else view();
})();
