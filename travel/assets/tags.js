(function(){
  // tags.js — 以 /rss.xml 建立輕量標籤索引並在 client 端呈現
  // Acceptance: 嘗試 fetch('/rss.xml')，並提供標籤列表與每標籤下的文章摘要。

  function qs(id){ return document.getElementById(id); }
  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]; }); }

  function renderTags(tagsMap){
    var root = qs('tags-root');
    if(!root) return;
    var keys = Object.keys(tagsMap).sort(function(a,b){ return tagsMap[b].count - tagsMap[a].count || a.localeCompare(b); });
    if(keys.length === 0){ root.textContent = '尚無標籤。'; return; }
    var wrap = document.createElement('div');
    wrap.className = 'tag-cloud';
    keys.forEach(function(tag){
      var info = tagsMap[tag];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tag-btn';
      btn.textContent = tag + ' (' + info.count + ')';
      btn.setAttribute('aria-label', '標籤 ' + tag + '，文章數 ' + info.count);
      btn.addEventListener('click', function(){ renderItemsForTag(tag, info.items); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      wrap.appendChild(btn);
      wrap.appendChild(document.createTextNode(' '));
    });
    root.innerHTML = '';
    root.appendChild(wrap);
  }

  function renderItemsForTag(tag, items){
    var root = qs('items-root');
    if(!root) return;
    if(!items || items.length === 0){ root.innerHTML = '<div class="fallback">此標籤尚無文章。</div>'; return; }
    var ul = document.createElement('ul');
    ul.className = 'article-list';
    items.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = it.link || '#';
      a.innerHTML = escapeHtml(it.title || '無標題');
      a.setAttribute('rel','noopener noreferrer');
      li.appendChild(a);
      if(it.pubDate){ var d = document.createElement('div'); d.className = 'muted result-date'; d.textContent = it.pubDate; li.appendChild(d); }
      if(it.desc){ var p = document.createElement('p'); p.className = 'muted'; p.innerHTML = escapeHtml(it.desc); li.appendChild(p); }
      if(it.cats && it.cats.length){
        var wrap = document.createElement('div'); wrap.className = 'result-tags';
        it.cats.forEach(function(c){ var b = document.createElement('span'); b.className = 'tag-inline'; b.textContent = c; wrap.appendChild(b); wrap.appendChild(document.createTextNode(' ')); });
        li.appendChild(wrap);
      }
      ul.appendChild(li);
    });
    root.innerHTML = '<h3>「' + escapeHtml(tag) + '」 的文章（' + items.length + ' 篇）</h3>';
    root.appendChild(ul);
  }

  function parseRSS(text){
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    var items = Array.prototype.slice.call(doc.querySelectorAll('item')).map(function(it){
      var title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
      var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
      var desc = (it.querySelector('description') && it.querySelector('description').textContent || '').trim();
      var pubDate = (it.querySelector('pubDate') && it.querySelector('pubDate').textContent || '').trim();
      var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
      return { title: title || '無標題', link: (link||'#').trim(), desc: desc || '', cats: cats, pubDate: pubDate };
    });
    return items;
  }

  function buildTagsMap(items){
    var map = {};
    items.forEach(function(it){
      (it.cats || []).forEach(function(c){
        if(!map[c]) map[c] = { count: 0, items: [] };
        map[c].count += 1;
        map[c].items.push(it);
      });
    });
    return map;
  }

  // 啟動：在有網路環境下嘗試讀取 /rss.xml
  document.addEventListener('DOMContentLoaded', function(){
    var tagsRoot = qs('tags-root');
    if(tagsRoot) tagsRoot.textContent = '載入標籤索引中…';
    fetch('/rss.xml').then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      var items = parseRSS(text);
      var tagsMap = buildTagsMap(items);
      renderTags(tagsMap);
    }).catch(function(err){
      console.warn('tags: 無法讀取 RSS，', err);
      if(tagsRoot) tagsRoot.innerHTML = '<div class="fallback">無法載入標籤索引。您仍可透過 <a href="/rss.xml">RSS</a> 瀏覽文章。</div>';
      var itemsRoot = qs('items-root');
      if(itemsRoot && itemsRoot.innerHTML.trim() === '') itemsRoot.textContent = '';
    });
  });
})();
