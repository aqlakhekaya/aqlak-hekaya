(function () {
  'use strict';

  var KEY = 'aqlak.unlocked.v1';
  var YT_CHANNEL = 'https://www.youtube.com/channel/UC-XEjZEgsLcBb9FkV7rftYQ';
  var PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor"/></svg>';

  var el = {
    head: document.getElementById('head'),
    headNav: document.getElementById('headNav'),
    headCta: document.getElementById('headCta'),
    gate: document.getElementById('gate'),
    teaser: document.getElementById('teaser'),
    teaserGrid: document.getElementById('teaserGrid'),
    library: document.getElementById('library'),
    subscribeBtn: document.getElementById('subscribeBtn'),
    seriesWrap: document.getElementById('seriesWrap'),
    shortsGrid: document.getElementById('shortsGrid'),
    libCount: document.getElementById('libCount'),
    player: document.getElementById('player'),
    playerFrame: document.getElementById('playerFrame'),
    playerTitle: document.getElementById('playerTitle'),
    playerLink: document.getElementById('playerLink'),
    playerClose: document.getElementById('playerClose')
  };

  var episodeCount = CONTENT.series.reduce(function (n, s) { return n + s.episodes.length; }, 0);

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function clean(t) {
    return String(t)
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B00}-\u{2BFF}\u{1F1E6}-\u{1F1FF}\u{2190}-\u{21FF}]/gu, '')
      .replace(/\s*\|\s*عقلك حكاية\s*$/u, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([،؟!.,])/g, '$1')
      .trim();
  }

  function stripSeries(title) {
    var i = title.indexOf('|');
    if (i === -1) return title;
    var rest = title.slice(i + 1).trim();
    var m = rest.match(/^الحلقة\s*\d+\s*:\s*(.*)$/);
    return m ? m[1] : rest;
  }

  function thumb(id, kind) {
    return 'https://i.ytimg.com/vi/' + id + '/' + (kind === 'short' ? 'oar2' : 'maxresdefault') + '.jpg';
  }

  var eagerBudget = { ep: 0, short: 0 };
  function loadingAttr(kind) {
    var limit = kind === 'short' ? 8 : 6;
    if (eagerBudget[kind] < limit) { eagerBudget[kind]++; return 'eager'; }
    return 'lazy';
  }

  /* ---------- unlock state ---------- */
  var memUnlocked = false;
  function isUnlocked() {
    if (memUnlocked) return true;
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function setUnlocked() {
    memUnlocked = true;
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked: session only */ }
  }

  /* ---------- teaser (locked preview) ---------- */
  function buildTeaser() {
    var picks = [];
    CONTENT.series.forEach(function (s) {
      s.episodes.slice(0, 3).forEach(function (v) { picks.push({ id: v.id, kind: 'ep' }); });
    });
    CONTENT.shorts.slice(0, 4).forEach(function (v) { picks.push({ id: v.id, kind: 'short' }); });
    picks = picks.slice(0, 8);
    el.teaserGrid.innerHTML = picks.map(function (p) {
      return '<div class="t-card"><img loading="lazy" alt="" src="' + thumb(p.id, p.kind) + '"></div>';
    }).join('');
  }

  /* ---------- cards ---------- */
  function episodeCard(v) {
    return '' +
      '<article class="card">' +
        '<button class="card-thumb" type="button" data-id="' + v.id + '" data-kind="ep" data-title="' + esc(clean(v.title)) + '">' +
          '<img loading="' + loadingAttr('ep') + '" decoding="async" alt="" src="' + thumb(v.id, 'ep') + '" data-fb="' + v.id + '">' +
          '<span class="ep-tag">الحلقة ' + v.ep + '</span>' +
          '<span class="dur">' + v.dur + '</span>' +
          '<span class="play">' + PLAY_SVG + '</span>' +
        '</button>' +
        '<h3 class="card-title">' + esc(clean(stripSeries(v.title))) + '</h3>' +
        '<p class="card-meta">' + (v.views ? esc(v.views) + ' مشاهدة · ' : '') + esc(v.ago) + '</p>' +
      '</article>';
  }

  function featureCard(t) {
    return '' +
      '<article class="card feature">' +
        '<button class="card-thumb" type="button" data-id="' + t.id + '" data-kind="ep" data-title="' + esc(clean(t.title)) + '">' +
          '<img loading="eager" decoding="async" alt="" src="' + thumb(t.id, 'ep') + '" data-fb="' + t.id + '">' +
          '<span class="dur">' + t.dur + '</span>' +
          '<span class="play">' + PLAY_SVG + '</span>' +
        '</button>' +
        '<div class="feature-body">' +
          '<span class="feature-kicker">إعلان السلسلة</span>' +
          '<h3 class="feature-title">' + esc(clean(t.title)) + '</h3>' +
          '<p class="feature-desc">سلسلة وثائقية عن أسرار العقل البشري: الذاكرة، والأحلام، والنسيان — بالعلم ومن غير خرافات. ابدأ من هنا.</p>' +
          '<p class="card-meta">' + (t.views ? esc(t.views) + ' مشاهدة · ' : '') + esc(t.ago) + ' · ' + t.dur + '</p>' +
        '</div>' +
      '</article>';
  }

  function shortsCard(v) {
    return '' +
      '<article class="s-card">' +
        '<button class="s-thumb" type="button" data-id="' + v.id + '" data-kind="short" data-title="' + esc(clean(v.title)) + '">' +
          '<img loading="' + loadingAttr('short') + '" decoding="async" alt="" src="' + thumb(v.id, 'short') + '" data-fb="' + v.id + '">' +
          '<span class="play">' + PLAY_SVG + '</span>' +
        '</button>' +
        '<h3 class="s-title">' + esc(clean(v.title)) + '</h3>' +
      '</article>';
  }

  /* ---------- library ---------- */
  function buildLibrary() {
    var html = '';
    if (CONTENT.trailers.length) html += featureCard(CONTENT.trailers[0]);
    CONTENT.series.forEach(function (s) {
      html += '<div class="series-block">' +
        '<div class="series-head"><h2>' + esc(s.name) + '</h2><span>' + s.episodes.length + ' حلقات</span></div>' +
        '<div class="eps-grid">' + s.episodes.map(episodeCard).join('') + '</div>' +
      '</div>';
    });
    el.seriesWrap.innerHTML = html;
    el.shortsGrid.innerHTML = CONTENT.shorts.map(shortsCard).join('');

    Array.prototype.forEach.call(document.querySelectorAll('img[data-fb]'), function (img) {
      img.addEventListener('error', function handler() {
        img.removeEventListener('error', handler);
        var id = img.getAttribute('data-fb');
        var short = !!img.closest('[data-kind="short"]');
        img.src = 'https://i.ytimg.com/vi/' + id + '/' + (short ? 'hqdefault' : 'mqdefault') + '.jpg';
      });
    });
  }

  /* ---------- render ---------- */
  function render() {
    var unlocked = isUnlocked();
    el.gate.hidden = unlocked;
    el.teaser.hidden = unlocked;
    el.library.hidden = !unlocked;
    el.headNav.hidden = !unlocked;
    if (unlocked) {
      el.headCta.textContent = 'اشترك في يوتيوب';
      el.headCta.href = YT_CHANNEL;
      el.headCta.target = '_blank';
      el.headCta.rel = 'noopener';
    } else {
      el.headCta.textContent = 'اشترك';
      el.headCta.href = '#gate';
      el.headCta.removeAttribute('target');
      el.headCta.removeAttribute('rel');
    }
  }

  function unlock() {
    setUnlocked();
    render();
    var y = el.library.getBoundingClientRect().top + window.pageYOffset - 64;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  /* ---------- tabs ---------- */
  function setTab(name) {
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-tab') === name);
    });
    document.getElementById('panel-episodes').hidden = name !== 'episodes';
    document.getElementById('panel-shorts').hidden = name !== 'shorts';
    el.libCount.textContent = name === 'episodes'
      ? episodeCount + ' حلقات طويلة' + (CONTENT.trailers.length ? ' + إعلان السلسلة' : '')
      : CONTENT.shorts.length + ' شورت';
  }

  /* ---------- player ---------- */
  function openPlayer(id, kind, title) {
    var vertical = kind === 'short';
    el.playerFrame.className = 'player-frame' + (vertical ? ' is-vertical' : '');
    el.playerFrame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + esc(title) +
      '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
    el.playerTitle.textContent = title;
    el.playerLink.href = (vertical ? 'https://www.youtube.com/shorts/' : 'https://www.youtube.com/watch?v=') + id;
    el.player.hidden = false;
    document.body.style.overflow = 'hidden';
    el.playerClose.focus();
  }

  function closePlayer() {
    el.player.hidden = true;
    el.playerFrame.innerHTML = '';
    document.body.style.overflow = '';
  }

  /* ---------- events ---------- */
  el.subscribeBtn.addEventListener('click', unlock);

  document.addEventListener('click', function (e) {
    var card = e.target.closest('[data-id]');
    if (card) {
      openPlayer(card.getAttribute('data-id'), card.getAttribute('data-kind'), card.getAttribute('data-title'));
      return;
    }
    if (e.target.closest('[data-close]') || e.target.closest('#playerClose')) closePlayer();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !el.player.hidden) closePlayer();
  });

  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
    t.addEventListener('click', function () { setTab(t.getAttribute('data-tab')); });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (a) {
    a.addEventListener('click', function () { setTab(a.getAttribute('data-nav')); });
  });

  window.addEventListener('scroll', function () {
    el.head.classList.toggle('is-scrolled', window.pageYOffset > 8);
  }, { passive: true });

  buildTeaser();
  buildLibrary();
  render();
  setTab('episodes');
})();
