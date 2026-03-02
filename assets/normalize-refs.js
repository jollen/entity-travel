(function(){
  // normalize-refs.js
  // 將各種相對或相混用的 assets 路徑統一成 /assets/...
  function normalizeOnce(){
    try{
      var nodes = document.querySelectorAll('link[href],script[src],img[src]');
      Array.prototype.forEach.call(nodes, function(el){
        ['href','src'].forEach(function(attr){
          var v = el.getAttribute(attr);
          if(!v) return;
          // 常見情況： ../assets/...  ./assets/...  assets/...
          if(v.indexOf('../assets/') === 0) {
            el.setAttribute(attr, '/assets/' + v.slice('../assets/'.length));
            return;
          }
          if(v.indexOf('./assets/') === 0) {
            el.setAttribute(attr, '/assets/' + v.slice('./assets/'.length));
            return;
          }
          if(v.indexOf('assets/') === 0) {
            el.setAttribute(attr, '/assets/' + v.slice('assets/'.length));
            return;
          }
          // fallback: replace any leading ./ or ../ then assets/
          var replaced = v.replace(/^(?:\.\.\/|\.\/)?assets\//, '/assets/');
          if(replaced !== v) el.setAttribute(attr, replaced);
        });
      });
    }catch(e){
      // fail safe: do nothing
      if(window.console && console.warn) console.warn('normalize-refs failed', e);
    }
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', normalizeOnce);
  } else {
    // run asap
    normalizeOnce();
  }
})();
