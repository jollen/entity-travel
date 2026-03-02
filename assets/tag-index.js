(function(){
  'use strict';
  function qs(sel){ return document.querySelector(sel); }
  function el(tag, props, text){ var e = document.createElement(tag); if(props){ Object.keys(props).forEach(function(k){ e.setAttribute(k, props[k]); }); } if(text) e.textContent = text; return e; }

  function renderCloud(container, tags){
    container.innerHTML = '';
    if(!tags || Object.keys(tags).length === 0){
      container.textContent = '尚無標籤。';
      return;
    }
    // Convert to array and sort by count desc
    var arr = Object.keys(tags).map(function(k){ return { name: k, count: tags[k] }; });
    arr.sort(function(a,b){ return b.count - a.count; });
    // Compute simple relative size
    var counts = arr.map(function(a){ return a.count; });
    var max = Math.max.apply(null, counts);
    arr.forEach(function(item){
      var a = document.createElement('a');
      a.href = '/search-results.html?q=' + encodeURIComponent(item.name);
      a.className = 'tag-cloud-item';
      // size from 0.85 to 1.6
      var size = 0.85 + (item.count / (max || 1)) * 0.75;
      a.style.fontSize = size.toFixed(2) + 'rem';
      a.style.margin = '4px 6px';
      a.setAttribute('aria-label', item.name + '（' + item.count + ' 篇）');
      a.textContent = item.name + ' (' + item.count + ')';
      container.appendChild(a);
    });
  }

  function showMessage(msg, isError){
    var m = qs('#tag-cloud-message'); if(!m) return; m.textContent = msg || ''; if(isError) m.style.color = '#a00'; else m.style.color = '#666';
  }

  function parseRSS(text){
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
    var tags = {};
    items.forEach(function(it){
      var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
      // some feeds use dc:subject or other tag names; also check <tags> or <categories>
      if(cats.length === 0){
        var alt = Array.prototype.slice.call(it.getElementsByTagName('tags')).map(function(n){ return (n.textContent||'').trim(); }).filter(Boolean);
        alt.forEach(function(t){ cats.push(t); });
      }
      cats.forEach(function(c){ tags[c] = (tags[c]||0) + 1; });
    });
    return tags;
  }

  document.addEventListener('DOMContentLoaded', function(){
    var container = qs('#tag-cloud');
    if(!container){ return; }
    fetch('/rss.xml', {cache: 'no-cache'}).then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      try{
        var tags = parseRSS(text);
        renderCloud(container, tags);
        var total = Object.keys(tags).reduce(function(s,k){ return s + tags[k]; }, 0);
        if(total === 0){ showMessage('RSS 中未發現標籤 (category)。'); }
        else{ showMessage('已從 RSS 建立標籤雲，共 ' + Object.keys(tags).length + ' 個標籤。'); }
      }catch(err){
        console.warn('tag-index parse error', err);
        container.textContent = '無法解析 RSS 中的標籤。';
        showMessage('無法解析 RSS，請稍後再試或直接使用 RSS 檢視文章。', true);
      }
    }).catch(function(err){
      console.warn('tag-index load error', err);
      container.textContent = '無法載入標籤（無法取得 RSS）。';
      showMessage('無法取得 RSS（伺服器或網路問題）。若您有本機副本，請確認 /rss.xml 可存取。', true);
    });
  });
})();
