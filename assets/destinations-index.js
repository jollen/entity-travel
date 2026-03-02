document.addEventListener('DOMContentLoaded', function(){
  var container = document.getElementById('destinations-list');
  if(!container) return;
  container.textContent = '載入中…';

  function makeFallback(msg){
    container.innerHTML = '<div class="fallback">' + (msg || '無法取得目的地清單。') + '</div>';
  }

  fetch('/sitemap.xml').then(function(resp){
    if(!resp.ok) throw new Error('sitemap fetch failed: ' + resp.status);
    return resp.text();
  }).then(function(text){
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    var urls = Array.prototype.slice.call(doc.querySelectorAll('url'));
    var items = urls.map(function(u){
      var locEl = u.querySelector('loc');
      var lastmodEl = u.querySelector('lastmod');
      return { loc: locEl && (locEl.textContent||'').trim() || '', lastmod: lastmodEl && (lastmodEl.textContent||'').trim() || '' };
    }).filter(function(it){ return it.loc && it.loc.indexOf('/destinations/') !== -1; });

    if(!items || items.length === 0){
      makeFallback('尚未在 sitemap 中發現目的地頁面。');
      return;
    }

    // 建立列表
    var ul = document.createElement('ul');
    ul.className = 'destinations-index-list';
    items.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = it.loc;
      // 顯示乾淨的相對路徑作為文字（若為絕對網址則去除 domain）
      try{
        var url = new URL(it.loc, location.origin);
        var label = decodeURIComponent(url.pathname + (url.search || '')).replace(/\/$/, '');
        a.textContent = label || it.loc;
      }catch(e){ a.textContent = it.loc; }
      a.setAttribute('rel', 'noopener noreferrer');
      li.appendChild(a);

      if(it.lastmod){
        var span = document.createElement('span');
        span.className = 'muted';
        try{
          var d = new Date(it.lastmod);
          if(!isNaN(d.getTime())){
            span.textContent = ' • 最近更新：' + d.toLocaleDateString('zh-TW', { year:'numeric', month:'short', day:'numeric' });
          }else{
            span.textContent = ' • 更新：' + it.lastmod;
          }
        }catch(e){ span.textContent = ' • 更新：' + it.lastmod; }
        li.appendChild(span);
      }

      ul.appendChild(li);
    });

    container.innerHTML = '';
    container.appendChild(ul);
  }).catch(function(err){
    console.warn('destinations index load failed', err);
    makeFallback('無法取得 sitemap（可能網路或檔案不存在），請稍後再試。');
  });
});
