/* Le Web du Coin — v3 */
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu téléphone */
  var burger = doc.querySelector('.burger');
  if (burger) {
    var fermer = function () { body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); };
    burger.addEventListener('click', function () {
      var ouvert = body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    });
    doc.querySelectorAll('.menu a').forEach(function (a) { a.addEventListener('click', fermer); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
  }

  /* Téléphones : mise à l'échelle de la démo, chargement à la demande, défilement automatique */
  function ajuste(screen) {
    var f = screen.querySelector('iframe'); if (!f) return;
    var s = screen.clientWidth / 390;
    screen.style.setProperty('--s', s);
    f.style.height = Math.ceil(screen.clientHeight / s) + 'px';
  }
  var ro = 'ResizeObserver' in window ? new ResizeObserver(function (es) { es.forEach(function (e) { ajuste(e.target); }); }) : null;

  function defile(f) {
    if (calme || f._defile) return;
    f._defile = true;
    var y = 0, pause = 90, sens = 1, last = 0;
    function pas(t) {
      if (!f.isConnected) return;
      if (!f._visible) { f._raf = requestAnimationFrame(pas); last = t; return; }
      var dt = Math.min(50, t - (last || t)); last = t;
      try {
        var w = f.contentWindow, d = w.document.documentElement;
        var max = d.scrollHeight - w.innerHeight;
        if (pause > 0) pause -= dt / 16;
        else {
          y += sens * dt * (sens > 0 ? 0.045 : 0.9);
          if (y >= max) { y = max; sens = -1; pause = 100; }
          if (y <= 0) { y = 0; sens = 1; pause = 120; }
        }
        w.scrollTo(0, y);
      } catch (e) { return; }
      f._raf = requestAnimationFrame(pas);
    }
    f._raf = requestAnimationFrame(pas);
  }

  function charge(f) {
    if (f.getAttribute('src') || !f.dataset.src) return;
    f.addEventListener('load', function () {
      f.classList.add('ok');
      var w = f.parentNode.querySelector('.wait'); if (w) w.hidden = true;
      f._defile = false; cancelAnimationFrame(f._raf); defile(f);
    });
    f.src = f.dataset.src;
  }

  var vu = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var f = e.target.querySelector('iframe');
      if (!f) return;
      f._visible = e.isIntersecting;
      if (e.isIntersecting) charge(f);
    });
  }, { rootMargin: '150px 0px' }) : null;

  doc.querySelectorAll('.screen').forEach(function (sc) {
    ajuste(sc);
    if (ro) ro.observe(sc);
    if (vu) vu.observe(sc); else { var f = sc.querySelector('iframe'); f._visible = true; charge(f); }
  });

  /* Accueil : choix de la démo dans le téléphone */
  var chips = doc.querySelectorAll('.chip[data-demo]');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var sc = doc.querySelector('.vitrine .screen'), f = sc.querySelector('iframe'), lien = sc.parentNode.querySelector('a.cover');
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      f.classList.remove('ok'); cancelAnimationFrame(f._raf); f._defile = false;
      f.dataset.src = c.dataset.demo; f.removeAttribute('src'); charge(f);
      if (lien) { lien.href = c.dataset.demo; lien.setAttribute('aria-label', 'Ouvrir la démo ' + c.textContent); }
    });
  });

  /* Exemples : points du carrousel */
  var rail = doc.querySelector('.demos'), points = doc.querySelectorAll('.points button');
  if (rail && points.length) {
    var items = rail.querySelectorAll('.demo');
    var maj = function () {
      var c = rail.scrollLeft + rail.clientWidth / 2, best = 0, d = 1e9;
      items.forEach(function (it, i) { var m = Math.abs(it.offsetLeft + it.offsetWidth / 2 - c); if (m < d) { d = m; best = i; } });
      points.forEach(function (p, i) { p.setAttribute('aria-current', i === best ? 'true' : 'false'); });
    };
    rail.addEventListener('scroll', function () { requestAnimationFrame(maj); }, { passive: true });
    points.forEach(function (p, i) {
      p.addEventListener('click', function () { items[i].scrollIntoView({ behavior: calme ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); });
    });
    maj();
  }

  /* Recherche simulée */
  var serp = doc.querySelector('.serp');
  if (serp) {
    var q = serp.querySelector('.serp-q'), moi = serp.querySelector('.res.moi'), lui = serp.querySelector('.res.lui');
    var scenes = [
      ['boulangerie corbeil', 'Votre boulangerie', 'Boulangerie · Corbeil-Essonnes', 'Ouvert', ' · ferme à 19:30'],
      ['coiffeur près de moi', 'Votre salon', 'Coiffeur · Corbeil-Essonnes', 'Ouvert', ' · ferme à 19:00'],
      ['snack ouvert tard corbeil', 'Votre snack', 'Snack · Corbeil-Essonnes', 'Ouvert', ' · ferme à 2:00']
    ];
    var i = 0;
    var ecris = function (txt, k, fin) {
      q.textContent = txt.slice(0, k);
      if (k < txt.length) setTimeout(function () { ecris(txt, k + 1, fin); }, 60 + Math.random() * 60);
      else setTimeout(fin, 350);
    };
    var scene = function () {
      var s = scenes[i % scenes.length]; i++;
      serp.classList.add('flash');
      ecris(s[0], 0, function () {
        moi.querySelector('b').textContent = s[1];
        moi.querySelector('.meta').textContent = s[2];
        moi.querySelector('.open').textContent = s[3];
        moi.querySelector('.h').textContent = s[4];
        lui.querySelector('.meta').textContent = s[2];
        serp.classList.remove('flash');
        setTimeout(scene, 4200);
      });
    };
    if (calme) { q.textContent = scenes[0][0]; }
    else {
      var lance = false;
      var obs = new IntersectionObserver(function (es) { if (es[0].isIntersecting && !lance) { lance = true; scene(); } });
      obs.observe(serp);
    }
  }

  /* Automatisation : la conversation se joue quand elle arrive à l'écran, puis recommence */
  var chat = doc.querySelector('.chat');
  if (chat && !calme && 'IntersectionObserver' in window) {
    var tour;
    var joue = function () { chat.classList.remove('joue'); void chat.offsetWidth; chat.classList.add('joue'); };
    new IntersectionObserver(function (es) {
      clearInterval(tour);
      if (es[0].isIntersecting) { joue(); tour = setInterval(joue, 11000); }
    }, { threshold: .4 }).observe(chat);
  }

  /* Du pavé au pixel : mosaïque animée */
  function mosaique(cv) {
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var front0 = parseFloat(cv.dataset.front || '.5');
    var dpr = Math.min(2, window.devicePixelRatio || 1), W, H, c, cells = [], t0 = performance.now(), visible = true, raf;
    var px = -999, py = -999, pt = 0;
    var mauves = ['192,107,224', '142,68,201', '227,200,242', '170,90,215'];
    function construit() {
      var r = cv.getBoundingClientRect();
      W = r.width; H = r.height; if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c = W < 600 ? 24 : 30;
      cells = [];
      var cols = Math.ceil(W / c) + 2, rows = Math.ceil(H / c) + 1;
      for (var y = 0; y < rows; y++) for (var x = -1; x < cols; x++) {
        cells.push({ x: x, y: y, n: Math.random(), g: Math.random(), m: mauves[(Math.random() * 4) | 0], vide: Math.random() < .22, j: (Math.random() - .5) * 3 });
      }
    }
    function lisse(a) { a = a < 0 ? 0 : a > 1 ? 1 : a; return a * a * (3 - 2 * a); }
    function dessine(t) {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var e = calme ? 1 : lisse((t - t0) / 2600);
      var front = 1.15 - (1.15 - front0) * e + (calme ? 0 : Math.sin(t / 2400) * .025);
      var actif = t - pt < 1600;
      for (var i = 0; i < cells.length; i++) {
        var k = cells[i];
        var ux = (k.x * c) / W;
        var p = lisse((ux - front) / .22 + (k.n - .5) * .9 + .5);
        if (actif) {
          var dx = k.x * c + c / 2 - px, dy = k.y * c + c / 2 - py, d = Math.sqrt(dx * dx + dy * dy);
          var f = Math.max(0, 1 - d / 110) * (1 - (t - pt) / 1600);
          p = Math.min(1, p + f * 1.4);
        }
        var dec = (k.y % 2) * (c / 2) * (1 - p);
        var gap = 3 - p * 1.4, rr = (c * .32) * (1 - p) + .5;
        var s = c - gap * 2 + (1 - p) * k.j;
        var X = k.x * c + dec + gap, Y = k.y * c + gap;
        if (p > .5 && k.vide) { if (p > .8) continue; ctx.globalAlpha = 1 - (p - .5) / .3; } else ctx.globalAlpha = 1;
        var pierre = 22 + k.g * 9, a = .55 + k.g * .2;
        if (p < .5) {
          ctx.fillStyle = 'rgba(' + (pierre + 6 | 0) + ',' + (pierre + 2 | 0) + ',' + (pierre + 12 | 0) + ',' + a + ')';
        } else {
          ctx.fillStyle = 'rgba(' + k.m + ',' + (.12 + k.g * .38) * (p - .5) * 2 + ')';
        }
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(X, Y, s, s, rr); else ctx.rect(X, Y, s, s);
        ctx.fill();
        if (p < .5 && k.g > .55) { ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fillRect(X + rr / 2, Y + 1, s - rr, 2); }
      }
      ctx.globalAlpha = 1;
    }
    var der = 0;
    function boucle(t) {
      raf = requestAnimationFrame(boucle);
      if (!visible || t - der < 33) return;
      der = t; dessine(t);
    }
    construit();
    if (calme) { dessine(performance.now()); }
    else raf = requestAnimationFrame(boucle);
    var to;
    window.addEventListener('resize', function () { clearTimeout(to); to = setTimeout(function () { construit(); dessine(performance.now()); }, 150); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
    var zone = cv.parentNode;
    var touche = function (e) {
      var r = cv.getBoundingClientRect(), pnt = e.touches ? e.touches[0] : e;
      px = pnt.clientX - r.left; py = pnt.clientY - r.top; pt = performance.now();
    };
    zone.addEventListener('pointermove', touche, { passive: true });
    zone.addEventListener('touchstart', touche, { passive: true });
  }
  doc.querySelectorAll('canvas.mosaique').forEach(mosaique);

  /* Réseau néon : des points reliés, des impulsions qui circulent (connexion) */
  function reseau(cv) {
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), W, H, pts = [], liens = [], pulses = [], visible = true, der = 0;
    var dens = parseFloat(cv.dataset.dens || '1'), mx = -999, my = -999;
    function construit() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var n = Math.round(Math.min(130, W * H / 8000) * dens);
      pts = [];
      for (var i = 0; i < n; i++) {
        var droite = Math.random() < .7;
        pts.push({ x: (droite ? .45 + Math.random() * .6 : Math.random()) * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12, r: 1 + Math.random() * 1.6, ph: Math.random() * 6.28 });
      }
      pulses = [];
    }
    var D = 180;
    function dessine(t) {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      liens = [];
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i];
        if (!calme) { a.x += a.vx; a.y += a.vy; if (a.x < -20 || a.x > W + 20) a.vx *= -1; if (a.y < -20 || a.y > H + 20) a.vy *= -1; }
        for (var j = i + 1; j < pts.length; j++) {
          var b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < D) {
            var al = (1 - d / D) * .5;
            var near = mx > -500 && (Math.abs((a.x + b.x) / 2 - mx) + Math.abs((a.y + b.y) / 2 - my)) < 220;
            ctx.strokeStyle = (near ? 'rgba(120,220,255,' : 'rgba(150,100,255,') + Math.min(1, al * (near ? 2.2 : 1.3)) + ')'; ctx.lineWidth = near ? 1.4 : 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            liens.push([a, b]);
          }
        }
      }
      for (var k = 0; k < pts.length; k++) {
        var p = pts[k], g = calme ? .8 : .6 + .4 * Math.sin(t / 900 + p.ph);
        ctx.fillStyle = 'rgba(200,180,255,' + (.35 + .45 * g) + ')';
        ctx.shadowColor = 'rgba(140,90,255,.9)'; ctx.shadowBlur = 8 * g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      if (!calme) {
        if (liens.length && pulses.length < 18 && Math.random() < .18) {
          var l = liens[(Math.random() * liens.length) | 0];
          pulses.push({ a: l[0], b: l[1], u: 0, v: .012 + Math.random() * .02, c: Math.random() < .35 ? '120,220,255' : '170,120,255' });
        }
        for (var q = pulses.length - 1; q >= 0; q--) {
          var s = pulses[q]; s.u += s.v;
          if (s.u >= 1) { pulses.splice(q, 1); continue; }
          var x = s.a.x + (s.b.x - s.a.x) * s.u, y = s.a.y + (s.b.y - s.a.y) * s.u;
          ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(' + s.c + ',1)'; ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.283); ctx.fill();
          ctx.strokeStyle = 'rgba(' + s.c + ',.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (s.b.x - s.a.x) * .12, y - (s.b.y - s.a.y) * .12); ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;
    }
    function boucle(t) { requestAnimationFrame(boucle); if (!visible || t - der < 33) return; der = t; dessine(t); }
    construit();
    if (calme) dessine(0); else requestAnimationFrame(boucle);
    var to;
    window.addEventListener('resize', function () { clearTimeout(to); to = setTimeout(function () { construit(); dessine(performance.now()); }, 150); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
    cv.parentNode.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    cv.parentNode.addEventListener('pointerleave', function () { mx = my = -999; });
  }
  doc.querySelectorAll('canvas.reseau').forEach(reseau);

  /* Assistant IA (n8n) : rien n'est chargé avant le premier clic sur la bulle */
  var bulle = doc.querySelector('.chat-bulle');
  if (bulle) bulle.addEventListener('click', function () {
    var cdn = 'https://cdn.jsdelivr.net/npm/@n8n/chat@' + bulle.dataset.version + '/dist/';
    bulle.setAttribute('aria-busy', 'true');
    var css = doc.createElement('link');
    css.rel = 'stylesheet'; css.href = cdn + 'style.css';
    doc.head.appendChild(css);
    var cible = doc.createElement('div');
    cible.id = 'n8n-chat';
    body.appendChild(cible);
    import(cdn + 'chat.bundle.es.js').then(function (m) {
      m.createChat({
        webhookUrl: bulle.dataset.webhook,
        target: '#n8n-chat',
        mode: 'window',
        loadPreviousSession: true,
        showWelcomeScreen: false,
        defaultLanguage: 'en', /* seule langue acceptée par le widget : les textes ci-dessous sont en français */
        initialMessages: [
          'Bonjour ! Je suis l\u2019assistant du Web du coin.',
          'Une question sur un site pour votre commerce, les tarifs ou les délais ? Écrivez-la ici. Pour parler directement à David : 07 66 92 02 91.'
        ],
        i18n: { en: {
          title: 'Bonjour 👋',
          subtitle: 'L\u2019assistant IA du Web du coin répond à vos questions, jour et nuit.',
          footer: 'Réponses générées par une IA',
          getStarted: 'Nouvelle conversation',
          inputPlaceholder: 'Écrivez votre question…',
          closeButtonTooltip: 'Fermer',
          repostButton: 'Renvoyer le message',
          reuseButton: 'Réutiliser le message'
        } }
      });
      /* La bulle du widget prend la place de la nôtre, puis on ouvre la fenêtre */
      var ouvre = function (n) {
        var t = doc.querySelector('#n8n-chat .chat-window-toggle');
        if (t) { bulle.hidden = true; t.click(); }
        else if (n < 40) setTimeout(function () { ouvre(n + 1); }, 50);
      };
      ouvre(0);
    }).catch(function () {
      bulle.removeAttribute('aria-busy');
      cible.remove();
      location.href = 'contact.html';
    });
  });
})();

/* Mini-diagnostic (page Automatisation) : 3 écrans, envoi au webhook n8n, repli WhatsApp */
(function () {
  var f = document.querySelector('form.diag');
  if (!f) return;
  var ecrans = f.querySelectorAll('.ecran'), pas = f.querySelectorAll('.diag-pas li');
  function montre(e) {
    ecrans.forEach(function (x) { x.hidden = x.dataset.e !== String(e); });
    pas.forEach(function (li, i) { li.classList.toggle('on', i < Number(e) || isNaN(Number(e))); });
    var sec = document.getElementById('diagnostic');
    if (sec && sec.getBoundingClientRect().top < 0) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function err(ecran, txt) { ecran.querySelector('.diag-err').textContent = txt || ''; }
  function besoins() { return Array.prototype.map.call(f.querySelectorAll('[name=besoins]:checked'), function (c) { return c.value; }); }
  f.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var ecran = b.closest('.ecran'), n = Number(ecran.dataset.e);
    if (b.hasAttribute('data-retour')) { montre(n - 1); return; }
    if (!b.hasAttribute('data-suite')) return;
    if (n === 1) {
      var bs = besoins();
      if (!bs.length) { err(ecran, 'Cochez au moins une case.'); return; }
      err(ecran);
      f.querySelectorAll('.groupe').forEach(function (g) { g.hidden = bs.indexOf(g.dataset.besoin) < 0; });
    }
    montre(n + 1);
  });
  function resume() {
    var noms = { site: 'Site internet', avis: 'Avis Google', assistant: 'Assistant IA', devis: 'Devis et factures', rdv: 'Rendez-vous', commandes: 'Commandes', autre: 'Je ne sais pas encore' };
    var bs = besoins(), rep = [];
    f.querySelectorAll('.groupe').forEach(function (g) {
      if (g.hidden) return;
      g.querySelectorAll('.q').forEach(function (q) {
        var titre = (q.querySelector('legend') || q.querySelector('span')).textContent, val;
        var t = q.querySelector('textarea');
        if (t) val = t.value.trim();
        else val = Array.prototype.map.call(q.querySelectorAll('input:checked'), function (i) { return i.value; }).join(', ');
        if (val) rep.push({ besoin: noms[g.dataset.besoin], question: titre, reponse: val });
      });
    });
    var m = f.querySelector('[name=moment]:checked');
    return {
      besoins: bs.map(function (k) { return noms[k]; }), reponses: rep,
      nom: f.nom.value.trim(), commerce: f.commerce.value.trim(), tel: f.tel.value.trim(),
      moment: m ? m.value : '', page: location.pathname, envoye: new Date().toISOString()
    };
  }
  function texteWA(d) {
    var l = ['Bonjour David, voici mon mini-diagnostic :', 'Besoins : ' + d.besoins.join(', ')];
    d.reponses.forEach(function (r) { l.push('- ' + r.question + ' ' + r.reponse); });
    l.push('Nom : ' + d.nom, 'Commerce : ' + d.commerce, 'Tél : ' + d.tel);
    if (d.moment) l.push('Rappel : ' + d.moment);
    return l.join('\n');
  }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var ecran = f.querySelector('[data-e="3"]'), manque = false;
    ['nom', 'commerce', 'tel'].forEach(function (k) {
      var ok = f[k].value.trim().length > 1 && (k !== 'tel' || /^[+\d][\d .-]{8,}$/.test(f[k].value.trim()));
      f[k].classList.toggle('invalide', !ok); if (!ok) manque = true;
    });
    if (manque) { err(ecran, 'Il manque votre nom, votre commerce ou un numéro valide.'); return; }
    err(ecran);
    if (f.site_web.value) { montre('ok'); return; } /* robot */
    var d = resume();
    f.querySelector('[data-wa]').href = 'https://wa.me/33766920291?text=' + encodeURIComponent(texteWA(d));
    f.setAttribute('aria-busy', 'true');
    var ctl = window.AbortController ? new AbortController() : null;
    var minuteur = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    fetch(f.dataset.webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); montre('ok'); if (window.goatcounter && goatcounter.count) goatcounter.count({ path: 'diagnostic-envoye', event: true }); })
      .catch(function () { montre('ko'); })
      .then(function () { clearTimeout(minuteur); f.removeAttribute('aria-busy'); });
  });
})();
