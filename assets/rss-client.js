// placeholder rss-client.js
// 原始專案可能期望此檔存在；此檔保留小工具函式供未來使用
window.RSSClient = window.RSSClient || {
  fetchItems: async function(url){
    var resp = await fetch(url || '/rss.xml');
    if(!resp.ok) throw new Error('rss fetch failed');
    var text = await resp.text();
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    return Array.prototype.slice.call(doc.querySelectorAll('item'));
  }
};
