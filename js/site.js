(function() {
  var d = document,
    $ = function(s, r) {
      return (r || d).querySelector(s)
    },
    $$ = function(s, r) {
      return [].slice.call((r || d).querySelectorAll(s))
    };
  var siteRoot = new URL('../', d.currentScript.src);
  var EP = 'PASTE_APPS_SCRIPT_URL_HERE',
    MAX = 3;

  function scr() {
    var y = scrollY,
      h = d.documentElement.scrollHeight - innerHeight;
    $('.nav').classList.toggle('sc', y > 30);
    d.documentElement.style.setProperty('--sp', h > 0 ? y / h : 0);
    $$('.tl').forEach(function(t) {
      var r = t.getBoundingClientRect();
      t.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * .7 - r.top) / r.height)))
    })
  }
  addEventListener('scroll', scr, {
    passive: true
  });
  scr();
  var io = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target)
      }
    })
  }, {
    threshold: .12
  });
  $$('.rv').forEach(function(e) {
    io.observe(e)
  });
  var no = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      if (!e.isIntersecting) return;
      no.unobserve(e.target);
      var to = +e.target.dataset.to,
        t0 = performance.now();
      (function f(t) {
        var p = Math.min((t - t0) / 1300, 1);
        e.target.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(f)
      })(t0)
    })
  });
  $$('.num').forEach(function(e) {
    no.observe(e)
  });
  d.addEventListener('click', function(e) {
    if (e.target.closest('.burger')) {
      d.body.classList.toggle('m');
      e.target.closest('.burger').setAttribute('aria-expanded', d.body.classList.contains('m'))
    } else if (e.target.closest('.menu a')) d.body.classList.remove('m')
  });
  d.addEventListener('input', function(e) {
    var q = e.target.closest('.flt');
    if (!q) return;
    var v = q.value.toLowerCase();
    $$('[data-n]', q.closest('section')).forEach(function(c) {
      c.style.display = c.dataset.n.indexOf(v) > -1 ? '' : 'none'
    })
  });

  function cnt() {
    $$('.pick').forEach(function(p) {
      var c = $('.cnt', p.parentNode);
      if (c) c.textContent = $$('input:checked', p).length + ' of ' + MAX + ' selected'
    })
  }
  d.addEventListener('change', function(e) {
    var p = e.target.closest('.pick');
    if (!p) return;
    if ($$('input:checked', p).length > MAX) e.target.checked = false;
    cnt()
  });
  window.pickKey = function(k) {
    $$('.pick input').forEach(function(i) {
      i.checked = i.dataset.k === k
    });
    cnt()
  };
  var m = /[?&]product=([^&]+)/.exec(location.search);
  if (m) window.pickKey(decodeURIComponent(m[1]));
  d.addEventListener('submit', function(e) {
    var f = e.target.closest('form[data-f]');
    if (!f) return;
    e.preventDefault();
    var ms = $('.msg', f),
      sh = function(t) {
        ms.textContent = t;
        ms.style.display = 'block'
      };
    if ($('.hp', f).value) return;
    var bad = $$('[required]', f).some(function(i) {
      return i.type === 'checkbox' ? !i.checked : !i.value.trim()
    });
    if (bad || !/^\S+@\S+\.\S+$/.test(f.email.value)) return sh('Please complete the required fields with a valid email.');
    var s = $$('.pick input:checked', f).map(function(i) {
      return i.value
    });
    if (f.dataset.f === 'sample' && !s.length) return sh('Select at least one sample.');
    if (window.PREVIEW) {
      f.innerHTML = '<p class="ok">Thank you. On the live site this reaches the Capesy team and you receive a confirmation. Nothing is sent from this preview.</p>';
      return
    }
    if (EP.indexOf('PASTE') === 0) return sh('This form is not connected yet.');
    var b = new URLSearchParams(new FormData(f));
    b.delete('website');
    b.set('samples', s.join('; '));
    b.set('type', f.dataset.f);
    fetch(EP, {
      method: 'POST',
      mode: 'no-cors',
      body: b
    }).then(function() {
      location.href = new URL('thank-you/', siteRoot).href
    }).catch(function() {
      sh('Could not send. Please email capesynaturals@gmail.com.')
    })
  });
  $$('.nav .l a').forEach(function(a) {
    var h = a.getAttribute('href');
    if (h && h !== '/' && location.pathname.indexOf(h) === 0) {
      a.classList.add('on');
      a.setAttribute('aria-current', 'page')
    }
  });
  cnt()
})();
