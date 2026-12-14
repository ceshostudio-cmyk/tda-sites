/* Agent site: quizzes, live listings, market snapshot, lead forms. No dependencies. */
(function () {
  'use strict';
  var S = window.SITE || { agent: {}, neighborhoods: [], budgets: [], areas: [] };
  var A = S.agent;
  var WE = A.voice === 'I' ? { we: 'I', us: 'me', our: 'my' } : { we: 'we', us: 'us', our: 'our' };
  var TIMES_SELL = ['0–3 months', '3–6 months', '6–12 months', '12+ months', 'Just curious'];
  var TIMES_BUY = ['0–3 months', '3–6 months', '6–12 months', 'Just exploring'];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function usd(n) { return n ? '$' + Math.round(n).toLocaleString('en-US') : ''; }
  function short(n) {
    if (!n) return '';
    return n >= 1e6 ? '$' + (Math.round(n / 1e4) / 100).toString().replace(/\.?0+$/, '') + 'M' : '$' + Math.round(n / 1e3) + 'K';
  }
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function callLink(label) {
    return A.bookingUrl
      ? '<a class="btn" href="' + esc(A.bookingUrl) + '" target="_blank" rel="noopener">' + esc(label) + '</a>'
      : '<a class="btn" href="tel:' + esc(A.phoneE164) + '">Call ' + esc(A.phone) + '</a>';
  }
  function textLink() { return A.textOk ? '<a class="btn btn-line" href="sms:' + esc(A.phoneE164) + '">Text ' + esc(A.phone) + '</a>' : ''; }

  /* ---------------- quizzes ---------------- */

  function choice(key, title, options, note) { return { type: 'choice', key: key, title: title, options: options, note: note }; }

  var QUIZZES = {
    seller: {
      steps: [
        { type: 'fields', title: "Where's the home?", note: 'The ZIP code is used to pull recent sales near you.',
          fields: [
            { name: 'address', label: 'Street address', auto: 'street-address', optional: true },
            { name: 'zip', label: 'ZIP code', auto: 'postal-code', pattern: '\\d{5}', inputmode: 'numeric', error: 'Enter a 5-digit ZIP code.' },
          ] },
        choice('type', 'What kind of home is it?', ['Single-family', 'Townhome', 'Condo', 'Other']),
        choice('timeline', 'When are you thinking of selling?', TIMES_SELL),
        choice('reason', "What's behind the move?", ['Need more space', 'Downsizing', 'Relocating', 'Investment or other']),
      ],
      gateTitle: 'Where should ' + WE.we + ' send your results?',
      result: sellerResult,
    },
    match: {
      steps: [
        choice('budget', "What's your budget?", S.budgets.map(function (b) { return b.label; })),
        choice('priority', 'What matters most?', ['Top-rated schools', 'A newer home', 'Parks and trails', 'The most home for the money']),
        choice('area', 'Where do you want to live?', S.areas.map(function (a) { return a.label; }).concat(['Not sure yet'])),
        choice('timeline', 'When do you want to move?', TIMES_BUY),
      ],
      gateTitle: 'Where should ' + WE.we + ' send homes in your match?',
      beforeGate: function (ans) { var r = rankHoods(ans); ans.result = r[0] ? r[0].hood.name : ''; },
      result: matchResult,
    },
    ready: {
      steps: [
        choice('lender', 'Have you talked to a lender?', ['Pre-approved', 'Prequalified', 'Not yet']),
        choice('down', "How's your down payment?", ['Saved enough', 'Partly saved', 'Just starting', 'Not sure how much I need']),
        choice('credit', 'How would you describe your credit?', ['Good to excellent', 'Fair', 'Not sure']),
        choice('timeline', 'When would you like to buy?', TIMES_BUY),
      ],
      gateTitle: 'Where should ' + WE.we + ' send your checklist?',
      result: readyResult,
    },
  };

  function Quiz(root, id) {
    this.root = root; this.id = id; this.def = QUIZZES[id];
    this.step = 0; this.ans = {}; this.contact = {};
    this.total = this.def.steps.length + 1; // + contact step
    root.classList.add('quiz');
    this.render(false);
  }
  Quiz.prototype.render = function (focus) {
    var q = this, d = q.def, html = '';
    var onGate = q.step === d.steps.length, onResult = q.step > d.steps.length;
    if (!onResult) {
      html += '<div class="q-progress" aria-hidden="true">';
      for (var i = 0; i < q.total; i++) html += '<span class="' + (i <= q.step ? 'on' : '') + '"></span>';
      html += '</div><p class="q-count">Question ' + (q.step + 1) + ' of ' + q.total + '</p>';
    }
    if (onResult) {
      html += '<div class="q-result" data-result></div>';
    } else if (onGate) {
      html += '<form class="q-gate" novalidate>'
        + '<h3 class="q-h" tabindex="-1">' + esc(d.gateTitle) + '</h3>'
        + '<label>First name<input name="name" autocomplete="given-name" required value="' + esc(q.contact.name || '') + '"></label>'
        + '<label>Email<input name="email" type="email" autocomplete="email" value="' + esc(q.contact.email || '') + '"></label>'
        + '<label><span>Mobile <span class="opt">(optional, for a quick text)</span></span><input name="phone" type="tel" autocomplete="tel" value="' + esc(q.contact.phone || '') + '"></label>'
        + ((S.languages || []).length ? '<label><span>Second language <span class="opt">(optional)</span></span><select name="language"><option value="">None</option>' + S.languages.map(function (l) {
            return '<option' + (q.contact.language === l ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select></label>' : '')
        + '<input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">'
        + '<p class="q-consent">By sending, you agree that ' + esc(A.name) + ' may contact you by email, phone or text about your request. Reply STOP to opt out of texts. <a href="/privacy/">Privacy policy</a></p>'
        + '<p class="form-msg" role="alert"></p>'
        + '<div class="q-nav"><button type="button" class="q-back">Back</button>'
        + '<span><button type="button" class="q-skip">Skip and show my result</button> <button type="submit" class="btn">Show my result</button></span></div>'
        + '</form>';
    } else {
      var s = d.steps[q.step];
      html += '<h3 class="q-h" tabindex="-1">' + esc(s.title) + '</h3>';
      if (s.type === 'fields') {
        html += '<form class="q-fields" novalidate>' + s.fields.map(function (f) {
          return '<label><span>' + esc(f.label) + (f.optional ? ' <span class="opt">(optional)</span>' : '') + '</span>'
            + '<input name="' + f.name + '" autocomplete="' + (f.auto || 'off') + '"' + (f.inputmode ? ' inputmode="' + f.inputmode + '"' : '')
            + (f.pattern ? ' pattern="' + f.pattern + '"' : '') + (f.optional ? '' : ' required') + ' value="' + esc(q.ans[f.name] || '') + '"></label>';
        }).join('') + (s.note ? '<p class="q-note">' + esc(s.note) + '</p>' : '')
          + '<p class="form-msg" role="alert"></p>'
          + '<div class="q-nav">' + (q.step ? '<button type="button" class="q-back">Back</button>' : '<span></span>') + '<button type="submit" class="btn">Next</button></div></form>';
      } else {
        html += '<div class="q-opts">' + s.options.map(function (o) {
          return '<button type="button" class="q-opt" aria-pressed="' + (q.ans[s.key] === o) + '" data-v="' + esc(o) + '">' + esc(o) + '</button>';
        }).join('') + '</div><div class="q-nav">' + (q.step ? '<button type="button" class="q-back">Back</button>' : '<span></span>') + '</div>';
      }
    }
    q.root.innerHTML = html;
    q.bind();
    if (onResult) d.result.call(q, $('[data-result]', q.root));
    if (focus) { var h = $('.q-h', q.root); if (h) h.focus({ preventScroll: false }); }
  };
  Quiz.prototype.go = function (n) { this.step = n; this.render(true); };
  Quiz.prototype.toGate = function () { if (this.def.beforeGate) this.def.beforeGate(this.ans); this.go(this.def.steps.length); };
  Quiz.prototype.next = function () { if (this.step + 1 === this.def.steps.length) this.toGate(); else this.go(this.step + 1); };
  Quiz.prototype.bind = function () {
    var q = this, d = q.def;
    var back = $('.q-back', q.root);
    if (back) back.addEventListener('click', function () { q.go(q.step - 1); });
    $$('.q-opt', q.root).forEach(function (b) {
      b.addEventListener('click', function () {
        q.ans[d.steps[q.step].key] = b.dataset.v;
        $$('.q-opt', q.root).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        setTimeout(function () { q.next(); }, reduce ? 0 : 160);
      });
    });
    var ff = $('.q-fields', q.root);
    if (ff) ff.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('input', ff).filter(function (i) { return !i.checkValidity(); })[0];
      if (bad) {
        var f = d.steps[q.step].fields.filter(function (x) { return x.name === bad.name; })[0];
        $('.form-msg', ff).textContent = (f && f.error) || 'Fill in this field.';
        bad.setAttribute('aria-invalid', 'true'); bad.focus(); return;
      }
      $$('input', ff).forEach(function (i) { q.ans[i.name] = i.value.trim(); });
      q.next();
    });
    var gate = $('.q-gate', q.root);
    if (gate) {
      $('.q-skip', gate).addEventListener('click', function () { q.saved = false; q.go(q.step + 1); });
      gate.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = $('.form-msg', gate), btn = $('button[type=submit]', gate);
        var v = { name: gate.name.value.trim(), email: gate.email.value.trim(), phone: gate.phone.value.trim(), language: gate.language ? gate.language.value : '', company: gate.company.value };
        q.contact = v;
        if (!v.name) { msg.textContent = 'Add your first name.'; gate.name.focus(); return; }
        if (!v.email && v.phone.replace(/\D/g, '').length < 10) { msg.textContent = 'Add an email or a mobile number so ' + WE.we + ' can send your result.'; gate.email.focus(); return; }
        if (v.email && !gate.email.checkValidity()) { msg.textContent = 'Check the email address.'; gate.email.focus(); return; }
        btn.disabled = true; btn.textContent = 'Sending…'; msg.textContent = '';
        sendLead(Object.assign({ quiz: q.id, answers: q.ans }, v)).then(function () {
          q.saved = true; q.go(q.step + 1);
        }).catch(function (err) {
          btn.disabled = false; btn.textContent = 'Show my result';
          msg.textContent = err.message + ' You can also skip and see your result now.';
        });
      });
    }
  };

  function sendLead(data) {
    data.page = location.pathname;
    return fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (b) {
          if (!r.ok) throw new Error(b.error || 'That didn’t go through. Call or text ' + A.phone + '.');
          return b;
        });
      }, function () { throw new Error('No connection. Check your internet and try again.'); });
  }

  function followUp(q) {
    if (!q.saved) return '';
    var how = q.contact.phone && A.textOk ? 'text you' : 'email you';
    return '<p class="q-sent">Sent. ' + (WE.we === 'I' ? 'I\u2019ll ' : 'We\u2019ll ') + how + ' shortly.</p>';
  }

  function sellerResult(box) {
    var q = this, t = q.ans.timeline;
    var title = 'Keeping an eye on your value', advice = 'No rush. Watch what sells near you each month so you can time it well.';
    if (t === '0–3 months') { title = 'Ready to sell soon'; advice = 'Next step: a 15-minute call to set a price and a prep plan.'; }
    else if (t === '3–6 months') { title = 'Planning a sale'; advice = 'A good window to prepare. Start with what to fix, what to skip and what nearby homes sold for.'; }
    else if (t === '6–12 months') { title = 'Planning ahead'; advice = 'You have time to get the most out of it. Small fixes made early pay off at listing time.'; }
    box.innerHTML = '<h3 class="q-h" tabindex="-1">' + esc(title) + '</h3>'
      + '<div class="q-figure" data-fig><p class="q-fig-label">Recent sales near ' + esc(q.ans.zip) + '</p><p class="q-fig-val">Loading…</p></div>'
      + '<p>' + esc(advice) + ' An exact value needs a walkthrough; these are nearby sales, not an appraisal of your home.</p>'
      + followUp(q)
      + '<div class="q-actions">' + callLink('Book a 15-minute pricing call') + textLink() + '</div>'
      + '<button type="button" class="q-restart">Start over</button>';
    box.querySelector('.q-restart').addEventListener('click', function () { q.ans = {}; q.saved = false; q.go(0); });
    var fig = $('[data-fig]', box);
    getJSON('/api/market?zip=' + encodeURIComponent(q.ans.zip)).then(function (m) {
      if (!m.configured || !m.sales) {
        fig.innerHTML = '<p class="q-fig-label">Recent sales near ' + esc(q.ans.zip) + '</p><p class="q-fig-sub">' + (m.configured ? 'No closed sales in this ZIP in the last 6 months. ' : '') + esc(WE.we === 'I' ? 'I' : 'We') + '’ll pull comparable sales for you.</p>';
        return;
      }
      fig.innerHTML = '<p class="q-fig-label">Homes in ' + esc(q.ans.zip) + ' sold for</p>'
        + '<p class="q-fig-val">' + (m.sales >= 4 ? short(m.low) + ' to ' + short(m.high) : short(m.median)) + '</p>'
        + '<p class="q-fig-sub">' + (m.sample ? 'Demo: sample MLS data, not your ZIP. ' : '') + (m.sales >= 4 ? 'Middle half of ' : 'Median of ') + m.sales + ' sales in the last 6 months'
        + (m.medianDays !== null ? ', ' + m.medianDays + ' median days on market' : '') + '. ' + esc(m.sampled || '') + '</p>';
    }).catch(function () {
      fig.innerHTML = '<p class="q-fig-label">Recent sales near ' + esc(q.ans.zip) + '</p><p class="q-fig-sub">Sales data didn’t load. ' + esc(WE.we === 'I' ? 'I' : 'We') + '’ll send comparable sales instead.</p>';
    });
  }

  var PRIORITY_TAG = { 'Top-rated schools': 'schools', 'A newer home': 'newer', 'Parks and trails': 'outdoors', 'The most home for the money': 'value' };
  var TAG_WHY = { schools: 'Highly rated schools', newer: 'Newer homes', outdoors: 'Parks and trails nearby', value: 'More home for the money' };
  function rankHoods(ans) {
    var b = S.budgets.filter(function (x) { return x.label === ans.budget; })[0];
    var area = S.areas.filter(function (x) { return x.label === ans.area; })[0];
    var tag = PRIORITY_TAG[ans.priority];
    return S.neighborhoods.map(function (h, i) {
      var pts = 0, why = [];
      if (b && h.medianPrice) {
        var max = b.max == null ? Infinity : b.max;
        if (h.medianPrice >= b.min && h.medianPrice <= max) { pts += 3; why.push('Median sale ' + short(h.medianPrice) + ' fits your budget'); }
        else if (h.medianPrice < b.min) { pts += 1; why.push('Median sale ' + short(h.medianPrice) + ', under your budget'); }
        else pts -= 3;
      }
      if (tag && h.match.tags.indexOf(tag) > -1) { pts += 2; why.push(TAG_WHY[tag]); }
      if (area && h.match.area === area.key) { pts += 2; why.push('In ' + area.label); }
      return { hood: h, pts: pts, why: why, i: i };
    }).sort(function (x, y) { return y.pts - x.pts || x.i - y.i; });
  }
  function matchResult(box) {
    var q = this, r = rankHoods(q.ans).filter(function (x) { return x.pts > 0; }).slice(0, 2);
    var item = function (x, first) {
      return '<li' + (first ? ' class="top"' : '') + '><a href="/neighborhoods/' + esc(x.hood.slug) + '/"><span class="m-name">' + esc(x.hood.name) + '</span><span class="m-city">' + esc(x.hood.city) + '</span></a>'
        + (x.why.length ? '<ul class="m-why">' + x.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    };
    box.innerHTML = '<h3 class="q-h" tabindex="-1">' + (r.length ? 'Your best match: ' + esc(r[0].hood.name) : 'Let’s talk it through') + '</h3>'
      + (r.length ? '<ol class="m-list">' + r.map(function (x, i) { return item(x, i === 0); }).join('') + '</ol>'
        + '<p class="q-note">Based on median sale prices and the facts in each guide. Prices vary a lot by home type and tract.</p>'
        : '<p>None of the neighborhoods ' + WE.we + ' cover fit that combination well. A quick call can find options nearby.</p>')
      + followUp(q)
      + '<div class="q-actions">' + (r.length ? '<a class="btn" href="/neighborhoods/' + esc(r[0].hood.slug) + '/">Open the ' + esc(r[0].hood.name) + ' guide</a>' : callLink('Talk it through')) + textLink() + '</div>'
      + '<button type="button" class="q-restart">Start over</button>';
    box.querySelector('.q-restart').addEventListener('click', function () { q.ans = {}; q.saved = false; q.go(0); });
  }

  function readiness(ans) {
    var p = 0;
    p += ans.lender === 'Pre-approved' ? 2 : ans.lender === 'Prequalified' ? 1 : 0;
    p += ans.down === 'Saved enough' ? 2 : ans.down === 'Partly saved' ? 1 : 0;
    p += ans.credit === 'Good to excellent' ? 2 : ans.credit === 'Fair' ? 1 : 0;
    return p >= 5 ? 'Ready' : p >= 3 ? 'Almost ready' : 'Not yet';
  }
  function readyResult(box) {
    var q = this, a = q.ans, v = readiness(a), list = [];
    if (a.lender !== 'Pre-approved') list.push('Get pre-approved. It shows what you can borrow and makes your offer stronger.');
    if (a.down !== 'Saved enough') list.push('Ask your lender what down payment your loan needs, and whether you qualify for first-time buyer programs.');
    if (a.credit !== 'Good to excellent') list.push('Check your free credit reports at annualcreditreport.com and dispute any errors before you apply.');
    list.push('Budget for closing costs and moving on top of the down payment.');
    if (v === 'Ready') list.push('List your must-haves so ' + WE.we + ' can set up a focused search.');
    var head = v === 'Ready' ? 'You’re ready to start touring' : v === 'Almost ready' ? 'You’re almost ready' : 'Not yet, and here’s the plan';
    box.innerHTML = '<h3 class="q-h" tabindex="-1">' + esc(head) + '</h3>'
      + '<p>Your next steps:</p><ol class="r-list">' + list.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>'
      + followUp(q)
      + '<div class="q-actions">' + callLink(v === 'Ready' ? 'Book a buyer consult' : 'Ask a question') + textLink() + '</div>'
      + '<button type="button" class="q-restart">Start over</button>';
    box.querySelector('.q-restart').addEventListener('click', function () { q.ans = {}; q.saved = false; q.go(0); });
  }

  // Inline quiz cards (hero) and the dialog for everything else.
  var inline = {};
  $$('[data-quiz-inline]').forEach(function (el) {
    var host = document.createElement('div');
    el.appendChild(host);
    inline[el.dataset.quizInline] = { card: el, quiz: new Quiz(host, el.dataset.quizInline) };
  });
  var dlg = $('#quiz-dialog');
  function openQuiz(id) {
    var here = inline[id];
    if (here) {
      here.card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      var h = $('.q-h, .q-opt, input', here.card); if (h) setTimeout(function () { h.focus({ preventScroll: true }); }, reduce ? 0 : 400);
      return;
    }
    var body = $('#quiz-dialog-body');
    body.innerHTML = '';
    var host = document.createElement('div'); body.appendChild(host);
    new Quiz(host, id);
    dlg.showModal();
    var h = $('.q-h', host); if (h) h.focus();
  }
  if (dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.hasAttribute('data-close')) dlg.close(); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-quiz]');
    if (!t) return;
    e.preventDefault();
    if (dlg && dlg.open) dlg.close();
    openQuiz(t.dataset.quiz);
  });

  /* ---------------- listings ---------------- */

  var SAMPLE = 'Demo: sample listings from the MLS sandbox, not real homes for sale. ';
  function soldWhen(d) {
    var t = d ? new Date(d) : null;
    return t && !isNaN(t) ? t.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
  }
  function card(h) {
    var specs = [h.beds && h.beds + ' bd', h.baths && h.baths + ' ba', h.sqft && Math.round(h.sqft).toLocaleString('en-US') + ' sq ft'].filter(Boolean).join(', ');
    var by = [h.agent, h.office].filter(Boolean).join(', ');
    return '<article class="card">'
      + '<div class="card-photo">' + (h.thumb ? '<img src="' + esc(h.thumb) + '" alt="" loading="lazy" onerror="this.remove()">' : '')
      + (h.sold ? '<span class="badge">Sold' + (soldWhen(h.soldDate) ? ' ' + soldWhen(h.soldDate) : '') + '</span>' : '') + '</div>'
      + '<p class="card-price">' + esc(usd(h.price) || 'Price on request') + '</p>'
      + '<h3 class="card-addr"><a href="/homes/' + encodeURIComponent(h.mls) + '">' + esc(h.address) + '</a></h3>'
      + '<p class="card-meta">' + esc([h.city, specs].filter(Boolean).join('. ')) + '</p>'
      + (by ? '<p class="card-by">Listing courtesy of ' + esc(by) + '</p>' : '')
      + '</article>';
  }
  function whenVisible(el, fn) {
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: '400px' });
    io.observe(el);
  }

  var search = $('#search');
  if (search) {
    var form = $('[data-search-form]', search), grid = $('[data-grid]', search), count = $('[data-count]', search), more = $('[data-more]', search), disc = $('[data-disc]', search);
    var st = { params: {}, page: 1 };
    var load = function (append) {
      if (!append) { grid.innerHTML = ''; count.textContent = 'Loading homes…'; }
      more.disabled = true;
      var p = new URLSearchParams(Object.assign({ mode: 'search', page: st.page }, st.params));
      getJSON('/api/listings?' + p).then(function (d) {
        if (!d.configured) { count.textContent = 'Live listings aren’t connected yet. Call ' + A.phone + ' and ' + WE.we + '’ll send homes that fit.'; more.hidden = true; return; }
        var list = d.listings || [];
        if (!list.length && !append) count.textContent = 'No homes match that search. Try a higher price or another area.';
        else { grid.insertAdjacentHTML('beforeend', list.map(card).join('')); count.textContent = (d.sample ? SAMPLE : '') + (d.count || list.length).toLocaleString('en-US') + ' homes for sale'; }
        more.hidden = !(d.numPages > st.page);
        disc.textContent = d.disclaimer || '';
      }).catch(function () {
        count.textContent = 'Listings didn’t load. Try again, or call ' + A.phone + '.'; more.hidden = true;
      }).then(function () { more.disabled = false; });
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      st = { params: {}, page: 1 };
      new FormData(form).forEach(function (v, k) { if (v) st.params[k] = v; });
      load(false);
    });
    more.addEventListener('click', function () { st.page += 1; load(true); });
    whenVisible(search, function () { load(false); });
  }

  $$('[data-team-sold]').forEach(function (sec) {
    whenVisible(sec, function () {
      getJSON('/api/listings?mode=sold').then(function (d) {
        var list = (d && d.configured && d.listings) || [];
        if (!list.length) return;
        $('[data-grid]', sec).innerHTML = list.slice(0, 8).map(card).join('');
        $('[data-disc]', sec).textContent = (d.sample ? SAMPLE : '') + (d.disclaimer || '');
        sec.hidden = false;
      }).catch(function () {});
    });
  });

  var soldPg = $('[data-sold-page]');
  if (soldPg) {
    var sg = $('[data-grid]', soldPg), sc = $('[data-count]', soldPg), sm = $('[data-more]', soldPg), sd = $('[data-disc]', soldPg), sp = 1;
    var loadSold = function () {
      sm.disabled = true;
      getJSON('/api/listings?mode=sold&per=24&page=' + sp).then(function (d) {
        var list = (d && d.configured && d.listings) || [];
        if (!list.length && sp === 1) {
          sc.innerHTML = 'Ask ' + WE.us + ' about recent sales near you: call <a href="tel:' + esc(A.phoneE164) + '">' + esc(A.phone) + '</a>.';
          sm.hidden = true; return;
        }
        sg.insertAdjacentHTML('beforeend', list.map(card).join(''));
        sc.textContent = (d.sample ? SAMPLE : '') + (d.count || list.length).toLocaleString('en-US') + ' recent sales from the MLS';
        sm.hidden = !(d.numPages > sp);
        sd.textContent = d.disclaimer || '';
      }).catch(function () {
        sc.textContent = 'Sold homes didn’t load. Try again, or call ' + A.phone + '.'; sm.hidden = true;
      }).then(function () { sm.disabled = false; });
    };
    sm.addEventListener('click', function () { sp += 1; loadSold(); });
    loadSold();
  }

  $$('[data-hood-listings]').forEach(function (sec) {
    var zips = sec.dataset.hoodListings;
    whenVisible(sec, function () {
      getJSON('/api/listings?mode=search&zip=' + encodeURIComponent(zips)).then(function (d) {
        var c = $('[data-count]', sec);
        if (!d.configured) { c.textContent = 'Live listings aren’t connected yet. Call ' + A.phone + ' for homes here.'; return; }
        var list = d.listings || [];
        c.textContent = (d.sample ? SAMPLE : '') + (list.length ? (d.count || list.length).toLocaleString('en-US') + ' homes for sale in ZIP ' + zips.split(',').join(', ') : 'No homes for sale here right now. Ask about coming-soon homes.');
        $('[data-grid]', sec).innerHTML = list.slice(0, 6).map(card).join('');
        $('[data-disc]', sec).textContent = d.disclaimer || '';
      }).catch(function () { $('[data-count]', sec).textContent = 'Listings didn’t load. Call ' + A.phone + '.'; });
    });
  });

  $$('[data-snapshot]').forEach(function (box) {
    getJSON('/api/market?zip=' + encodeURIComponent(box.dataset.snapshot)).then(function (m) {
      if (!m.configured || !m.sales) return;
      var figs = [
        ['Median sale', short(m.median)],
        m.sales >= 4 ? ['Middle half', short(m.low) + ' to ' + short(m.high)] : null,
        m.medianDays !== null ? ['Median days on market', String(m.medianDays)] : null,
        m.saleToList !== null ? ['Sale-to-list', m.saleToList + '%'] : null,
        m.active !== null ? ['For sale now', String(m.active)] : null,
      ].filter(Boolean);
      $('[data-figs]', box).innerHTML = figs.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('');
      $('[data-src]', box).textContent = (m.sample ? 'Demo: sample MLS data, not this neighborhood. ' : '') + m.sales + ' closed sales from the MLS. ' + (m.sampled || '');
      $('[data-live]', box).hidden = false;
    }).catch(function () {});
  });

  /* ---------------- market report signup ---------------- */

  $$('form[data-lead]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('.form-msg', f), btn = $('button[type=submit]', f);
      if (!f.email.checkValidity()) { msg.textContent = 'Enter a valid email address.'; f.email.focus(); return; }
      btn.disabled = true; msg.textContent = 'Sending…';
      sendLead({ quiz: f.dataset.lead, email: f.email.value.trim(), company: f.company.value, answers: { signup: f.dataset.source } })
        .then(function () { msg.textContent = 'You’re on the list for the monthly report.'; f.email.value = ''; })
        .catch(function (err) { msg.textContent = err.message; })
        .then(function () { btn.disabled = false; });
    });
  });
})();
