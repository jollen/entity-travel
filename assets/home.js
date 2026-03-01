// placeholder home.js
// 載入 RSS 並更新首頁區塊的簡易行為
document.addEventListener('DOMContentLoaded', function(){
  var el = document.getElementById('latest-posts');
  if(el) el.innerHTML = '<div class="fallback">若要顯示最新文章，請確保 /rss.xml 可用。</div>';
});
