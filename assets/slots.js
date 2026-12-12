/* Generado automaticamente. No editar a mano. */
/* login */
(function () {
  var D = {};
  var zk = window.zk = window.zk || {};
  var S = null, abrir, reloj = null;
  zk.listo = new Promise(function (r) { abrir = r; });
  zk.token = function () { return (S && S.access_token) || D.clave; };
  zk.usuario = function () { return (S && S.user && S.user.email) || ''; };
  if (!D.login) { document.documentElement.className += ' zk-abierto'; abrir(); return; }
  var LLAVE = 'zk_sesion_' + (D.url || '');
  function guardar(s) {
    S = s;
    try { s ? localStorage.setItem(LLAVE, JSON.stringify(s)) : localStorage.removeItem(LLAVE); }
    catch (x) { /* modo privado o sin cuota: anda igual, solo que no recuerda */ }
  }
  function vigente(s) {
    return !!(s && s.access_token && s.expira && s.expira > Date.now() + 60000);
  }
  function pedirToken(tipo, cuerpo) {
    return fetch(D.url + '/auth/v1/token?grant_type=' + tipo, {
      method: 'POST',
      headers: { apikey: D.clave, Authorization: 'Bearer ' + D.clave,
                 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo)
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) throw new Error(j.error_description || j.msg || j.error || ('Error ' + r.status));
        return { access_token: j.access_token, refresh_token: j.refresh_token,
                 user: j.user || null,
                 expira: Date.now() + ((j.expires_in || 3600) * 1000) };
      });
    });
  }
  function programar() {
    if (reloj) clearTimeout(reloj);
    if (!S || !S.refresh_token) return;
    reloj = setTimeout(function () {
      pedirToken('refresh_token', { refresh_token: S.refresh_token })
        .then(function (s) { guardar(s); programar(); })
        .catch(salir);
    }, Math.max(S.expira - Date.now() - 60000, 5000));
  }
  function salir() { guardar(null); location.reload(); }
  zk.salir = salir;
  function boton() {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = zk.usuario() ? 'Salir (' + zk.usuario() + ')' : 'Salir';
    b.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483000;'
      + 'border:1px solid rgba(0,0,0,.15);border-radius:999px;padding:7px 14px;'
      + 'cursor:pointer;background:rgba(255,255,255,.92);color:#111;'
      + 'font:13px/1 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.18)';
    b.addEventListener('click', salir);
    document.body.appendChild(b);
  }
  function entrar(s) {
    guardar(s); programar();
    var m = document.getElementById('zk-muro');
    if (m) m.parentNode.removeChild(m);
    document.documentElement.className += ' zk-abierto';
    boton();
    abrir();
  }
  function muro() {
    var f = document.createElement('form');
    f.id = 'zk-muro';
    f.style.cssText = 'position:fixed;inset:0;z-index:2147483600;display:flex;'
      + 'flex-direction:column;align-items:center;justify-content:center;gap:12px;'
      + 'padding:24px;background:#0e1436;color:#fff;font:15px/1.5 system-ui,sans-serif';
    var t = document.createElement('div');
    t.textContent = document.title || 'Acceso privado';
    t.style.cssText = 'font-size:20px;font-weight:600;text-align:center';
    var p = document.createElement('p');
    p.textContent = 'Esta página es privada. Entrá con tu usuario y contraseña.';
    p.style.cssText = 'margin:0;opacity:.75;text-align:center;max-width:340px';
    var u = document.createElement('input');
    u.type = 'email'; u.placeholder = 'Tu mail'; u.required = true;
    u.autocomplete = 'username';
    var c = document.createElement('input');
    c.type = 'password'; c.placeholder = 'Tu contraseña'; c.required = true;
    c.autocomplete = 'current-password';
    [u, c].forEach(function (e) {
      e.style.cssText = 'width:min(320px,100%);padding:11px 13px;border-radius:9px;'
        + 'border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);'
        + 'color:#fff;font:inherit;outline:none';
    });
    var b = document.createElement('button');
    b.type = 'submit'; b.textContent = 'Entrar';
    b.style.cssText = 'width:min(320px,100%);padding:11px;border:0;border-radius:9px;'
      + 'cursor:pointer;background:#3fe3ff;color:#06203a;font:inherit;font-weight:600';
    var e = document.createElement('p');
    e.style.cssText = 'margin:0;min-height:20px;color:#ff9a9a;font-size:13px;text-align:center';
    f.appendChild(t); f.appendChild(p); f.appendChild(u); f.appendChild(c);
    f.appendChild(b); f.appendChild(e);
    document.body.appendChild(f);
    u.focus();
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      b.disabled = true; e.textContent = '';
      pedirToken('password', { email: u.value.trim().toLowerCase(), password: c.value })
        .then(entrar)
        .catch(function (err) {
          e.textContent = /invalid/i.test(err.message)
            ? 'Mail o contraseña incorrectos.'
            : 'No se pudo entrar. Probá de nuevo en un momento.';
          b.disabled = false; c.value = ''; c.focus();
        });
    });
  }
  var g = null;
  try { g = JSON.parse(localStorage.getItem(LLAVE) || 'null'); } catch (x) {}
  if (vigente(g)) entrar(g);
  else if (g && g.refresh_token) {
    pedirToken('refresh_token', { refresh_token: g.refresh_token })
      .then(entrar).catch(function () { guardar(null); muro(); });
  } else muro();
})();
(function () {
  var D = {};
  if (D.url) document.querySelectorAll('form[data-zk]').forEach(function (f) {
    var tabla = D.tablas && D.tablas[f.getAttribute('data-zk')];
    if (!tabla) return;
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var aviso = f.querySelector('.zk-mensaje') || f;
      var boton = f.querySelector('[type=submit]');
      var d = {}; new FormData(f).forEach(function (v, k) { d[k] = v; });
      if (boton) boton.disabled = true;
      aviso.textContent = 'Enviando...';
      fetch(D.url + '/rest/v1/' + tabla, {
        method: 'POST',
        headers: { 'apikey': D.clave, 'Authorization': 'Bearer ' + D.clave,
                   'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify({ datos: d, origen: location.pathname })
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        f.reset();
        aviso.textContent = D.gracias || '¡Listo! Recibimos tus datos.';
      }).catch(function () {
        aviso.textContent = 'No se pudo enviar. Probá de nuevo en un momento.';
      }).then(function () { if (boton) boton.disabled = false; });
    });
  });
})();
/* asistente */
(function () {
  var D = {};
  if (!D.asistente) return;
  var abierto = false, pensando = false;
  var c = document.createElement('div');
  c.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147483000;font:14px/1.5 system-ui,sans-serif';
  var b = document.createElement('button');
  b.setAttribute('aria-label','Abrir el asistente');
  b.style.cssText = 'width:56px;height:56px;border-radius:50%;border:0;cursor:pointer;background:#111;color:#fff;font-size:24px;box-shadow:0 8px 28px rgba(0,0,0,.3)';
  b.textContent = '\u2709';
  var p = document.createElement('div');
  p.style.cssText = 'display:none;flex-direction:column;width:min(360px,calc(100vw - 36px));height:min(480px,70vh);background:#fff;color:#111;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35);margin-bottom:10px';
  var hilo = document.createElement('div');
  hilo.style.cssText = 'flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px';
  var pie = document.createElement('form');
  pie.style.cssText = 'display:flex;gap:8px;padding:10px;border-top:1px solid #e6e6e6';
  var caja = document.createElement('input');
  caja.placeholder = 'Escribí tu consulta';
  caja.maxLength = 1500;
  caja.style.cssText = 'flex:1;min-width:0;border:1px solid #ddd;border-radius:999px;padding:9px 14px;font:inherit;outline:none';
  var env = document.createElement('button');
  env.type = 'submit'; env.textContent = 'Enviar';
  env.style.cssText = 'border:0;border-radius:999px;padding:9px 16px;cursor:pointer;background:#111;color:#fff;font:inherit';
  pie.appendChild(caja); pie.appendChild(env);
  p.appendChild(hilo); p.appendChild(pie);
  c.appendChild(p); c.appendChild(b);
  document.body.appendChild(c);
  function burbuja(texto, mio) {
    var d = document.createElement('div');
    d.textContent = texto;
    d.style.cssText = 'max-width:85%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;'
      + (mio ? 'align-self:flex-end;background:#111;color:#fff'
             : 'align-self:flex-start;background:#f1f1f3');
    hilo.appendChild(d); hilo.scrollTop = hilo.scrollHeight;
    return d;
  }
  b.addEventListener('click', function () {
    abierto = !abierto;
    p.style.display = abierto ? 'flex' : 'none';
    b.textContent = abierto ? '\u00d7' : '\u2709';
    if (abierto && !hilo.childNodes.length) burbuja(D.saludo || '¡Hola! ¿En qué te puedo ayudar?', false);
    if (abierto) caja.focus();
  });
  pie.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var texto = caja.value.trim();
    if (!texto || pensando) return;
    burbuja(texto, true); caja.value = ''; pensando = true;
    var esperando = burbuja('…', false);
    fetch(D.asistente, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': D.clave || '',
                 'Authorization': 'Bearer ' + (D.clave || '') },
      body: JSON.stringify({ mensaje: texto })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        esperando.textContent = res.ok ? (res.j.respuesta || '(sin respuesta)')
          : (res.j.error || 'No se pudo responder.');
      })
      .catch(function () { esperando.textContent = 'No se pudo conectar.'; })
      .then(function () { pensando = false; hilo.scrollTop = hilo.scrollHeight; });
  });
})();
/* videos */
(function () {
  var v = {};
  Object.keys(v).forEach(function (id) {
    document.querySelectorAll('[data-slot="' + id + '"]').forEach(function (el) {
      var d = v[id], e = document.createElement('video');
      e.src = 'assets/' + d.archivo;
      e.autoplay = e.loop = e.muted = e.playsInline = true;
      e.setAttribute('playsinline', '');
      e.setAttribute('aria-hidden', 'true');
      e.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;'
        + 'object-fit:' + d.ajuste + ';object-position:' + d.pos + ';';
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.style.overflow = 'hidden';
      el.appendChild(e);
    });
  });
})();
/* datos: tablas que el sitio puede leer */
(function () {
  var D = {};
  var OK = D.lectura || [];
  function leer(tabla, op) {
    op = op || {};
    var pedida = tabla;
    tabla = (D.mapa && D.mapa[tabla]) || tabla;
    if (OK.indexOf(tabla) < 0) {
      return Promise.reject(new Error('La tabla \'' + pedida + '\' no esta vinculada, o la que tiene vinculada no esta habilitada para lectura.'));
    }
    var q = ['select=' + (op.campos || '*')];
    if (op.orden) q.push('order=' + encodeURIComponent(op.orden));
    q.push('limit=' + Math.min(parseInt(op.limite, 10) || 100, 1000));
    Object.keys(op.filtros || {}).forEach(function (c) {
      q.push(encodeURIComponent(c) + '=' + encodeURIComponent(op.filtros[c]));
    });
    return zk.listo.then(function () {
      return fetch(D.url + '/rest/v1/' + tabla + '?' + q.join('&'), {
        headers: { apikey: D.clave, Authorization: 'Bearer ' + zk.token() }
      });
    }).then(function (r) {
      if (!r.ok) throw new Error('Supabase respondio ' + r.status);
      return r.json();
    });
  }
  var zk = window.zk = window.zk || {};
  zk.listo = zk.listo || Promise.resolve();
  zk.token = zk.token || function () { return D.clave; };
  zk.leer = leer;
  zk.tablas = OK.slice();
  if (!D.url) return;
  document.querySelectorAll('[data-zk-tabla]').forEach(function (el) {
    var tabla = el.getAttribute('data-zk-tabla');
    var campos = (el.getAttribute('data-zk-campos') || '').split(',')
                   .map(function (s) { return s.trim(); }).filter(Boolean);
    el.setAttribute('aria-busy', 'true');
    leer(tabla, { campos: campos.join(',') || '*',
                  orden: el.getAttribute('data-zk-orden') || null,
                  limite: el.getAttribute('data-zk-limite') })
      .then(function (filas) {
        el.innerHTML = '';
        if (!filas.length) { el.innerHTML = '<tr><td>Sin datos todavia.</td></tr>'; return; }
        var cols = campos.length ? campos : Object.keys(filas[0]);
        filas.forEach(function (f) {
          var tr = document.createElement('tr');
          cols.forEach(function (c) {
            var td = document.createElement('td');
            td.textContent = f[c] == null ? '' : String(f[c]);
            tr.appendChild(td);
          });
          el.appendChild(tr);
        });
      })
      .catch(function (e) {
        el.innerHTML = '<tr><td>No se pudieron cargar los datos.</td></tr>';
        if (window.console) console.error('zk.leer', tabla, e);
      })
      .then(function () { el.removeAttribute('aria-busy'); });
  });
})();
