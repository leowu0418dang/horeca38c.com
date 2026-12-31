/* 38C Displays HoReCa — vanilla JS, zero dependencies */
(function(){
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile menu */
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if(btn && nav){
    btn.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ nav.classList.remove('open'); btn.setAttribute('aria-expanded','false'); });
    });
  }

  /* active nav */
  var path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav a').forEach(function(a){
    var href = (a.getAttribute('href') || '').toLowerCase();
    if(href === path || (path === 'index.html' && href === 'index.html')) a.classList.add('active');
  });

  /* scroll reveal */
  var els = document.querySelectorAll('.reveal');
  if(reduced || !('IntersectionObserver' in window)){
    els.forEach(function(e){ e.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    },{threshold:.08,rootMargin:'0px 0px -30px 0px'});
    els.forEach(function(e){ io.observe(e); });
  }

  /* category filters */
  document.querySelectorAll('[data-filter-group]').forEach(function(group){
    var name = group.getAttribute('data-filter-group');
    var items = document.querySelectorAll('[data-filter-item="' + name + '"]');
    group.querySelectorAll('.filter').forEach(function(b){
      b.addEventListener('click', function(){
        group.querySelectorAll('.filter').forEach(function(x){ x.classList.remove('active'); });
        b.classList.add('active');
        var val = b.getAttribute('data-filter');
        items.forEach(function(it){
          var cats = (it.getAttribute('data-cat') || '').split(' ');
          it.classList.toggle('hidden', val !== 'all' && cats.indexOf(val) === -1);
        });
      });
    });
  });

  /* spec tabs */
  document.querySelectorAll('[data-tabgroup]').forEach(function(g){
    var tabs = g.querySelectorAll('.tab-btn');
    var panels = document.querySelectorAll('[data-tabpanel="' + g.getAttribute('data-tabgroup') + '"]');
    tabs.forEach(function(t){
      t.addEventListener('click', function(){
        tabs.forEach(function(x){ x.classList.remove('active'); });
        t.classList.add('active');
        var id = t.getAttribute('data-tab');
        panels.forEach(function(p){ p.classList.toggle('hidden', p.getAttribute('data-tabpanel') !== id); });
      });
    });
  });

  /* lightbox for case / product photos */
  var lb = document.getElementById('lightbox');
  if(lb){
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.lb-cap');
    document.querySelectorAll('[data-zoom]').forEach(function(el){
      el.addEventListener('click', function(){
        var img = el.querySelector('img');
        lbImg.src = img.getAttribute('src');
        lbImg.alt = img.alt || '';
        lbCap.textContent = el.getAttribute('data-zoom') || img.alt || '';
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });
    function close(){ lb.classList.remove('open'); document.body.style.overflow = ''; }
    lb.querySelector('button').addEventListener('click', close);
    lb.addEventListener('click', function(e){ if(e.target === lb) close(); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && lb.classList.contains('open')) close(); });
  }

  /* ROI calculator */
  var calc = document.getElementById('roi-calc');
  if(calc){
    var units = document.getElementById('r-units');
    var price = document.getElementById('r-price');
    var rent = document.getElementById('r-rent');
    var save = document.getElementById('r-save');
    function euro(n){ return '€' + Math.round(n).toLocaleString('en-US'); }
    function update(){
      var u = +units.value, p = +price.value, m = +rent.value, s = +save.value;
      var annual = u * (s + m * 12);
      var monthly = annual / 12;
      var capex = u * p;
      var payback = monthly > 0 ? capex / monthly : 0;
      var net2 = annual * 2 - capex;
      document.getElementById('o-units').textContent = u;
      document.getElementById('o-price').textContent = euro(p);
      document.getElementById('o-rent').textContent = euro(m);
      document.getElementById('o-save').textContent = euro(s);
      document.getElementById('o-annual').textContent = euro(annual);
      document.getElementById('o-payback').textContent = payback > 0 ? payback.toFixed(1) + ' mo' : '—';
      document.getElementById('o-net2').textContent = euro(net2);
      document.getElementById('o-capex').textContent = euro(capex);
      var max = Math.max(capex, annual * 2, 1);
      var sets = [
        ['b-capex', capex],
        ['b-6', monthly * 6],
        ['b-12', annual],
        ['b-24', annual * 2]
      ];
      sets.forEach(function(pair){
        var el = document.getElementById(pair[0]);
        if(el) el.style.width = Math.min(100, pair[1] / max * 100).toFixed(1) + '%';
      });
      document.getElementById('v-capex').textContent = euro(capex);
      document.getElementById('v-6').textContent = euro(monthly * 6);
      document.getElementById('v-12').textContent = euro(annual);
      document.getElementById('v-24').textContent = euro(annual * 2);
    }
    [units,price,rent,save].forEach(function(i){ i.addEventListener('input', update); });
    update();
  }
})();
