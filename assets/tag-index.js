(function(){
  'use strict';
  function el(id){ return document.getElementById(id); }
  function setStatus(msg){ var s = el('tag-index-status'); if(s) s.textContent = msg; }
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;', "'":"&#39;"}[m]; }); }

  function renderTags(tags){
    var wrap = el('tag-list');
    if(!wrap) return;
    wrap.innerHTML = '';
    var keys = Object.keys(tags);
    if(keys.length === 0){ wrap.innerHTML = '<div class="fallback">尚無標籤。</div>'; return; }
    // sort by count desc, then name
    keys.sort(function(a,b){ var d = tags[b] - tags[a]; if(d !== 0) return d; return a.localeCompare(b); });
    var ul = document.createElement('ul');
    ul.className = 'tag-index-ul';
    keys.forEach(function(t){
      var li = document.createElement('li');
      li.className = 'tag-index-item';
      var a = document.createElement('a');
      a.href = '/search.html?q=' + encodeURIComponent(t);
      a.textContent = t + ' (' + tags[t] + ')';
      a.setAttribute('rel','noopener');
      a.setAttribute('aria-label', '以標籤 ' + t + ' 搜尋，文章數 ' + tags[t]);
      li.appendChild(a);
      ul.appendChild(li);
    });
    wrap.appendChild(ul);
  }

  function buildFromRssText(text){
    var tagsCount = {};
    try{
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
      items.forEach(function(it){
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        cats.forEach(function(c){ tagsCount[c] = (tagsCount[c]||0) + 1; });
      });
    }catch(e){ console.warn('RSS parse error', e); }
    return tagsCount;
  }

  function loadTags(){
    setStatus('載入 RSS 中…');
    return fetch('/rss.xml', {cache: 'no-store'})
      .then(function(resp){ if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status); return resp.text(); })
      .then(function(text){ var tags = buildFromRssText(text); setStatus('已載入標籤（來源：RSS）'); renderTags(tags); })
      .catch(function(err){
        console.warn('tag-index load error', err);
        setStatus('標籤暫時無法載入，您仍可透過 RSS 瀏覽文章。');
        // graceful fallback: try to render empty state
        renderTags({});
      });
  }

  document.addEventListener('DOMContentLoaded', function(){
    // small delay to avoid blocking other onload tasks
    try{ loadTags(); }catch(e){ console.warn('tag-index init error', e); setStatus('標籤暫時無法載入。'); }
  });
})();
