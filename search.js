(function(){
  var idx = window.SEARCH_INDEX || [];
  var input = document.getElementById('search');
  var box = document.getElementById('results');
  var btn = document.getElementById('menuBtn');
  var side = document.getElementById('sidebar');
  if (btn) btn.addEventListener('click', function(){
    var open = side.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  function escapeHtml(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function snippet(text, q){
    var i = text.toLowerCase().indexOf(q);
    var start = Math.max(0, i - 50), end = Math.min(text.length, i + q.length + 90);
    var s = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    var e = escapeHtml(s);
    if (i >= 0) {
      var re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig');
      e = e.replace(re, function(m){return '<mark>' + m + '</mark>';});
    }
    return e;
  }
  function run(){
    var q = input.value.trim().toLowerCase();
    if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    var terms = q.split(/\s+/);
    var hits = [];
    idx.forEach(function(e){
      var hay = (e.x + ' ' + e.h + ' ' + e.t).toLowerCase();
      var ok = terms.every(function(t){ return hay.indexOf(t) >= 0; });
      if (ok) {
        var score = (e.h.toLowerCase().indexOf(q) >= 0 ? 2 : 0) + (e.x.toLowerCase().indexOf(q) >= 0 ? 1 : 0);
        hits.push({e:e, s:score});
      }
    });
    hits.sort(function(a,b){return b.s - a.s;});
    if (!hits.length) { box.innerHTML = '<div class="none">No matches.</div>'; box.hidden = false; return; }
    box.innerHTML = hits.slice(0, 40).map(function(h){
      var e = h.e;
      var href = e.p + (e.a ? '#' + e.a : '');
      var where = e.t + (e.h && e.h !== e.t ? ' › ' + e.h : '');
      return '<a href="' + href + '"><span class="rt">' + escapeHtml(where) + '</span><span class="rx">' + snippet(e.x, terms[0]) + '</span></a>';
    }).join('') + (hits.length > 40 ? '<div class="none">' + (hits.length - 40) + ' more results. Narrow your search.</div>' : '');
    box.hidden = false;
  }
  input.addEventListener('input', run);
  input.addEventListener('focus', run);
  document.addEventListener('click', function(ev){
    if (!box.contains(ev.target) && ev.target !== input) box.hidden = true;
  });
  input.addEventListener('keydown', function(ev){ if (ev.key === 'Escape') { box.hidden = true; input.blur(); } });
  var tabs = document.querySelectorAll('.phasetab');
  if (tabs.length) {
    function applyPhase(phase){
      tabs.forEach(function(tab){
        tab.setAttribute('aria-pressed', tab.getAttribute('data-phase') === phase ? 'true' : 'false');
      });
      document.querySelectorAll('[data-phase]').forEach(function(el){
        if (el.classList.contains('phasetab')) return;
        var match = phase === 'all' || el.getAttribute('data-phase') === phase;
        el.hidden = !match;
      });
    }
    tabs.forEach(function(tab){
      tab.addEventListener('click', function(){ applyPhase(tab.getAttribute('data-phase')); });
    });
    applyPhase('all');
  }
})();
