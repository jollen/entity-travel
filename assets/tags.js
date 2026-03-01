(function(){
  function qs(sel, ctx){ return (ctx||document).querySelector(sel); }
  function escapeHtml(s){ return String(s).replace(/[&<>\"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }
  function makeTagLink(tag){
    // Link to per-tag page; if those pages are not present, consumers can change to query string.
    var href = '/tags/' + encodeURIComponent(tag) + '.html';
    return href;
  }

  function renderTagCloud(container, tags){
    container.innerHTML = '';
    var ul = document.createElement('ul');
    ul.className = 'tag-cloud-list';
    Object.keys(tags).sort(function(a,b){ return tags[b]-tags[a] || a.localeCompare(b); }).forEach(function(tag){
      var li = document.createElement('li');
      li.className = 'tag-item';
      var a = document.createElement('a');
      a.href = makeTagLink(tag);
      a.textContent = tag + ' (' + tags[tag] + ')';
      a.setAttribute('aria-label', '標籤 ' + tag + '，文章數 ' + tags[tag]);
      li.appendChild(a);
      ul.appendChild(li);
    });
    container.appendChild(ul);
  }

  function showError(){
    var err = qs('#tags-error');
    var loading = qs('#tags-loading');
    var list = qs('#tags-list');
    if(loading) loading.style.display = 'none';
    if(list) list.style.display = 'none';
    if(err) err.style.display = ''; // show
  }

  function showEmpty(){
    var loading = qs('#tags-loading');
    var list = qs('#tags-list');
    if(loading) loading.style.display = 'none';
    if(list) list.textContent = '尚無標籤。';
  }

  function init(){
    var loading = qs('#tags-loading');
    var list = qs('#tags-list');
    var err = qs('#tags-error');
    if(loading) loading.style.display = '';
    if(list) list.style.display = '';

    fetch('/rss.xml').then(function(resp){
      if(!resp.ok) throw new Error('RSS fetch failed: ' + resp.status);
      return resp.text();
    }).then(function(text){
      try{
        var doc = new DOMParser().parseFromString(text, 'application/xml');
        var items = Array.prototype.slice.call(doc.querySelectorAll('item'));
        if(!items || items.length === 0) return showEmpty();
        var tagsCount = {};
        items.forEach(function(it){
          var cats = Array.prototype.slice.call(it.querySelectorAll('category')).map(function(c){ return (c.textContent||'').trim(); }).filter(Boolean);
          cats.forEach(function(c){ tagsCount[c] = (tagsCount[c]||0) + 1; });
        });
        if(Object.keys(tagsCount).length === 0) return showEmpty();
        renderTagCloud(list, tagsCount);
        if(loading) loading.style.display = 'none';
        if(err) err.style.display = 'none';
      }catch(e){
        console.warn('tags: parse error', e);
        showError();
      }
    }).catch(function(err){
      console.warn('tags: fetch error', err);
      showError();
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
