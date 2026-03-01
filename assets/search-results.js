(function(){
  // 小型 client JS：在 /search-results.html 讀取 q 參數、載入 /rss.xml（或使用 window.__rssSearchIndex）並渲染結果。
  function qs(){ return new URLSearchParams(location.search); }
  function getQ(){ return (qs().get('q') || '').trim(); }
  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }
  function highlight(text, q){ if(!q) return escapeHtml(text); try{ var esc = q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); var re = new RegExp('(' + esc + ')', 'gi'); return escapeHtml(text).replace(re, '<mark>$1</mark>'); }catch(e){ return escapeHtml(text); } }

  function ensureIndex(){
    if(window.__rssSearchIndex) return Promise.resolve(window.__rssSearchIndex);
    return fetch('/rss.xml').then(function(resp){ if(!resp.ok) throw new Error('RSS fetch failed'); return resp.text(); }).then(function(text){
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = Array.prototype.slice.call(doc.querySelectorAll('item')).map(function(it){
        var title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
        var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
        var desc = (it.querySelector('description') && it.querySelector('description').textContent || '').trim();
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        var pubDate = (it.querySelector('pubDate') && it.querySelector('pubDate').textContent || '').trim();
        return { title: title || '無標題', link: (link||'#').trim(), desc: desc || '', cats: cats, pubDate: pubDate };
      });
      window.__rssSearchIndex = items;
      return items;
    }).catch(function(err){
      console.warn('RSS load failed', err);
      window.__rssSearchIndex = [];
      return [];
    });
  }

  function searchIndex(index, q){
    if(!q) return [];
    var parts = q.toLowerCase().split(/\s+/).filter(Boolean);
    return index.filter(function(it){
      var hay = (it.title + ' ' + it.desc + ' ' + (it.cats||[]).join(' ')).toLowerCase();
      return parts.every(function(p){ return hay.indexOf(p) !== -1; });
    });
  }

  function renderResults(container, items, q, countEl){
    container.innerHTML = '';
    if(!items || items.length === 0){ container.innerHTML = '<div class="fallback">沒有符合的結果。</div>'; if(countEl) countEl.textContent = '結果：0 筆'; return; }
    var ul = document.createElement('ul'); ul.className = 'search-results-list';
    items.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a'); a.href = it.link || '#'; a.setAttribute('rel','noopener noreferrer'); a.innerHTML = highlight(it.title, q);
      li.appendChild(a);
      if(it.pubDate){ try{ var dt = new Date(it.pubDate); if(!isNaN(dt.getTime())){ var d = document.createElement('div'); d.className = 'result-date muted'; d.textContent = dt.toLocaleDateString('zh-TW', { year:'numeric', month:'short', day:'numeric' }); li.appendChild(d); } }catch(e){} }
      if(it.desc){ var p = document.createElement('p'); p.className = 'muted'; p.innerHTML = highlight(it.desc, q); li.appendChild(p); }
      if(it.cats && it.cats.length){ var wrap = document.createElement('div'); wrap.className = 'result-tags'; it.cats.forEach(function(c){ var btn = document.createElement('button'); btn.type='button'; btn.className='tag-inline'; btn.textContent = c; btn.addEventListener('click', function(){ var url = new URL(location.href); url.searchParams.set('q', c); location.href = url.pathname + url.search; }); wrap.appendChild(btn); wrap.appendChild(document.createTextNode(' ')); }); li.appendChild(wrap); }
      ul.appendChild(li);
    });
    container.appendChild(ul);
    if(countEl) countEl.textContent = '結果：顯示 ' + items.length + ' 筆';
  }

  document.addEventListener('DOMContentLoaded', function(){
    var status = document.getElementById('search-status');
    var container = document.getElementById('search-results');
    var countEl = document.getElementById('result-count');
    var input = document.getElementById('sr-q');
    var q = getQ();
    if(input) input.value = q;
    if(!q){ if(status) status.textContent = '請輸入關鍵字或從搜尋頁啟動搜尋。'; return; }
    if(status) status.textContent = '載入搜尋索引中…';
    ensureIndex().then(function(index){
      if(status) status.textContent = '建立索引完成，共 ' + index.length + ' 篇文章。';
      var results = searchIndex(index, q).slice(0, (window.SEARCH_MAX_RESULTS || 50));
      renderResults(container, results, q, countEl);
    }).catch(function(err){
      if(status) status.textContent = '載入搜尋索引失敗，請稍後再試或透過 RSS 瀏覽。';
      console.error(err);
    });

    // 允許按 Enter 提交，表單為 GET，會重新載入帶 q 的連結（可分享）
  });
})();
