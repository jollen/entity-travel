(function(){
  'use strict';
  function el(id){ return document.getElementById(id); }
  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }
  function renderEmpty(container, msg){ container.innerHTML = '<div class="fallback">'+ escapeHtml(msg) +'</div>'; }

  function buildTagCloud(tagsCount){
    var entries = Object.keys(tagsCount || {}).map(function(t){ return {tag: t, count: tagsCount[t]}; });
    entries.sort(function(a,b){ return b.count - a.count || a.tag.localeCompare(b.tag); });
    return entries;
  }

  function safeEncodeTag(t){ try{ return encodeURIComponent(t); }catch(e){ return encodeURIComponent(String(t)); } }

  document.addEventListener('DOMContentLoaded', function(){
    var cloud = el('tag-cloud');
    var intro = el('tags-intro');
    if(!cloud) return;
    intro && (intro.textContent = '載入標籤中…');

    fetch('/rss.xml', {cache: 'no-cache'}).then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      var parser = new DOMParser();
      var doc = parser.parseFromString(text, 'application/xml');
      var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
      var tagsCount = {};
      items.forEach(function(it){
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        cats.forEach(function(c){ tagsCount[c] = (tagsCount[c]||0) + 1; });
      });
      var list = buildTagCloud(tagsCount);
      cloud.innerHTML = '';
      if(list.length === 0){
        intro && (intro.textContent = '尚無標籤。');
        renderEmpty(cloud, '尚無標籤。');
        return;
      }
      intro && (intro.textContent = '以下標籤依出現次數排序。點選會以關鍵字搜尋該標籤。');
      var wrap = document.createElement('div');
      wrap.className = 'tag-cloud-wrap';
      list.forEach(function(it){
        var a = document.createElement('a');
        a.className = 'tag-link';
        a.href = '/search-results.html?q=' + safeEncodeTag(it.tag);
        a.setAttribute('aria-label', it.tag + '，文章數 ' + it.count);
        a.textContent = it.tag + ' (' + it.count + ')';
        wrap.appendChild(a);
        wrap.appendChild(document.createTextNode(' '));
      });
      cloud.appendChild(wrap);
    }).catch(function(err){
      console.error('tags-client error', err);
      intro && (intro.textContent = '無法載入標籤。請稍後再試。');
      renderEmpty(cloud, '無法載入標籤（RSS 無法取得或格式錯誤）。請稍後再試或透過 <a href="/rss.xml">RSS</a> 瀏覽文章。');
    });
  });
})();
