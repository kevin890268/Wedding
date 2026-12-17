/* 座位查詢：輸入姓名 → 算 SHA-256 → 對 seating-data.js 裡的雜湊表。
   公開的 repo 裡只有「雜湊 → 桌號」，看不到名單。名單與產生方式見 tools/seating-build.mjs。 */
(function () {
  'use strict';
  var S = window.SEATING || { salt: '', map: {} };
  var form = document.getElementById('seatForm');
  var input = document.getElementById('seatName');
  var out = document.getElementById('seatResult');

  function norm(s) { return s.normalize('NFKC').replace(/\s+/g, '').toLowerCase(); }
  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var raw = input.value.trim();
    var name = norm(raw);
    if (!name) return;
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(S.salt + name)).then(function (buf) {
      var t = S.map[hex(buf)];
      out.innerHTML = t
        ? '<div class="who">' + esc(raw) + ' 您好，您的座位在</div><div class="table">' + esc(String(t)) + '<small>桌</small></div>'
        : '<div class="none">找不到「' + esc(raw) + '」。<br>請確認姓名是否與出席回覆一致，<br>或到現場簽到處詢問。</div>';
    });
  });
})();
