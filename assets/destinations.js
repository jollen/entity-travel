(function(){
  // 小型腳本：抓取 /sitemap.xml，解析出屬於 /destinations/ 的路徑並列出連結
  function friendlyTitleFromPath(path){
    // 移除末尾 slash 並取最後段落，將 - 或 _ 換成空格，並將編碼轉回文字
    try{
      var p = path.replace(/\/?$/,'');
      var segs = p.split('/').filter(Boolean);
      if(segs.length === 0) return path;
      var last = segs[segs.length-1];
      last = decodeURIComponent(last);
      last = last.replace(/[-_]+/g,' ');
      // 若是 index.html 則使用上層段落
      if(/index\.html$/i.test(last) && segs.length>1) last = segs[segs.length-2];
      // 轉首字大寫（簡單處理）
      return last.replace(/^\w/, function(m){ return m.toUpperCase(); }) || path;
    }catch(e){ return path; }
  }

  function renderList(items){
    var container = document.getElementById('destinations-list');
    if(!container) return;
    container.innerHTML = '';
    if(!items || items.length === 0){
      container.innerHTML = '<div class="fallback">未在 sitemap 中找到任何目的地頁面。請返回 <a href="/">首頁</a> 或稍後再試。</div>';
      return;
    }
    var ul = document.createElement('ul');
    ul.className = 'list simple-list';
    items.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = it.href;
      a.textContent = it.title || it.href;
      a.setAttribute('rel','noopener noreferrer');
      li.appendChild(a);
      if(it.note){
        var span = document.createElement('span');
        span.className = 'muted';
        span.style.marginLeft = '8px';
        span.textContent = it.note;
        li.appendChild(span);
      }
      ul.appendChild(li);
    });
    container.appendChild(ul);
  }

  function showError(msg){
    var container = document.getElementById('destinations-list');
    if(!container) return;
    container.innerHTML = '<div class="fallback">' + (msg || '無法取得 sitemap。') + ' 請 <a href="/">回到首頁</a> 或稍後再試。</div>';
  }

  function parseSitemap(text){
    try{
      var parser = new DOMParser();
      var doc = parser.parseFromString(text, 'application/xml');
      var locs = Array.prototype.slice.call(doc.getElementsByTagName('loc'));
      var items = locs.map(function(n){ return n.textContent && n.textContent.trim(); }).filter(Boolean);
      return items;
    }catch(e){ return []; }
  }

  document.addEventListener('DOMContentLoaded', function(){
    var listEl = document.getElementById('destinations-list');
    if(!listEl) return;
    // 嘗試抓取 /sitemap.xml
    fetch('/sitemap.xml').then(function(resp){
      if(!resp.ok) throw new Error('sitemap fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      var locs = parseSitemap(text);
      var origin = (location && location.origin) ? location.origin : (location.protocol + '//' + location.host);
      var candidates = locs.map(function(u){
        try{
          var url = new URL(u, origin);
          return url.pathname + (url.search || '');
        }catch(e){
          // 若不是絕對 URL，嘗試當作相對路徑
          try{ return (new URL(u, origin)).pathname; }catch(e2){ return null; }
        }
      }).filter(Boolean).filter(function(p){
        // 篩選 /destinations/ 路徑（包含子路徑），排除 index 頁自身重複
        return p.indexOf('/destinations/') === 0 && p !== '/destinations/index.html';
      });

      // 去重
      var seen = Object.create(null);
      var uniq = candidates.filter(function(p){ if(seen[p]) return false; seen[p]=true; return true; });

      // 轉成顯示格式
      var items = uniq.map(function(p){ return { href: p, title: friendlyTitleFromPath(p) }; });
      renderList(items);
    }).catch(function(err){
      console.warn('destinations: sitemap load failed', err);
      showError('無法取得 sitemap。');
    });
  });
})();
