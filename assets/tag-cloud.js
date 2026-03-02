(function(){
  function slugify(s){
    return encodeURIComponent(String(s).trim().toLowerCase().replace(/\s+/g,'-').replace(/[^\w\-]/g,''));
  }
  function byId(id){ return document.getElementById(id); }
  function showMessage(container, msg){ if(container){ container.textContent = msg; } }
  function renderTagCloud(container, map){
    container.innerHTML = '';
    var tags = Object.keys(map).sort(function(a,b){ return map[b]-map[a] || a.localeCompare(b); });
    if(tags.length === 0){ showMessage(container, '尚無標籤。'); return; }
    tags.forEach(function(t){
      var a = document.createElement('a');
      a.href = '/search.html?tag=' + encodeURIComponent(t);
      a.className = 'tag-cloud-item';
      a.textContent = t + ' (' + map[t] + ')';
      a.setAttribute('aria-label', '標籤 ' + t + '，文章 ' + map[t]);
      container.appendChild(a);
      container.appendChild(document.createTextNode(' '));
    });
  }

  function load(){
    var container = byId('tag-cloud');
    if(!container) return;
    container.textContent = '載入中…';

    fetch('/rss.xml').then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
      var map = {};
      items.forEach(function(it){
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        cats.forEach(function(c){ map[c] = (map[c]||0) + 1; });
      });
      renderTagCloud(container, map);
    }).catch(function(err){
      console.warn('tag-cloud load failed', err);
      showMessage(container, '標籤載入失敗');
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
