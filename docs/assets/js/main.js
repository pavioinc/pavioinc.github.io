/* Pavio marketing site: mobile nav, the hero building scene, the contact form. No dependencies. */

(function () {
  'use strict';

  /* ---------- Mobile nav ---------- */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  /* ---------- Dashboard screenshots: scale the true-size replicas to the column ---------- */
  var shots = document.querySelectorAll('.webshot');
  if (shots.length) {
    var MIN = 0.58; // below this the text is unreadable, so the frame scrolls sideways instead
    var fit = function (shot) {
      var view = shot.querySelector('.ws-view');
      var w = parseFloat(shot.style.getPropertyValue('--w'));
      if (!view || !w) return;
      shot.style.setProperty('--k', String(Math.max(MIN, Math.min(1, view.clientWidth / w))));
    };
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function (entries) { entries.forEach(function (e) { fit(e.target.closest('.webshot')); }); });
      shots.forEach(function (s) { fit(s); ro.observe(s.querySelector('.ws-view')); });
    } else {
      shots.forEach(fit);
      window.addEventListener('resize', function () { shots.forEach(fit); });
    }
  }

  /* ---------- Hero scene: rent arrives, windows light up ---------- */
  var building = document.getElementById('building');
  if (building) initScene(building);

  function initScene(building) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fmt = function (n) { return '₹' + n.toLocaleString('en-IN'); };

    function rng(seed) {
      return function () {
        seed = (seed + 0x6D2B79F5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    // Sample data only. Nothing here is a real property.
    var MODES = {
      hostel: {
        name: 'Sample PG: 30 rooms, one month',
        unit: 'Room',
        blocks: [{ cols: 6, rows: 5, w: '86%', h: '82%', prefix: '' }],
        amounts: [5500, 6500, 7500],
        via: ['UPI', 'UPI', 'a card', 'cash at the desk'],
        due: 'rent due this month',
        lateNote: 'A reminder goes out on WhatsApp.',
        seed: 7
      },
      society: {
        name: 'Sample society: 56 flats, one month',
        unit: 'Flat',
        blocks: [
          { cols: 4, rows: 8, w: '42%', h: '100%', prefix: 'A-' },
          { cols: 4, rows: 6, w: '42%', h: '78%', prefix: 'B-' }
        ],
        amounts: [2400, 3200, 4200],
        via: ['UPI', 'UPI', 'bank transfer', 'UPI'],
        due: 'maintenance due this month',
        lateNote: 'It shows on the flat\'s dues page.',
        seed: 21
      }
    };

    var el = {
      name: document.getElementById('sceneName'),
      collected: document.getElementById('sceneCollected'),
      due: document.getElementById('sceneDue'),
      event: document.getElementById('sceneEvent'),
      buttons: document.querySelectorAll('[data-mode]')
    };

    var timers = [];
    var current = null;
    var idleText = 'Hover or tap a window to see who it is.';

    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function build(modeKey) {
      clearTimers();
      var mode = MODES[modeKey];
      var rand = rng(mode.seed);
      building.textContent = '';
      var wins = [];

      mode.blocks.forEach(function (b) {
        var block = document.createElement('div');
        block.className = 'block';
        block.style.setProperty('--cols', b.cols);
        block.style.setProperty('--rows', b.rows);
        block.style.width = b.w;
        block.style.height = b.h;
        for (var r = 0; r < b.rows; r++) {
          for (var c = 0; c < b.cols; c++) {
            var floor = b.rows - r;
            var n = rand();
            var final = n < 0.68 ? 'paid' : n < 0.80 ? 'due' : n < 0.88 ? 'overdue' : 'vacant';
            var amount = mode.amounts[Math.floor(rand() * mode.amounts.length)];
            var via = mode.via[Math.floor(rand() * mode.via.length)];
            var w = document.createElement('div');
            w.className = 'win';
            w.dataset.s = final === 'paid' ? 'due' : final;
            w.dataset.final = final;
            w.dataset.label = mode.unit + ' ' + b.prefix + (floor * 100 + c + 1);
            w.dataset.amount = amount;
            w.dataset.via = via;
            block.appendChild(w);
            wins.push(w);
          }
        }
        building.appendChild(block);
      });

      var totalDue = 0, overdue = 0, paid = [];
      wins.forEach(function (w) {
        if (w.dataset.final === 'vacant') return;
        totalDue += +w.dataset.amount;
        if (w.dataset.final === 'overdue') overdue += 1;
        if (w.dataset.final === 'paid') paid.push(w);
      });

      // shuffle so payments land scattered, like real life
      for (var i = paid.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = paid[i]; paid[i] = paid[j]; paid[j] = tmp;
      }

      current = { mode: mode, wins: wins, totalDue: totalDue, overdue: overdue, paid: paid, collected: 0 };
      el.name.textContent = mode.name;
      el.due.textContent = 'of ' + fmt(totalDue) + ' ' + mode.due + ', ' + overdue + ' overdue';
      el.collected.textContent = fmt(0);
      el.event.textContent = '';

      var total = 0;
      paid.forEach(function (w) { total += +w.dataset.amount; });

      if (reduce) {
        paid.forEach(function (w) { w.dataset.s = 'paid'; });
        current.collected = total;
        el.collected.textContent = fmt(total);
        el.event.textContent = idleText;
        return;
      }

      var step = Math.min(110, 3200 / Math.max(paid.length, 1));
      paid.forEach(function (w, idx) {
        timers.push(setTimeout(function () {
          w.dataset.s = 'paid';
          current.collected += +w.dataset.amount;
          el.collected.textContent = fmt(current.collected);
          el.event.textContent = w.dataset.label + ' paid ' + fmt(+w.dataset.amount) + ' by ' + w.dataset.via + '.';
          if (idx === paid.length - 1) {
            timers.push(setTimeout(function () { el.event.textContent = idleText; }, 1600));
          }
        }, 500 + idx * step));
      });
    }

    function describe(w) {
      var s = w.dataset.s;
      var amt = fmt(+w.dataset.amount);
      if (s === 'paid') return w.dataset.label + ' paid ' + amt + ' by ' + w.dataset.via + '.';
      if (s === 'overdue') return w.dataset.label + ' is overdue: ' + amt + '. ' + current.mode.lateNote;
      if (s === 'vacant') return w.dataset.label + ' is empty.';
      return w.dataset.label + ' owes ' + amt + ' and has not paid yet.';
    }

    building.addEventListener('pointerover', function (e) {
      var w = e.target.closest('.win');
      if (w) el.event.textContent = describe(w);
    });
    building.addEventListener('pointerleave', function () { el.event.textContent = idleText; });
    building.addEventListener('click', function (e) {
      var w = e.target.closest('.win');
      if (w) el.event.textContent = describe(w);
    });

    el.buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        el.buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        build(btn.dataset.mode);
      });
    });

    build('hostel');
  }

  /* ---------- Contact form: opens the visitor's email app, nothing is sent from the page ---------- */
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var kind = d.get('kind');
      var lines = [
        'Name: ' + d.get('name'),
        'Phone or email: ' + d.get('reach'),
        'I run: ' + kind,
        'Size (beds or flats): ' + (d.get('size') || 'not given'),
        '',
        'What I would like to sort out first:',
        d.get('message') || '(not written)'
      ];
      var subject = 'Early access: ' + kind;
      window.location.href = 'mailto:hello@pavio.tech?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));
    });
  }
})();
