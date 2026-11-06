// Единая отправка событий: браузерный пиксель + серверный CAPI с общим event_id.
(function (w) {
  function cookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; }
  function store(k, v) { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function fbc() {
    var c = cookie('_fbc'); if (c) return c;
    var q = new URLSearchParams(location.search).get('fbclid');
    if (q) return store('_fbc', 'fb.1.' + Date.now() + '.' + q);
    return store('_fbc');
  }
  function uid() { return (w.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(16).slice(2); }
  fbc(); // сохраняем fbclid сразу при заходе из рекламы
  w.chechilFb = { fbp: function () { return cookie('_fbp'); }, fbc: fbc, id: uid };
  // opts: { eventId, noPixel, noServer }
  w.chechilTrack = function (name, custom, opts) {
    opts = opts || {};
    var eid = opts.eventId || uid();
    if (!opts.noPixel && typeof w.fbq === 'function') w.fbq('track', name, custom || {}, { eventID: eid });
    if (!opts.noServer) {
      fetch('/.netlify/functions/capi-event', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ event_name: name, event_id: eid, custom_data: custom || {}, fbp: cookie('_fbp'), fbc: fbc(), url: location.href }) }).catch(function () {});
    }
    return eid;
  };
})(window);
