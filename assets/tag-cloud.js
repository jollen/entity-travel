// placeholder tag-cloud.js
// 若沒有更複雜行為，顯示簡單提示
document.addEventListener('DOMContentLoaded', function(){
  var el = document.getElementById('tag-cloud');
  if(el && el.textContent.trim() === '載入標籤中…') el.textContent = '（標籤將自 RSS 產生）';
});
