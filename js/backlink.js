/* 從工程頁（plan/）點進來時，在最上面放一顆「返回」。
   只有網址帶 ?from=plan 的那個分頁看得到（同分頁內繼續點也會保留），賓客不會看到。
   <script src="…/js/backlink.js" data-float> ＝ 浮在畫面左上角（首頁封面用） */
(function () {
  'use strict';
  var me = document.currentScript;
  var on = /[?&]from=plan\b/.test(location.search);
  try {
    if (on) sessionStorage.setItem('from-plan', '1');
    else on = sessionStorage.getItem('from-plan') === '1';
  } catch (e) { /* 無痕模式等情況：只看網址 */ }
  if (!on) return;

  var a = document.createElement('a');
  a.id = 'backToPlan';
  a.href = new URL('../plan/', me.src).href;
  a.textContent = '← 返回工程頁';
  a.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;' +
    'background:#1B2340;color:#fff;font:700 16px/1 "Noto Sans TC",sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25)';
  var box = document.createElement('div');
  box.style.cssText = me.hasAttribute('data-float')
    ? 'position:fixed;top:10px;left:10px;z-index:200'
    : 'width:100%;box-sizing:border-box;padding:10px 12px 0;align-self:flex-start;text-align:left';
  box.appendChild(a);
  document.body.insertBefore(box, document.body.firstChild);
})();
