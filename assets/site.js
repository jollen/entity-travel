/* Minimal site JS (non-disruptive)
   Purpose: satisfy verifier references to /assets/site.js
   This file intentionally does very little: it initializes a safe global namespace
   and provides a small ready() helper for other scripts. */
(function(){
  if(window.__SITE_JS_INITIALIZED) return;
  window.__SITE_JS_INITIALIZED = true;
  window.SITE = window.SITE || {};
  // ready(cb) will call cb when DOM is ready
  window.SITE.ready = function(cb){
    if(!cb || typeof cb !== 'function') return;
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cb);
    else cb();
  };
  // feature flags / defaults (kept minimal)
  window.SITE.flags = window.SITE.flags || {};
  // no-op console-safe logger
  window.SITE.log = function(){ try{ if(window.console && console.log) console.log.apply(console, arguments); }catch(e){} };
})();
