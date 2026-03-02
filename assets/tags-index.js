(function(){
  'use strict';
  function slugify(s){
    return String(s||'').trim().toLowerCase()
      .replace(/\s+/g,'-')
      .replace(/[^a-z0-9\-\u4e00-\u9fff]/g,'')
      .replace(/\-+/g,'-')
      .replace(/^\-|\-$/g,'');
  }

  function el(id){ return document.getElementById(id); }

  function setLoading(msg){ var ld = el('tags-loading'); if(ld) ld.textContent = msg; }

  function render(tagsMap){
    var list = el('tags-list');
    var loading = el('tags-loading');
    if(loading) loading.hidden = true;
    if(!list) return;
    list.innerHTML = '';
    var entries = Object.keys(tagsMap).map(function(k){ return { tag: k, count: tagsMap[k] }; });
    if(entries.length === 0){
      if(loading) loading.hidden = false;
      if(loading) loading.textContent = '尚無標籤。';
      return;
    }
    entries.sort(function(a,b){ return b.count - a.count || a.tag.localeCompare(b.tag); });
    entries.forEach(function(e){
      var li = document.createElement('li');
      li.className = 'tag-entry';
      var a = document.createElement('a');
      var slug = slugify(e.tag);
      // 指向預期的標籤頁（使用尾隨斜線，尋求與網站路徑一致性）
      a.href = '/tags/' + encodeURIComponent(slug) + '/';
      a.textContent = e.tag + ' (' + e.count + ')';
      a.setAttribute('title', '查看標籤：' + e.tag);
      a.rel = 'nofollow';
      li.appendChild(a);
      list.appendChild(li);
    });
    list.hidden = false;
  }

  function buildFromRss(text){
    try{
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
      var tags = {};
      items.forEach(function(it){
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        cats.forEach(function(c){ tags[c] = (tags[c]||0) + 1; });
      });
      return tags;
    }catch(e){ console.warn('tags-index: parse error', e); return {}; }
  }

  function init(){
    var list = el('tags-list');
    if(!list) return;
    setLoading('載入標籤中…');
    fetch('/rss.xml', {cache: 'no-cache'}).then(function(resp){
      if(!resp.ok) throw new Error('fetch failed ' + resp.status);
      return resp.text();
    }).then(function(text){
      var tags = buildFromRss(text);
      render(tags);
    }).catch(function(err){
      console.warn('tags-index load failed', err);
      setLoading('無法取得 RSS。請稍後再試或檢查 /rss.xml。');
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
