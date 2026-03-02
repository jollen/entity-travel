(function(){
  // destinations-preview.js
  // 目的：從 /rss.xml 擷取最多 6 個目的地（根據 category 或以 "destination:" 為前綴的 category），在首頁 #destinations-preview 顯示可點擊預覽。
  // 降級：若 RSS 讀取失敗或找不到目的地，顯示友善提示文字。

  function safeText(s){ return (s||'').trim(); }

  function renderFallback(listEl, msg){
    listEl.innerHTML = '';
    var d = document.createElement('div');
    d.className = 'fallback';
    d.textContent = msg;
    listEl.appendChild(d);
  }

  function updateRssStatus(text){
    try{
      var s = document.getElementById('rss-status');
      if(!s) return;
      s.classList.remove('visually-hidden');
      s.textContent = text;
    }catch(e){}
  }

  function init(){
    var container = document.getElementById('destinations-preview');
    if(!container) return;
    var listEl = container.querySelector('.destinations-list');
    if(!listEl) return;

    // 初始提示（在 HTML 已設「載入中…」，這裡保留直到 fetch 完成）
    fetch('/rss.xml').then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch status ' + resp.status);
      return resp.text();
    }).then(function(text){
      try{
        var doc = new DOMParser().parseFromString(text, 'application/xml');
      }catch(e){
        throw new Error('RSS parse error');
      }
      var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
      if(!items.length){
        renderFallback(listEl, '尚無文章可用於建立目的地預覽。請確認 RSS 是否包含文章與分類（category）。');
        updateRssStatus('RSS 已載入，但無文章。');
        return;
      }

      // 收集目的地：category 或 destination: 前綴
      var map = Object.create(null); // name -> {count, link, title}
      items.forEach(function(it){
        var linkEl = it.querySelector('link');
        var guidEl = it.querySelector('guid');
        var titleEl = it.querySelector('title');
        var link = safeText(linkEl && linkEl.textContent) || safeText(guidEl && guidEl.textContent) || '#';
        var title = safeText(titleEl && titleEl.textContent) || '無標題';
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return safeText(c && c.textContent); }).filter(Boolean);
        cats.forEach(function(c){
          var name = c;
          var low = (c || '').toLowerCase();
          if(low.indexOf('destination:') === 0){
            name = c.slice('destination:'.length).trim();
          }
          name = (name || '').trim();
          if(!name) return;
          // normalize whitespace
          name = name.replace(/\s+/g, ' ');
          if(!map[name]){
            map[name] = { count: 0, link: link, title: title };
          }
          map[name].count += 1;
        });
      });

      var entries = Object.keys(map).map(function(k){ return { name: k, count: map[k].count, link: map[k].link, title: map[k].title }; });
      if(entries.length === 0){
        renderFallback(listEl, '尚無目的地分類。您可以在發佈文章時使用 category，例如 "destination:台北" 或直接使用城市名稱作為 category。');
        updateRssStatus('RSS 已載入，但未偵測到目的地分類。');
        return;
      }

      // 依出現次數排序，並截取最多 6 項
      entries.sort(function(a,b){ return b.count - a.count; });
      entries = entries.slice(0,6);

      // 建立呈現清單
      var ul = document.createElement('ul');
      ul.className = 'dest-preview-list';
      entries.forEach(function(e){
        var li = document.createElement('li');
        li.className = 'dest-preview-item';
        var a = document.createElement('a');
        a.href = e.link || '#';
        a.textContent = e.name;
        a.setAttribute('rel','noopener noreferrer');
        a.title = e.title || '';
        a.setAttribute('aria-label', (e.name || '') + (e.title ? '：' + e.title : ''));
        li.appendChild(a);
        if(e.title){
          var span = document.createElement('span');
          span.className = 'muted';
          span.textContent = ' — ' + e.title;
          li.appendChild(span);
        }
        ul.appendChild(li);
      });
      listEl.innerHTML = '';
      listEl.appendChild(ul);
      updateRssStatus('顯示 ' + entries.length + ' 個目的地預覽。');
    }).catch(function(err){
      console.warn('destinations-preview error', err);
      renderFallback(listEl, '無法載入目的地預覽（RSS 取得失敗）。您仍可透過 RSS 閱讀全文：rss.xml');
      updateRssStatus('RSS 載入失敗。');
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
