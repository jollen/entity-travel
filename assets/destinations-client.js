(function(){
  // destinations-client.js
  // 輕量 client：從 /rss.xml 擷取 category（或自訂 <destination>）作為目的地索引
  // 若 RSS 取得失敗或無資料，會顯示友善錯誤文字；頁面保有無 JS 的 fallback。

  function slugify(s){
    return String(s || '').toLowerCase().trim().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function escapeHtml(s){
    return String(s || '').replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; });
  }

  function setStatus(msg){
    var el = document.getElementById('destinations-status');
    if(el) el.textContent = msg;
  }

  function renderList(map){
    var listEl = document.getElementById('destinations-list');
    if(!listEl) return;
    listEl.innerHTML = '';
    var entries = Object.keys(map).map(function(k){ return { name: k, count: map[k] }; });
    entries.sort(function(a,b){ return b.count - a.count || a.name.localeCompare(b.name); });
    if(entries.length === 0){ setStatus('尚無可用的目的地資訊。'); return; }
    setStatus('共找到 ' + entries.length + ' 個目的地。');
    entries.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a');
      var slug = slugify(it.name);
      // 以標籤頁為目標（如 /tags/<slug>/），若未提供，可以使用搜尋頁或文章列表的篩選
      a.href = '/tags/' + encodeURIComponent(slug) + '/';
      a.textContent = it.name + ' (' + it.count + ')';
      a.setAttribute('rel','bookmark');
      li.appendChild(a);
      listEl.appendChild(li);
    });
  }

  function tryParseDestinationsFromItem(item){
    var names = [];
    // categories
    var cats = Array.prototype.slice.call(item.getElementsByTagName('category')) || [];
    cats.forEach(function(c){ if(c && c.textContent) names.push(c.textContent.trim()); });
    // support optional custom <destination> tags inside RSS (non-standard)
    var dests = Array.prototype.slice.call(item.getElementsByTagName('destination')) || [];
    dests.forEach(function(d){ if(d && d.textContent) names.push(d.textContent.trim()); });
    return names.filter(Boolean);
  }

  function buildMapFromRss(xmlText){
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlText, 'application/xml');
    var items = Array.prototype.slice.call(doc.getElementsByTagName('item')) || [];
    var map = {};
    items.forEach(function(it){
      var names = tryParseDestinationsFromItem(it);
      names.forEach(function(n){ map[n] = (map[n] || 0) + 1; });
    });
    return map;
  }

  function load(){
    setStatus('正在從 RSS 建立目的地索引…');
    fetch('/rss.xml', {cache: 'no-cache'}).then(function(resp){
      if(!resp.ok) throw new Error('RSS 回應錯誤：' + resp.status);
      return resp.text();
    }).then(function(text){
      try{
        var map = buildMapFromRss(text);
        renderList(map);
      }catch(e){
        console.warn('解析 RSS 時發生錯誤', e);
        setStatus('解析 RSS 時發生錯誤，請稍後再試。');
      }
    }).catch(function(err){
      console.warn('無法載入 RSS', err);
      setStatus('無法取得 RSS；您可以透過 RSS 訂閱或造訪文章清單。');
    });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', load);
  }else load();
})();
