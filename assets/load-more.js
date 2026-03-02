(function(){
  // load-more.js
  // 根據 /rss.xml 以分頁方式載入並 append 到 #latest-posts
  function parseRSS(text){
    try{
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = Array.prototype.slice.call(doc.querySelectorAll('item')).map(function(it){
        var titleEl = it.querySelector('title');
        var linkEl = it.querySelector('link');
        var guidEl = it.querySelector('guid');
        var descEl = it.querySelector('description');
        var pubEl = it.querySelector('pubDate');
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        var title = titleEl && titleEl.textContent ? titleEl.textContent.trim() : '無標題';
        var link = (linkEl && linkEl.textContent) || (guidEl && guidEl.textContent) || '#';
        var desc = descEl && descEl.textContent ? descEl.textContent.trim() : '';
        var pubDate = pubEl && pubEl.textContent ? pubEl.textContent.trim() : '';
        return { title: title, link: (link||'#').trim(), desc: desc, cats: cats, pubDate: pubDate };
      });
      return items;
    }catch(e){
      console.warn('parseRSS error', e);
      return [];
    }
  }

  function safeText(str){ return String(str || ''); }

  document.addEventListener('DOMContentLoaded', function(){
    var btn = document.getElementById('load-more-btn');
    var status = document.getElementById('load-more-status');
    var container = document.getElementById('latest-posts');
    if(!btn || !container) return;

    var pageSize = parseInt(btn.getAttribute('data-page-size') || '5', 10) || 5;
    var state = { items: [], index: 0, loading: false };

    function setStatus(msg, isError){
      if(!status) return;
      status.textContent = msg || '';
      status.style.color = isError ? '#b00' : '';
    }

    function fetchRSS(){
      return fetch('/rss.xml', {cache: 'no-cache'}).then(function(resp){
        if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
        return resp.text();
      }).then(function(text){
        state.items = parseRSS(text);
        return state.items;
      });
    }

    function createItemNode(it){
      var wrap = document.createElement('article');
      wrap.className = 'post-item';

      var h = document.createElement('h3');
      var a = document.createElement('a');
      a.href = it.link || '#';
      a.textContent = safeText(it.title || '無標題');
      a.setAttribute('rel','noopener noreferrer');
      h.appendChild(a);
      wrap.appendChild(h);

      if(it.pubDate){
        try{
          var dt = new Date(it.pubDate);
          if(!isNaN(dt.getTime())){
            var t = document.createElement('time');
            t.dateTime = dt.toISOString();
            t.textContent = dt.toLocaleDateString(window.LOCALE || 'zh-TW', { year:'numeric', month:'short', day:'numeric' });
            t.className = 'muted result-date';
            wrap.appendChild(t);
          }
        }catch(e){}
      }

      if(it.desc){
        var p = document.createElement('p');
        p.className = 'muted';
        // desc from RSS may contain markup; insert as text to avoid unexpected scripts
        p.textContent = it.desc;
        wrap.appendChild(p);
      }

      if(it.cats && it.cats.length){
        var tags = document.createElement('div');
        tags.className = 'result-tags';
        it.cats.forEach(function(c){
          var span = document.createElement('span');
          span.className = 'tag-inline';
          span.textContent = c;
          tags.appendChild(span);
          tags.appendChild(document.createTextNode(' '));
        });
        wrap.appendChild(tags);
      }

      return wrap;
    }

    function appendItems(list){
      list.forEach(function(it){
        var node = createItemNode(it);
        container.appendChild(node);
      });
    }

    function loadMore(){
      if(state.loading) return;
      state.loading = true;
      btn.disabled = true;
      setStatus('載入中…');

      var ensure = state.items.length ? Promise.resolve(state.items) : fetchRSS();
      ensure.then(function(items){
        if(!items || items.length === 0){
          setStatus('目前找不到文章。');
          btn.disabled = true;
          btn.setAttribute('aria-disabled', 'true');
          return;
        }
        var start = state.index;
        var end = Math.min(items.length, start + pageSize);
        var slice = items.slice(start, end);
        appendItems(slice);
        state.index = end;
        if(state.index >= items.length){
          setStatus('已顯示全部文章。');
          btn.disabled = true;
          btn.setAttribute('aria-disabled', 'true');
        }else{
          setStatus('顯示 ' + state.index + ' / ' + items.length + ' 篇文章。');
          btn.disabled = false;
        }
      }).catch(function(err){
        console.error('load-more fetch error', err);
        setStatus('無法載入更多文章，請稍後再試。', true);
        btn.disabled = false;
      }).finally(function(){ state.loading = false; });
    }

    btn.addEventListener('click', function(){ loadMore(); });

    // 如果初始內容為空，自動載入第一批，這樣使用者會立刻看到文章並且可按載入更多
    try{
      if(container.children.length === 0){
        loadMore();
      }
    }catch(e){ /* ignore */ }
  });
})();
