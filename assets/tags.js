(function(){
  // assets/tags.js — 輕量標籤瀏覽（以 /rss.xml 為索引）
  'use strict';

  function qs(sel, root){ return (root || document).querySelector(sel); }
  function qsa(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function setStatus(msg){ var el = qs('#tag-status'); if(el) el.textContent = msg || ''; }

  function fetchRSS(){
    return fetch('/rss.xml', {cache: 'no-store'}).then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    });
  }

  function parseRSS(xmlText){
    var doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    var items = qsa('item', doc).map(function(it){
      var title = (qs('title', it) && qs('title', it).textContent || '').trim();
      var linkEl = qs('link', it);
      var link = linkEl ? linkEl.textContent : (qs('guid', it) && qs('guid', it).textContent) || '#';
      var desc = (qs('description', it) && qs('description', it).textContent || '').trim();
      var cats = qsa('category', it).map(function(c){ return (c.textContent || '').trim(); }).filter(Boolean);
      return { title: title || '無標題', link: (link || '#').trim(), desc: desc || '', cats: cats };
    });
    return items;
  }

  function buildTagCounts(items){
    var counts = Object.create(null);
    items.forEach(function(it){ (it.cats||[]).forEach(function(c){ counts[c] = (counts[c]||0) + 1; }); });
    return counts;
  }

  function renderTagCloud(counts){
    var el = qs('#tag-cloud');
    if(!el) return;
    el.innerHTML = '';
    var tags = Object.keys(counts);
    if(tags.length === 0){ el.textContent = '尚無標籤。'; return; }
    // compute scale
    var vals = tags.map(function(t){ return counts[t]; });
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    var span = Math.max(1, max - min);
    tags.sort(function(a,b){ return counts[b] - counts[a] || a.localeCompare(b); });

    tags.forEach(function(tag){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tag-cloud-btn';
      var weight = counts[tag];
      // scale font-size between 0.95rem and 1.9rem
      var size = 0.95 + ((weight - min) / span) * (1.9 - 0.95);
      btn.style.fontSize = size.toFixed(3) + 'rem';
      btn.style.margin = '0.15rem 0.4rem';
      btn.textContent = tag + ' (' + weight + ')';
      btn.setAttribute('data-tag', tag);
      btn.setAttribute('aria-label', '標籤 ' + tag + '，文章數 ' + weight);
      btn.addEventListener('click', function(){ selectTag(tag); });
      el.appendChild(btn);
    });
  }

  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }

  function renderArticlesForTag(items, tag){
    var wrap = qs('#tag-articles');
    if(!wrap) return;
    wrap.innerHTML = '';
    var filtered = (tag ? items.filter(function(it){ return (it.cats||[]).indexOf(tag) !== -1; }) : items.slice(0,20));
    if(!filtered || filtered.length === 0){ wrap.innerHTML = '<div class="fallback">尚無符合的文章。</div>'; return; }
    var ul = document.createElement('ul');
    ul.className = 'tag-articles-list';
    filtered.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = it.link || '#';
      a.innerHTML = escapeHtml(it.title);
      a.setAttribute('rel','noopener noreferrer');
      li.appendChild(a);
      if(it.desc){ var p = document.createElement('p'); p.className = 'muted'; p.innerHTML = escapeHtml(it.desc); li.appendChild(p); }
      if(it.cats && it.cats.length){ var meta = document.createElement('div'); meta.className = 'muted result-tags'; it.cats.forEach(function(c){ var b = document.createElement('button'); b.type='button'; b.className='tag-inline'; b.textContent = c; b.addEventListener('click', function(){ selectTag(c); }); meta.appendChild(b); meta.appendChild(document.createTextNode(' ')); }); li.appendChild(meta); }
      ul.appendChild(li);
    });
    wrap.appendChild(ul);
  }

  function selectTag(tag){
    if(!tag){ updateHash(''); updateUI(null); return; }
    updateHash(tag);
    updateUI(tag);
  }

  function updateHash(tag){
    try{
      if(!tag) history.replaceState(null, '', location.pathname);
      else location.hash = 'tag=' + encodeURIComponent(tag);
    }catch(e){}
  }

  var lastItems = [];
  function updateUI(tag){
    // highlight selected tag button
    qsa('.tag-cloud-btn').forEach(function(b){ if(b.getAttribute('data-tag') === tag) b.classList.add('selected'); else b.classList.remove('selected'); });
    if(tag){ setStatus('顯示標籤：' + tag); }
    else{ setStatus('顯示熱門文章（預設）。'); }
    renderArticlesForTag(lastItems, tag);
  }

  function readTagFromHash(){
    if(!location.hash) return '';
    var h = location.hash.replace(/^#/, '');
    var m = h.match(/(?:^|&)tag=([^&]+)/);
    if(m && m[1]) return decodeURIComponent(m[1]);
    // also support simple #tagname
    if(h.indexOf('tag=') === 0) return decodeURIComponent(h.slice(4));
    return '';
  }

  function onHashChange(){
    var t = readTagFromHash();
    updateUI(t || null);
  }

  // startup
  document.addEventListener('DOMContentLoaded', function(){
    var cloud = qs('#tag-cloud');
    if(!cloud){ return; }
    setStatus('載入標籤索引…');
    fetchRSS().then(function(xml){
      var items = parseRSS(xml);
      lastItems = items;
      var counts = buildTagCounts(items);
      renderTagCloud(counts);
      var initialTag = readTagFromHash();
      if(initialTag) updateUI(initialTag);
      else updateUI(null);
      setStatus('完成。共載入 ' + items.length + ' 篇文章，' + Object.keys(counts).length + ' 個標籤。');
    }).catch(function(err){
      console.warn('tags: rss load failed', err);
      lastItems = [];
      cloud.innerHTML = '<div class="fallback">無法取得 RSS（/rss.xml）。請稍後再試或使用 RSS 檔案：<a href="/rss.xml">rss.xml</a></div>';
      setStatus('無法建立標籤索引。');
    });

    window.addEventListener('hashchange', onHashChange, false);
  });

})();
