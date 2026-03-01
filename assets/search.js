(function(){
  // Lightweight client-side RSS search helper
  // 目的：提供 search.html (以及全域小搜尋) 使用的 rss 索引與搜尋函式。
  function parseRss(text){
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    return Array.prototype.slice.call(doc.querySelectorAll('item')).map(function(it){
      var title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
      var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
      var desc = (it.querySelector('description') && it.querySelector('description').textContent || '').trim();
      var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
      return { title: title || '無標題', link: (link||'#').trim(), desc: desc || '', cats: cats, pubDate: (it.querySelector('pubDate') && it.querySelector('pubDate').textContent || '').trim() };
    });
  }

  window.__rssSearchIndex = window.__rssSearchIndex || null;

  function ensureIndex(){
    if(window.__rssSearchIndex) return Promise.resolve(window.__rssSearchIndex);
    return fetch('/rss.xml').then(function(resp){ if(!resp.ok) throw new Error('RSS fetch failed'); return resp.text(); }).then(function(text){
      var items = parseRss(text);
      window.__rssSearchIndex = items;
      return items;
    }).catch(function(err){
      console.warn('RSS load for search failed', err);
      window.__rssSearchIndex = [];
      throw err;
    });
  }

  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }
  function escapeReg(s){ return String(s).replace(/[.*+?^${}()|[\\]\\]/g,'\\$&'); }

  function searchIndex(q){
    if(!q) return [];
    var qs = q.toLowerCase().split(/\s+/).filter(Boolean);
    var items = window.__rssSearchIndex || [];
    return items.filter(function(it){
      var hay = (it.title + ' ' + it.desc + ' ' + (it.cats||[]).join(' ')).toLowerCase();
      return qs.every(function(p){ return hay.indexOf(p) !== -1; });
    }).slice(0, window.SEARCH_MAX_RESULTS || 20);
  }

  function updateQueryParam(k,v){
    var url = new URL(location.href);
    if(v) url.searchParams.set(k,v);
    else url.searchParams.delete(k);
    return url.pathname + url.search;
  }

  function renderResultsOnSearchPage(results, q){
    var resultsEl = document.getElementById('search-results');
    var statusEl = document.getElementById('search-status');
    var countNote = document.getElementById('result-count-note');
    if(!resultsEl) return;
    resultsEl.innerHTML = '';
    if(!results || results.length === 0){
      resultsEl.innerHTML = '<div class="fallback">沒有符合的結果。</div>';
      if(countNote) countNote.textContent = '結果：0 筆';
      if(statusEl) statusEl.textContent = '';
      return;
    }
    var ul = document.createElement('ul');
    ul.className = 'search-results-list';
    results.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = it.link || '#';
      a.rel = 'noopener noreferrer';
      // highlight simple
      try{
        var titleHtml = escapeHtml(it.title).replace(new RegExp('(' + escapeReg(q) + ')','ig'), '<mark>$1</mark>');
        a.innerHTML = titleHtml;
      }catch(e){ a.textContent = it.title; }
      li.appendChild(a);
      if(it.pubDate){
        try{
          var dt = new Date(it.pubDate);
          if(!isNaN(dt.getTime())){
            var d = document.createElement('div');
            d.className = 'result-date muted';
            d.textContent = dt.toLocaleDateString(window.SEARCH_DATE_LOCALE || 'zh-TW', { year:'numeric', month:'short', day:'numeric' });
            li.appendChild(d);
          }
        }catch(e){}
      }
      if(it.desc){
        var p = document.createElement('p');
        p.className = 'muted';
        try{
          p.innerHTML = escapeHtml(it.desc).replace(new RegExp('(' + escapeReg(q) + ')','ig'), '<mark>$1</mark>');
        }catch(e){ p.textContent = it.desc; }
        li.appendChild(p);
      }
      if(it.cats && it.cats.length){
        var wrap = document.createElement('div');
        wrap.className = 'result-tags';
        it.cats.forEach(function(c){
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'tag-inline';
          b.textContent = c;
          b.addEventListener('click', function(){
            var input = document.getElementById('search-input');
            if(input){ input.value = c; doSearch(); history.replaceState(null,'', updateQueryParam('q', input.value)); }
          });
          wrap.appendChild(b);
          wrap.appendChild(document.createTextNode(' '));
        });
        li.appendChild(wrap);
      }
      ul.appendChild(li);
    });
    resultsEl.appendChild(ul);
    if(countNote) countNote.textContent = '結果：顯示 ' + results.length + ' 筆（最多 ' + (window.SEARCH_MAX_RESULTS || 20) + ' 筆）';
    if(statusEl) statusEl.textContent = '';
  }

  function doSearch(){
    var input = document.getElementById('search-input'); if(!input) return;
    var q = (input.value || '').trim();
    var statusEl = document.getElementById('search-status');
    if(statusEl) statusEl.textContent = '';
    if(!q){
      var resultsEl = document.getElementById('search-results');
      if(resultsEl) resultsEl.innerHTML = '<div class="fallback">請輸入關鍵字以搜尋（會在標題、描述與標籤中比對）。</div>';
      var countNote = document.getElementById('result-count-note'); if(countNote) countNote.textContent = '結果：尚未搜尋';
      return;
    }
    ensureIndex().then(function(){
      var res = searchIndex(q);
      renderResultsOnSearchPage(res, q);
    }).catch(function(){
      var statusEl2 = document.getElementById('search-status'); if(statusEl2) statusEl2.textContent = '無法載入結果，請稍後重試。';
    });
  }

  function initSearchFromUrl(){
    var params = new URLSearchParams(location.search);
    var q = params.get('q') || '';
    var input = document.getElementById('search-input');
    if(q && input){ input.value = q; doSearch(); }
  }

  // exports
  window.ensureRssIndex = ensureIndex;
  window.doSearch = doSearch;
  window.updateQueryParam = updateQueryParam;
  window.initSearchFromUrl = window.initSearchFromUrl || initSearchFromUrl;
  window.SEARCH_MAX_RESULTS = window.SEARCH_MAX_RESULTS || 20;
})();
