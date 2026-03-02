(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  function setStatus(msg){ var s = $('search-status'); if(s) s.textContent = msg; }
  function esc(s){ var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  function parseRss(text){
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    var items = Array.prototype.slice.call(doc.querySelectorAll('item')).map(function(it){
      var title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
      var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
      var desc = (it.querySelector('description') && it.querySelector('description').textContent || '').trim();
      var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
      var pubDate = (it.querySelector('pubDate') && it.querySelector('pubDate').textContent || '').trim();
      return { title: title||'無標題', link: (link||'#').trim(), desc: desc||'', cats:cats, pubDate: pubDate };
    });
    return items;
  }

  function highlight(text,q){ if(!q) return esc(text); try{ var escq = q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); var re = new RegExp('(' + escq + ')','ig'); return esc(text).replace(re,'<mark>$1</mark>'); }catch(e){ return esc(text); } }

  function renderResults(list, q){
    var out = $('search-results'); if(!out) return;
    out.innerHTML = '';
    if(!list || list.length === 0){
      out.innerHTML = '<div class="fallback">沒有符合的結果。請嘗試更寬鬆的關鍵字或回到 <a href="/">首頁</a>。</div>';
      return;
    }
    var ul = document.createElement('ul'); ul.className = 'search-results-list';
    list.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = it.link || '#';
      a.target = '_self';
      a.rel = 'noopener';
      a.innerHTML = highlight(it.title, q);
      li.appendChild(a);
      if(it.pubDate){ try{ var dt = new Date(it.pubDate); if(!isNaN(dt.getTime())){ var d = document.createElement('div'); d.className = 'result-date muted'; d.textContent = dt.toLocaleDateString(window.SEARCH_DATE_LOCALE || 'zh-TW', { year:'numeric', month:'short', day:'numeric' }); li.appendChild(d); }}catch(e){} }
      if(it.desc){ var p = document.createElement('p'); p.className = 'muted'; p.innerHTML = highlight(it.desc, q); li.appendChild(p); }
      if(it.cats && it.cats.length){ var wrap = document.createElement('div'); wrap.className = 'result-tags'; it.cats.forEach(function(c){ var btn = document.createElement('button'); btn.type='button'; btn.className='tag-inline'; btn.textContent = c; btn.addEventListener('click', function(){ $('search-input').value = c; doSearch(); history.replaceState(null,'', updateQueryParam('q', c)); }); wrap.appendChild(btn); wrap.appendChild(document.createTextNode(' ')); }); li.appendChild(wrap); }
      ul.appendChild(li);
    });
    out.appendChild(ul);
  }

  function updateQueryParam(k,v){ var url = new URL(location.href); if(v) url.searchParams.set(k,v); else url.searchParams.delete(k); return url.pathname + url.search; }

  var rssIndex = null;
  function ensureIndex(){
    if(rssIndex) return Promise.resolve(rssIndex);
    return fetch('/rss.xml').then(function(resp){ if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status); return resp.text(); }).then(function(text){ rssIndex = parseRss(text); return rssIndex; });
  }

  function searchIndex(q){ if(!q) return []; var qs = q.toLowerCase().split(/\s+/).filter(Boolean); return (rssIndex||[]).filter(function(it){ var hay = (it.title + ' ' + it.desc + ' ' + (it.cats||[]).join(' ')).toLowerCase(); return qs.every(function(p){ return hay.indexOf(p) !== -1; }); }); }

  function doSearch(){
    var q = ( $('search-input') && $('search-input').value || '' ).trim(); if(!q){ setStatus('請輸入關鍵字後按「搜尋」，或在網址列使用 ?q=。'); $('search-results').innerHTML = '<div class="fallback">請輸入關鍵字以搜尋（標題、描述、標籤）。</div>'; return; }
    setStatus('搜尋中…');
    ensureIndex().then(function(){
      var res = searchIndex(q).slice(0, (window.SEARCH_MAX_RESULTS||50));
      setStatus('顯示 ' + res.length + ' 筆結果。');
      renderResults(res, q);
    }).catch(function(err){
      console.warn('RSS load failed', err);
      setStatus('無法讀取 RSS 索引，請稍後重試或回到首頁。');
      var out = $('search-results'); if(out) out.innerHTML = '<div class="fallback">無法取得搜尋索引；您可以 <a href="/rss.xml">檢視 RSS</a> 或回到 <a href="/">首頁</a>。</div>';
    });
  }

  function initFromUrl(){
    var params = new URLSearchParams(location.search);
    var q = params.get('q') || '';
    if($('search-input')) $('search-input').value = q;
    if(q) doSearch(); else { setStatus('請輸入關鍵字或在網址列使用 ?q=關鍵字。'); $('search-results').innerHTML = '<div class="fallback">尚未搜尋。可使用上方輸入框或直接於網址列加入 ?q=。</div>'; }
  }

  // bind
  document.addEventListener('DOMContentLoaded', function(){
    var btn = $('search-button'); if(btn) btn.addEventListener('click', function(){ doSearch(); history.replaceState(null,'', updateQueryParam('q', $('search-input').value.trim())); });
    var input = $('search-input'); if(input){ input.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); doSearch(); history.replaceState(null,'', updateQueryParam('q', input.value.trim())); } }); }
    initFromUrl();
  });
})();
