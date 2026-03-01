(function(){
  'use strict';

  // 將原本 index.html 中的內嵌搜尋建議行為抽出成可重用模組。
  // 只暴露一個初始化函式：window.initSearchRssSuggestions(options)
  // 並在沒有顯式呼叫時，自動對預設元素 (global-search-input / search-suggestions) 啟動。

  function ensureIndex(){
    if(window.__rssSearchIndex) return Promise.resolve(window.__rssSearchIndex);
    return fetch('/rss.xml').then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed');
      return resp.text();
    }).then(function(text){
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var items = Array.prototype.slice.call(doc.querySelectorAll('item')).map(function(it){
        var title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
        var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
        var desc = (it.querySelector('description') && it.querySelector('description').textContent || '').trim();
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        return { title: title || '無標題', link: (link||'#').trim(), desc: desc || '', cats: cats };
      });
      // 暫存於 window 以便其他現有腳本（若有）重用；這是受控的單一全域鍵。
      window.__rssSearchIndex = items;
      return items;
    }).catch(function(err){
      console.warn('RSS load for suggestions failed', err);
      window.__rssSearchIndex = [];
      return [];
    });
  }

  function escapeHtml(s){
    return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[m]; });
  }

  function initFor(inputId, ulId){
    var input = document.getElementById(inputId);
    var ul = document.getElementById(ulId);
    if(!input || !ul) return;
    var displayed = [];
    ul.hidden = true;

    function render(list){
      ul.innerHTML = '';
      if(!list || list.length === 0){ ul.hidden = true; input.setAttribute('aria-expanded','false'); return; }
      list.forEach(function(it, idx){
        var li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.tabIndex = -1;
        li.className = 'suggestion-item';
        li.dataset.idx = idx;
        li.innerHTML = '<strong>' + escapeHtml(it.title) + '</strong><br><span class="muted">' + escapeHtml((it.cats||[]).join(', ')) + '</span>';
        li.addEventListener('mousedown', function(e){ e.preventDefault(); if(it && it.link) window.location.href = it.link || '#'; });
        ul.appendChild(li);
      });
      ul.hidden = false;
      input.setAttribute('aria-expanded','true');
    }

    function filter(q){ if(!q) return []; var qq = q.toLowerCase(); return (displayed||[]).filter(function(it){ return (it.title + ' ' + (it.cats||[]).join(' ') + ' ' + (it.desc||'')).toLowerCase().indexOf(qq) !== -1; }).slice(0,8); }

    input.addEventListener('input', function(){
      var q = input.value.trim();
      if(!q){ ul.innerHTML = ''; ul.hidden = true; input.setAttribute('aria-expanded','false'); return; }
      ensureIndex().then(function(items){ displayed = items; render(filter(q)); }).catch(function(){
        // 若索引建立失敗，安全退回：不顯示建議，但保持搜尋行為（Enter 跳到搜尋結果頁）
        displayed = [];
        ul.innerHTML = '';
        ul.hidden = true;
      });
    });

    var sel = -1;
    input.addEventListener('keydown', function(e){
      var opts = ul.querySelectorAll('li');
      if(e.key === 'ArrowDown'){ e.preventDefault(); if(opts.length){ sel = Math.min(sel + 1, opts.length - 1); opts[sel].focus(); } }
      else if(e.key === 'ArrowUp'){ e.preventDefault(); if(opts.length){ sel = Math.max(sel - 1, 0); opts[sel].focus(); } }
      else if(e.key === 'Enter'){
        if(sel >= 0 && opts[sel]){ e.preventDefault(); var it = displayed[opts[sel].dataset.idx]; if(it && it.link) { window.location.href = it.link; } }
        else { var q = (input.value||'').trim(); if(q){ /* redirect to search-results as fallback */ window.location.href = '/search-results.html?q=' + encodeURIComponent(q); } }
      }
      else if(e.key === 'Escape'){ ul.innerHTML = ''; ul.hidden = true; input.setAttribute('aria-expanded','false'); }
    });

    document.addEventListener('click', function(ev){ if(!ul.contains(ev.target) && ev.target !== input){ ul.innerHTML = ''; ul.hidden = true; input.setAttribute('aria-expanded','false'); } });
  }

  // 曝露初始化函式，讓其他頁面（如 search-results.html）可重用
  function initSearchRssSuggestions(opts){
    opts = opts || {};
    var inputId = opts.inputId || 'global-search-input';
    var ulId = opts.ulId || 'search-suggestions';
    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', function(){ initFor(inputId, ulId); });
    } else { initFor(inputId, ulId); }
  }

  // 只暴露一個小而明確的全域鍵：initSearchRssSuggestions
  if(!window.initSearchRssSuggestions) window.initSearchRssSuggestions = initSearchRssSuggestions;

  // 預設自動啟動（對 index.html 的預設 id）
  initSearchRssSuggestions();

})();
