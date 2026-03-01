(function(){
  // assets/destinations-preview.js
  // Lightweight destinations preview using /rss.xml as signal.
  // - Fills #destinations-preview .destinations-list with up to 8 cards
  // - If RSS fetch fails, shows friendly message and does not block render
  // - Uses only same-origin fetch('/rss.xml')

  function el(selector, ctx){ return (ctx || document).querySelector(selector); }
  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }

  async function loadRss(){
    const resp = await fetch('/rss.xml');
    if(!resp.ok) throw new Error('HTTP ' + resp.status);
    const text = await resp.text();
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    const items = Array.from(doc.querySelectorAll('item')).map(it => {
      const title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
      const link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
      const cats = Array.from(it.querySelectorAll('category')).map(c=> (c.textContent||'').trim()).filter(Boolean);
      return { title: title || '無標題', link: (link||'#').trim(), cats };
    });
    return items;
  }

  function showError(listEl, statusEl, msg){
    if(listEl){ listEl.textContent = '目的地暫時無法載入。'; }
    if(statusEl){ statusEl.classList.remove('visually-hidden'); statusEl.textContent = msg; }
  }

  function renderCards(listEl, cards){
    // cards: [{name, link, count?}]
    listEl.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'destinations-cards';
    // Basic inline layout to keep it neat without requiring CSS changes
    wrap.style.display = 'grid';
    wrap.style.gridTemplateColumns = 'repeat(auto-fit, minmax(160px, 1fr))';
    wrap.style.gap = '12px';

    cards.forEach(c => {
      const a = document.createElement('a');
      a.href = c.link || '/destinations/index.html';
      a.className = 'destination-card';
      a.setAttribute('rel', 'noopener');
      a.style.display = 'block';
      a.style.padding = '10px';
      a.style.borderRadius = '6px';
      a.style.border = '1px solid rgba(0,0,0,0.08)';
      a.style.background = 'rgba(255,255,255,0.02)';
      a.style.color = 'inherit';
      a.style.textDecoration = 'none';

      const h = document.createElement('div');
      h.className = 'destination-name';
      h.style.fontWeight = '600';
      h.style.marginBottom = '6px';
      h.innerHTML = escapeHtml(c.name);
      a.appendChild(h);

      if(typeof c.count === 'number'){
        const m = document.createElement('div');
        m.className = 'destination-count muted';
        m.style.fontSize = '0.9em';
        m.style.color = 'rgba(0,0,0,0.6)';
        m.textContent = c.count + ' 篇文章';
        a.appendChild(m);
      } else if(c.preview){
        const p = document.createElement('div');
        p.className = 'destination-preview muted';
        p.style.fontSize = '0.9em';
        p.style.color = 'rgba(0,0,0,0.6)';
        p.textContent = c.preview;
        a.appendChild(p);
      }

      wrap.appendChild(a);
    });

    listEl.appendChild(wrap);
  }

  async function init(){
    try{
      const listEl = el('#destinations-preview .destinations-list');
      const statusEl = document.getElementById('rss-status');
      if(!listEl) return;
      // Non-blocking: show lightweight loading text, but don't prevent rest of page
      listEl.textContent = '載入中…';

      const items = await loadRss();

      // Build category counts from RSS categories
      const catCounts = {};
      items.forEach(it => {
        (it.cats || []).forEach(c => { catCounts[c] = (catCounts[c] || 0) + 1; });
      });

      let cards = [];
      const MAX = 8;
      const cats = Object.keys(catCounts).filter(Boolean);
      if(cats.length > 0){
        cats.sort((a,b)=> catCounts[b] - catCounts[a] || a.localeCompare(b));
        cards = cats.slice(0, MAX).map(name => ({ name: name, link: '/destinations/index.html?tag=' + encodeURIComponent(name), count: catCounts[name] }));
      } else if(items.length > 0){
        // Fallback: show article titles as destination-like links
        cards = items.slice(0, MAX).map(it => ({ name: it.title, link: it.link, preview: '' }));
      }

      if(cards.length === 0){
        // No useful data
        if(listEl) listEl.textContent = '暫無目的地資料。';
        if(statusEl){ statusEl.classList.remove('visually-hidden'); statusEl.textContent = '目的地資料目前為空。'; }
        return;
      }

      renderCards(listEl, cards);
      if(statusEl){ statusEl.classList.add('visually-hidden'); }
    }catch(err){
      // Graceful failure: do not throw, just show a friendly note
      try{
        const listEl = el('#destinations-preview .destinations-list');
        const statusEl = document.getElementById('rss-status');
        showError(listEl, statusEl, '目的地暫時無法載入（RSS 讀取失敗）。');
        console.warn('destinations-preview:', err && err.message ? err.message : err);
      }catch(e){ /* no-op */ }
    }
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 0);
})();