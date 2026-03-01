(function(){
  // 標籤索引：以 /rss.xml 為資料來源，建立標籤與計數，並連結到 /search.html?q=標籤名
  document.addEventListener('DOMContentLoaded', function(){
    var container = document.getElementById('tag-list');
    var errEl = document.getElementById('tag-error');
    if(!container) return;

    function showError(msg){
      try{ if(errEl){ errEl.textContent = msg; errEl.style.display = 'block'; } }catch(e){}
      container.innerHTML = '';
    }

    fetch('/rss.xml').then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
      var counts = {};
      items.forEach(function(it){
        Array.prototype.forEach.call(it.querySelectorAll('category'), function(c){
          var t = (c.textContent || '').trim();
          if(t) counts[t] = (counts[t] || 0) + 1;
        });
      });

      var tags = Object.keys(counts).sort(function(a,b){
        var d = counts[b] - counts[a];
        if(d !== 0) return d;
        return a.localeCompare(b);
      });

      container.innerHTML = '';
      if(tags.length === 0){
        container.textContent = '尚無標籤。';
        return;
      }

      var ul = document.createElement('ul');
      ul.className = 'tag-index-list';
      tags.forEach(function(tag){
        var li = document.createElement('li');
        var a = document.createElement('a');
        // 前往站內搜尋，使用 q 參數以相容現有搜尋頁面
        a.href = '/search.html?q=' + encodeURIComponent(tag);
        a.textContent = tag + ' (' + counts[tag] + ')';
        a.setAttribute('rel', 'noopener');
        li.appendChild(a);
        ul.appendChild(li);
      });
      container.appendChild(ul);
    }).catch(function(e){
      console.warn('tag-index: RSS load failed', e);
      showError('標籤暫時無法載入。');
    });
  });
})();
