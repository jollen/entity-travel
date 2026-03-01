(function(){
  // 輕量目的地行程預覽（從 /rss.xml 抽取標題、描述、分類），在 index.html 的 #destinations-preview 中顯示。
  'use strict';
  var container = document.querySelector('#destinations-preview .destinations-list');
  var rssStatus = document.getElementById('rss-status');
  if(!container) return;

  function setStatus(msg, show){ if(!rssStatus) return; rssStatus.textContent = msg || ''; if(typeof show === 'boolean'){ rssStatus.classList.toggle('visually-hidden', !show); } }
  function truncate(s, n){ if(!s) return ''; if(s.length <= n) return s; return s.slice(0, n).trim().replace(/\s+$/,'') + '…'; }
  function escapeHtml(s){ return String(s||'').replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }

  setStatus('載入目的地預覽…', true);

  fetch('/rss.xml').then(function(resp){
    if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
    return resp.text();
  }).then(function(text){
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    var items = Array.prototype.slice.call(doc.querySelectorAll('item')).map(function(it){
      var title = (it.querySelector('title') && it.querySelector('title').textContent||'').trim();
      var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
      var desc = (it.querySelector('description') && it.querySelector('description').textContent||'').trim();
      var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
      return { title: title||'無標題', link: (link||'#').trim(), desc: desc||'', cats: cats };
    });

    if(!items || items.length === 0){
      container.innerHTML = '<div class="fallback">目前沒有可預覽的目的地行程。</div>';
      setStatus('未找到 RSS 條目。', true);
      return;
    }

    // 選出具有分類的優先顯示（更可能為目的地/行程），否則使用前 N 筆
    var prioritized = items.filter(function(i){ return (i.cats||[]).length > 0; });
    var list = (prioritized.length > 0 ? prioritized : items).slice(0, 6);

    container.innerHTML = '';
    list.forEach(function(it, idx){
      var card = document.createElement('article');
      card.className = 'itinerary-card';
      card.setAttribute('data-idx', idx);

      var h = document.createElement('h3');
      var a = document.createElement('a');
      a.href = it.link || '#';
      a.textContent = it.title || '無標題';
      a.setAttribute('rel', 'noopener noreferrer');
      h.appendChild(a);
      card.appendChild(h);

      if(it.cats && it.cats.length){
        var meta = document.createElement('div');
        meta.className = 'itinerary-cats muted';
        meta.textContent = it.cats.join(', ');
        card.appendChild(meta);
      }

      var excerpt = document.createElement('div');
      excerpt.className = 'itinerary-excerpt';
      var short = truncate(it.desc.replace(/\s+/g,' ').trim(), 180);
      excerpt.textContent = short || ''; 
      card.appendChild(excerpt);

      var controls = document.createElement('div');
      controls.className = 'itinerary-controls';

      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'itinerary-toggle';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = '展開';

      var readMore = document.createElement('a');
      readMore.className = 'itinerary-link';
      readMore.href = it.link || '#';
      readMore.textContent = '閱讀原文';
      readMore.setAttribute('rel','noopener noreferrer');

      controls.appendChild(toggle);
      controls.appendChild(document.createTextNode(' '));
      controls.appendChild(readMore);
      card.appendChild(controls);

      // 隱藏完整描述（可展開）
      var fullDesc = document.createElement('div');
      fullDesc.className = 'itinerary-full-desc visually-hidden';
      // 為安全起見使用 textContent 而非 innerHTML
      fullDesc.textContent = it.desc || '';
      card.appendChild(fullDesc);

      toggle.addEventListener('click', function(){
        var expanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        toggle.textContent = expanded ? '展開' : '收合';
        fullDesc.classList.toggle('visually-hidden');
        // 當展開時，若 text 很短則不滾動
        if(!expanded) fullDesc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      container.appendChild(card);
    });

    setStatus('', false);
  }).catch(function(err){
    console.warn('itineraries: RSS load failed', err);
    container.innerHTML = '<div class="fallback">無法載入目的地預覽（RSS 無法取得或格式錯誤）。</div>';
    setStatus('無法讀取 RSS，已顯示備援內容。', true);
  });

  // 提供一個簡單的自檢，供開發者在 console 使用
  window.__loadItinerariesForDebug = function(){ console.log('itineraries: container', container); };
})();
