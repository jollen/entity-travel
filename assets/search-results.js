(function(){
  // assets/search-results.js
  // 輕量搜尋結果頁：使用 /rss.xml 作為索引，根據 URL 的 q 參數篩選並渲染結果。
  function el(id){ return document.getElementById(id); }
  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }

  function parseQuery(){
    try{ return new URL(location.href).searchParams.get('q') || ''; }catch(e){ return ''; }
  }

  function setStatus(msg){ var s = el('status'); if(s) s.textContent = msg; }

  function renderResults(list, q){
    var region = el('results-region');
    var count = el('result-count');
    region.innerHTML = '';
    if(!list || list.length === 0){ region.innerHTML = '<div class="fallback">沒有符合的結果。您可以嘗試更寬鬆的關鍵字或回到 <a href="/search.html">搜尋頁</a>。</div>'; if(count) count.textContent = '結果：0 筆'; return; }
    var ul = document.createElement('ul'); ul.className = 'search-results-list';
    list.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a'); a.href = it.link || '#'; a.rel = 'noopener noreferrer'; a.innerHTML = highlight(escapeHtml(it.title||'無標題'), q);
      li.appendChild(a);
      if(it.pubDate){ try{ var d = new Date(it.pubDate); if(!isNaN(d.getTime())){ var dd = document.createElement('div'); dd.className = 'result-date muted'; dd.textContent = d.toLocaleDateString(window.SEARCH_DATE_LOCALE || 'zh-TW', { year:'numeric', month:'short', day:'numeric' }); li.appendChild(dd); } }catch(e){} }
      if(it.desc){ var p = document.createElement('p'); p.className = 'muted'; p.innerHTML = highlight(escapeHtml(it.desc), q); li.appendChild(p); }
      if(it.cats && it.cats.length){ var wrap = document.createElement('div'); wrap.className = 'result-tags'; it.cats.forEach(function(c){ var b = document.createElement('button'); b.type = 'button'; b.className = 'tag-inline'; b.textContent = c; b.addEventListener('click', function(){ location.href = '/search-results.html?q=' + encodeURIComponent(c); }); wrap.appendChild(b); wrap.appendChild(document.createTextNode(' ')); }); li.appendChild(wrap); }
      ul.appendChild(li);
    });
    region.appendChild(ul);
    if(count) count.textContent = '結果：顯示 ' + list.length + ' 筆';
  }

  function highlight(text, q){ if(!q) return text; try{ var esc = q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); var re = new RegExp('(' + esc + ')','gi'); return text.replace(re, '<mark>$1</mark>'); }catch(e){ return text; } }

  function filterIndex(index, q){ if(!q) return []; var qs = q.toLowerCase().split(/\s+/).filter(Boolean); return index.filter(function(it){ var hay = ((it.title||'') + ' ' + (it.desc||'') + ' ' + ((it.cats||[]).join(' '))).toLowerCase(); return qs.every(function(p){ return hay.indexOf(p) !== -1; }); }); }

  async function loadAndSearch(q){
    setStatus('載入搜尋索引中…');
    try{
      var resp = await fetch('/rss.xml');
      if(!resp.ok){ setStatus('無法取得 RSS（回應錯誤）。'); return; }
      var text = await resp.text();
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = Array.from(doc.querySelectorAll('item')).map(function(it){
        var title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
        var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
        var desc = (it.querySelector('description') && it.querySelector('description').textContent || '').trim();
        var cats = Array.from(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        var pubDate = (it.querySelector('pubDate') && it.querySelector('pubDate').textContent || '').trim();
        return { title: title || '無標題', link: (link||'#').trim(), desc: desc || '', cats: cats, pubDate: pubDate };
      });
      setStatus('搜尋索引已建立，共 ' + items.length + ' 篇文章。');
      var filtered = filterIndex(items, q).slice(0, (window.SEARCH_MAX_RESULTS || 50));
      renderResults(filtered, q);
    }catch(err){
      console.error('RSS load/search error', err);
      setStatus('載入搜尋索引時發生錯誤。若持續發生，請使用搜尋頁或 RSS。');
      var region = el('results-region'); if(region) region.innerHTML = '<div class="fallback">無法載入搜尋索引。請稍後再試或使用 <a href="/search.html">搜尋頁</a>。</div>';
    }
  }

  document.addEventListener('DOMContentLoaded', function(){
    var q = parseQuery();
    var title = el('page-title'); if(title){ title.textContent = q ? ('搜尋：「' + q + '」') : '搜尋結果'; }
    var input = el('q'); if(input && q) input.value = q;
    if(!q){ setStatus('未提供搜尋關鍵字。請在網址上加入 ?q=關鍵字 或回到搜尋頁。'); var region = el('results-region'); if(region) region.innerHTML = '<div class="fallback">請提供搜尋關鍵字（例如：/search-results.html?q=東京）。</div>'; return; }
    loadAndSearch(q);
  });
})();
