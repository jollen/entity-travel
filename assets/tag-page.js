(function(){
  // Lightweight tag page renderer using /rss.xml as data source.
  // Expects the page to set the tag on <body data-tag="..."> or window.__tag
  function byTag(items, tag){
    if(!tag) return [];
    var t = tag.toLowerCase();
    return items.filter(function(it){
      var cats = (it.cats || []).map(function(c){ return (c||'').toLowerCase(); });
      return cats.indexOf(t) !== -1;
    });
  }

  function parseRss(text){
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    var items = Array.prototype.slice.call(doc.querySelectorAll('item')).map(function(it){
      var title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
      var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
      var desc = (it.querySelector('description') && it.querySelector('description').textContent || '').trim();
      var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
      var pubDate = (it.querySelector('pubDate') && it.querySelector('pubDate').textContent || '').trim();
      return { title: title || '無標題', link: (link||'#').trim(), desc: desc || '', cats: cats, pubDate: pubDate };
    });
    return items;
  }

  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }

  function renderList(target, items, tag){
    target.innerHTML = '';
    var h = document.createElement('h2');
    h.textContent = '標籤：' + tag;
    target.appendChild(h);
    if(!items || items.length === 0){
      var p = document.createElement('div');
      p.className = 'fallback';
      p.textContent = '尚無文章標記為「' + tag + '」。若您預期有文章，請確認 RSS 中包含對應的 <category> 標籤。';
      target.appendChild(p);
      return;
    }
    var ul = document.createElement('ul');
    ul.className = 'list';
    items.forEach(function(it){
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = it.link || '#';
      a.innerHTML = escapeHtml(it.title);
      a.setAttribute('rel','noopener noreferrer');
      li.appendChild(a);
      if(it.pubDate){
        try{
          var dt = new Date(it.pubDate);
          if(!isNaN(dt.getTime())){
            var d = document.createElement('div');
            d.className = 'muted result-date';
            d.textContent = dt.toLocaleDateString(window.SEARCH_DATE_LOCALE || 'zh-TW', { year:'numeric', month:'short', day:'numeric' });
            li.appendChild(d);
          }
        }catch(e){}
      }
      if(it.desc){
        var p = document.createElement('p');
        p.className = 'muted';
        p.innerHTML = escapeHtml(it.desc).slice(0,300) + (it.desc.length>300? '…':'');
        li.appendChild(p);
      }
      if(it.cats && it.cats.length){
        var wrap = document.createElement('div');
        wrap.className = 'result-tags';
        it.cats.forEach(function(c){
          var b = document.createElement('a');
          b.href = '/tags/' + encodeURIComponent(c.toLowerCase()) + '/';
          b.className = 'tag-inline';
          b.textContent = c;
          b.setAttribute('rel','noopener noreferrer');
          wrap.appendChild(b);
          wrap.appendChild(document.createTextNode(' '));
        });
        li.appendChild(wrap);
      }
      ul.appendChild(li);
    });
    target.appendChild(ul);
  }

  function init(){
    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', init);
      return;
    }
    var tag = (document.body && document.body.dataset && document.body.dataset.tag) || window.__tag || '';
    tag = (tag || '').toString().trim();
    var region = document.getElementById('tag-posts');
    if(!region){ console.warn('tag-page: missing #tag-posts'); return; }
    region.innerHTML = '載入中…';
    fetch('/rss.xml').then(function(resp){ if(!resp.ok) throw new Error('RSS fetch failed'); return resp.text(); }).then(function(text){
      var items = parseRss(text);
      var matched = byTag(items, tag);
      renderList(region, matched, tag || '（未指定）');
    }).catch(function(err){
      console.warn('tag-page: RSS load failed', err);
      region.innerHTML = '<div class="fallback">無法取得 RSS（請稍後再試）。</div>';
    });
  }

  // start
  init();
})();