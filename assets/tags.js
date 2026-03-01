(function(){
  // assets/tags.js
  // 輕量客戶端：fetch /rss.xml、解析 <category>，產生標籤雲並連到 /search.html?q=<tag>
  function qs(sel, ctx){ return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx){ return Array.from((ctx || document).querySelectorAll(sel)); }
  function setStatus(msg){ var s = qs('#tags-status'); if(s) s.textContent = msg; }
  function hideStatus(){ var s = qs('#tags-status'); if(s) s.classList.add('visually-hidden'); }

  function makeTagLink(tag, count){
    var a = document.createElement('a');
    a.href = '/search.html?q=' + encodeURIComponent(tag);
    a.className = 'tag-chip';
    a.textContent = tag + (typeof count === 'number' ? (' ('+count+')') : '');
    a.setAttribute('role','link');
    a.setAttribute('aria-label', '搜尋標籤 ' + tag);
    return a;
  }

  function renderTags(counts){
    var container = qs('#tags-list');
    if(!container) return;
    container.innerHTML = '';
    var tags = Object.keys(counts||{}).sort(function(a,b){ return counts[b] - counts[a]; });
    if(tags.length === 0){ setStatus('無標籤資料'); return; }
    hideStatus();
    tags.forEach(function(tag){
      var a = makeTagLink(tag, counts[tag]);
      container.appendChild(a);
      container.appendChild(document.createTextNode(' '));
    });
  }

  function countFromRssText(text){
    try{
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = qsa('item', doc);
      var counts = {};
      items.forEach(function(it){
        qsa('category', it).forEach(function(c){
          var t = (c.textContent || '').trim();
          if(!t) return;
          counts[t] = (counts[t] || 0) + 1;
        });
      });
      return counts;
    }catch(e){ console.warn('parse RSS for tags failed', e); return {}; }
  }

  function init(){
    var statusEl = qs('#tags-status');
    var listEl = qs('#tags-list');
    if(!statusEl || !listEl){ return; }
    statusEl.textContent = '載入中…';
    fetch('/rss.xml').then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      var counts = countFromRssText(text);
      renderTags(counts);
    }).catch(function(err){
      console.warn('tags widget: unable to load RSS', err);
      setStatus('無標籤資料');
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
