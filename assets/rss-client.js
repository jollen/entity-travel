(function(){
  // rss-client.js
  // Purpose: try /rss.xml first, on failure fall back to /sitemap.xml (parse <loc>),
  // and cache the resulting index in localStorage under key __rssSearchIndex.
  // Provides ensureIndex() which returns a Promise resolving to items array.

  var LS_KEY = '__rssSearchIndex';

  function safeParseJSON(s){
    try{ return JSON.parse(s); }catch(e){ return null; }
  }

  function readCache(){
    try{
      if(typeof localStorage === 'undefined') return null;
      var raw = localStorage.getItem(LS_KEY);
      var parsed = safeParseJSON(raw);
      if(Array.isArray(parsed)) return parsed;
    }catch(e){ /* ignore */ }
    return null;
  }

  function writeCache(items){
    try{
      if(typeof localStorage === 'undefined') return;
      localStorage.setItem(LS_KEY, JSON.stringify(items));
    }catch(e){ /* ignore (e.g. private mode) */ }
  }

  function parseRss(text){
    try{
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      var nodes = Array.prototype.slice.call(doc.querySelectorAll('item'));
      if(!nodes || nodes.length === 0) return null;
      return nodes.map(function(it){
        var title = (it.querySelector('title') && it.querySelector('title').textContent || '').trim();
        var link = (it.querySelector('link') && it.querySelector('link').textContent) || (it.querySelector('guid') && it.querySelector('guid').textContent) || '#';
        var desc = (it.querySelector('description') && it.querySelector('description').textContent || '').trim();
        var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
        var pubDate = (it.querySelector('pubDate') && it.querySelector('pubDate').textContent || '').trim();
        return { title: title || '無標題', link: (link||'#').trim(), desc: desc || '', cats: cats, pubDate: pubDate };
      });
    }catch(e){ return null; }
  }

  function parseSitemap(text){
    try{
      var doc = new DOMParser().parseFromString(text, 'application/xml');
      // prefer url > loc, but accept any <loc>
      var locs = Array.prototype.slice.call(doc.querySelectorAll('url > loc'));
      if(!locs || locs.length === 0){ locs = Array.prototype.slice.call(doc.querySelectorAll('loc')); }
      if(!locs || locs.length === 0) return null;
      return locs.map(function(n){
        var loc = (n.textContent || '').trim();
        // derive a simple title from the path if possible
        try{
          var url = new URL(loc, location.origin);
          var seg = url.pathname.replace(/\/+$/,'').split('/').filter(Boolean).pop() || url.hostname;
          var title = decodeURIComponent(seg).replace(/[-_]+/g, ' ');
        }catch(e){ var title = loc; }
        return { title: title || loc, link: loc, desc: '', cats: [], pubDate: '' };
      });
    }catch(e){ return null; }
  }

  function attemptFetchRss(){
    return fetch('/rss.xml', { credentials: 'same-origin' }).then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      var items = parseRss(text);
      if(!items || items.length === 0) throw new Error('RSS parse returned no items');
      return items;
    });
  }

  function attemptFetchSitemap(){
    return fetch('/sitemap.xml', { credentials: 'same-origin' }).then(function(resp){
      if(!resp.ok) throw new Error('Sitemap fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      var items = parseSitemap(text);
      if(!items) items = [];
      return items;
    });
  }

  // Public API: ensureIndex()
  function ensureIndex(){
    // If already on window, return it
    if(window.__rssSearchIndex) return Promise.resolve(window.__rssSearchIndex);
    // check localStorage cache
    var cached = readCache();
    if(cached && Array.isArray(cached)){
      window.__rssSearchIndex = cached;
      return Promise.resolve(cached);
    }
    // try RSS, fallback to sitemap, finally return empty array
    return attemptFetchRss().then(function(items){
      window.__rssSearchIndex = items;
      try{ writeCache(items); }catch(e){}
      return items;
    }).catch(function(){
      // RSS failed, try sitemap
      return attemptFetchSitemap().then(function(items){
        window.__rssSearchIndex = items || [];
        try{ writeCache(window.__rssSearchIndex); }catch(e){}
        return window.__rssSearchIndex;
      }).catch(function(err){
        // both failed
        console.warn('rss-client: both rss and sitemap failed', err);
        window.__rssSearchIndex = [];
        return [];
      });
    });
  }

  // Small helper: clear cache
  function clearIndexCache(){
    try{ if(typeof localStorage !== 'undefined') localStorage.removeItem(LS_KEY); }catch(e){}
    window.__rssSearchIndex = undefined;
  }

  // expose
  window.rssClient = window.rssClient || {};
  window.rssClient.ensureIndex = ensureIndex;
  window.rssClient.clearIndexCache = clearIndexCache;
  // backward compatibility: some inline scripts may call ensureIndex() global
  window.ensureIndex = ensureIndex;

})();