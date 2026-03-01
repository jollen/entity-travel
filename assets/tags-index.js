(function(){
  // 輕量標籤索引：fetch /rss.xml，解析 category，顯示 tag 列表（每個 tag 指向 /tags/<slug>.html）
  // 若 RSS 無法取得，顯示友善錯誤訊息且不拋例外
  function slugify(s){
    return String(s || '')
      .toLowerCase()
      .trim()
      // 保留中文、英文、數字與連字號
      .replace(/[^\w\u4e00-\u9fa5\-]+/g, '-')
      .replace(/\-+/g, '-')
      .replace(/^\-+|\-+$/g, '');
  }

  function setMessage(el, msg){
    el.textContent = msg;
    el.className = 'muted';
  }

  document.addEventListener('DOMContentLoaded', function(){
    var out = document.getElementById('tag-list');
    if(!out) return;

    fetch('/rss.xml').then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      try{
        var doc = new DOMParser().parseFromString(text, 'application/xml');
        var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
        var counts = {};
        items.forEach(function(it){
          var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
          cats.forEach(function(c){ counts[c] = (counts[c]||0) + 1; });
        });

        var tags = Object.keys(counts).sort(function(a,b){
          var diff = counts[b] - counts[a];
          if(diff !== 0) return diff;
          return a.localeCompare(b);
        });

        if(tags.length === 0){
          setMessage(out, '尚無標籤。');
          return;
        }

        out.innerHTML = '';
        var ul = document.createElement('ul');
        ul.className = 'tag-index-list';
        tags.forEach(function(tag){
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '/tags/' + slugify(tag) + '.html';
          a.textContent = tag + ' (' + counts[tag] + ')';
          a.setAttribute('aria-label', '標籤 ' + tag + '，文章數 ' + counts[tag]);
          li.appendChild(a);
          ul.appendChild(li);
        });
        out.appendChild(ul);
      }catch(e){
        console.error('tags parse error', e);
        setMessage(out, '標籤目前無法載入');
      }
    }).catch(function(err){
      // 不拋例外，顯示友善訊息
      console.warn('tags fetch failed', err);
      setMessage(out, '標籤目前無法載入');
    });
  });
})();
