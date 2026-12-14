/* =========================================================================
   crew/data.js — 工作人員頁的內容。流程、物品狀態、人選有變就改這裡。
   川門子的幾個關鍵時間跟工程頁共用：改 plan/plan-core.js 的 TIMES。
   這個網頁是公開的：不放電話、不放禮金金額與保管方式。
   ========================================================================= */
(function () {
'use strict';
var T = window.PLAN.TIMES;

window.CREW = {
  updated: '2026-12-08',
  date: '2027-04-17',

  /* who 欄位用這裡的 id */
  roles: [
    { id:'all',    name:'全部' },
    { id:'helper', name:'婚禮小幫手' },
    { id:'mc',     name:'主持人' },
    { id:'makeup', name:'新秘' },
    { id:'photo',  name:'攝影' },
    { id:'gift',   name:'收禮組' },
    { id:'family', name:'家人' }
  ],

  /* start 用 24 小時制（判斷「現在」用）；end 可省略 */
  timeline: [
    { place:'福容飯店', start:'04:00', title:'新娘梳化（龍鳳袍造型）', who:['makeup','family'] },
    { place:'福容飯店', start:'06:50', end:'07:35', title:'文定', who:['family','photo','makeup'],
      steps:['媒人介紹雙方、說吉祥話','好命婆牽新娘出來奉甜茶','壓茶甌','坐高腳椅、互戴戒指','雙方媽媽為新人戴金飾','家族大合照'] },
    { place:'福容飯店', start:'07:35', end:'07:50', title:'龍鳳袍拍照', who:['photo','family'] },
    { place:'福容飯店', start:'07:50', end:'08:30', title:'新娘換白紗、改髮型', who:['makeup'] },
    { place:'福容飯店', start:'07:50', end:'08:30', title:'迎娶準備', who:['family'],
      steps:['新郎下樓、帶捧花','禮車 8:20 前到、車彩佈置好','闖關和端橘子的家人就位'] },
    { place:'福容飯店', start:'08:30', end:'08:55', title:'迎娶', who:['family','photo'],
      steps:['男方下車','晚輩開車門、端橘子','闖關（約 15 分鐘）','新郎獻捧花'] },
    { place:'福容飯店', start:'08:55', end:'09:05', title:'白紗拍照', who:['photo','makeup'] },
    { place:'福容飯店', start:'09:05', end:'09:20', title:'拜別出門', who:['family','photo','makeup'],
      steps:['拜別父母','父親蓋頭紗','好命婆撐米篩或黑傘送上車','帶路雞上車','車開後丟扇子'] },
    { place:'路上', start:'09:20', end:T.arrive, title:'前往川門子（30–40 分鐘）', who:['family','makeup','photo','gift'] },

    { place:'川門子', start:T.arrive, title:'新娘抵達，過火爐、踩瓦片', who:['family','photo','helper'], note:'能不能做，要先問餐廳。' },
    { place:'川門子', start:T.arrive, end:'10:20', title:'新娘換重婚紗', who:['makeup'] },
    { place:'川門子', start:T.rehearsal, end:T.doors, title:'主走道彩排', who:['mc','makeup','photo','helper'],
      note:'廳內不能有任何賓客。' },
    { place:'川門子', start:T.doors, title:'開放入場', who:['gift','family','helper','mc'], note:'雙方父母先在背板前迎賓。' },
    { place:'川門子', start:T.doors, end:T.greet, title:'新娘換輕婚紗', who:['makeup'] },
    { place:'川門子', start:T.doors, end:T.banquet, title:'收禮檯開張', who:['gift'],
      steps:['每位賓客都要報到','喜餅照名單發','表妹收禮金：一人收、一人記'] },
    { place:'川門子', start:T.greet, end:T.redress, title:'新人在背板前迎賓、新娘發喜糖', who:['photo','gift','helper','family'],
      note:'喜糖快發完時，妹妹、妹婿組從收禮桌補給新娘。' },
    { place:'川門子', start:'11:30', title:'調酒機開始', who:['helper'] },
    { place:'川門子', start:T.redress, end:'12:20', title:'新娘換重婚紗', who:['makeup'] },
    { place:'川門子', start:T.banquet, title:'新人進場、開席', who:['mc','photo','makeup','family','helper'],
      note:'新娘休息室 → 主走道 → 舞台。' },
    { place:'川門子', start:T.banquet, title:'收禮檯收攤', who:['gift'], note:'沒有人再來就收，之後照新人當面交代的做。' },
    { place:'川門子', start:'15:00', title:'送客、接駁回程', who:['family','photo','helper'] }
  ],

  /* owner＝誰準備、keeper＝給誰保管、place＝當天在哪。
     status：todo 還沒準備｜book 待訂｜ask 待確認｜venue 廠商或場地提供｜ready 已備好｜there 已送到 */
  items: [
    { group:'新娘禮服', name:'龍鳳袍與頭飾', owner:'新娘', keeper:'待定', place:'福容套房', status:'todo' },
    { group:'新娘禮服', name:'輕婚紗（迎娶白紗）', owner:'J2+', keeper:'待定', place:'福容套房', status:'venue' },
    { group:'新娘禮服', name:'頭紗', owner:'J2+', keeper:'待定', place:'福容套房', status:'venue' },
    { group:'新娘禮服', name:'手套', owner:'J2+', keeper:'待定', place:'福容套房', status:'venue' },
    { group:'新娘禮服', name:'披肩', owner:'J2+', keeper:'待定', place:'福容套房', status:'venue' },
    { group:'新娘禮服', name:'重婚紗', owner:'Livia', keeper:'待定', place:'川門子新娘休息室（10:00 前到）', status:'venue' },
    { group:'新娘禮服', name:'二進禮服', owner:'J2+', keeper:'待定', place:'川門子新娘休息室', status:'venue' },
    { group:'新娘禮服', name:'送客禮服', owner:'Livia', keeper:'待定', place:'川門子新娘休息室', status:'venue' },

    { group:'福容：前一晚帶到房間', name:'新娘婚鞋（已購買）', owner:'ReSarah', keeper:'待定', place:'福容套房', status:'ready' },
    { group:'福容：前一晚帶到房間', name:'訂婚紅鞋（租）', owner:'ReSarah', keeper:'待定', place:'福容套房', status:'venue' },
    { group:'福容：前一晚帶到房間', name:'新娘的早餐', owner:'待定', keeper:'待定', place:'福容套房', status:'ask' },
    { group:'福容：前一晚帶到房間', name:'甜茶杯盤', owner:'女方家', keeper:'待定', place:'福容套房客廳', status:'todo' },
    { group:'福容：前一晚帶到房間', name:'桂圓紅棗茶 12 人份', owner:'A8 福容', keeper:'待定', place:'福容套房客廳', status:'venue' },
    { group:'福容：前一晚帶到房間', name:'紅酒 1 瓶、紅包 6 個', owner:'A8 福容', keeper:'待定', place:'福容套房', status:'venue' },
    { group:'福容：前一晚帶到房間', name:'微笑熊寶寶一對', owner:'A8 福容', keeper:'待定', place:'福容套房', status:'venue' },
    { group:'福容：前一晚帶到房間', name:'環保鞭炮 1 串（可能不放）', owner:'A8 福容', keeper:'待定', place:'待定', status:'ask' },
    { group:'福容：前一晚帶到房間', name:'高腳椅、矮凳', owner:'女方家', keeper:'待定', place:'福容套房客廳', status:'todo' },
    { group:'福容：前一晚帶到房間', name:'米篩或黑傘', owner:'女方家', keeper:'待定', place:'福容套房', status:'todo' },
    { group:'福容：前一晚帶到房間', name:'扇子', owner:'自備', keeper:'待定', place:'福容套房', status:'ready' },
    { group:'福容：前一晚帶到房間', name:'帶路雞', owner:'待定', keeper:'待定', place:'福容套房，出門帶上禮車', status:'todo' },

    { group:'福容：文定', name:'聘禮（六禮）', owner:'男方家', keeper:'待定', place:'福容套房客廳', status:'todo' },
    { group:'福容：文定', name:'大聘、小聘', owner:'男方家', keeper:'待定', place:'待定', status:'ask' },
    { group:'福容：文定', name:'回禮', owner:'女方家', keeper:'待定', place:'待定', status:'ask' },
    { group:'福容：文定', name:'對戒', owner:'銀座白石', keeper:'待定', place:'福容套房客廳', status:'ready' },
    { group:'福容：文定', name:'金飾（雙方媽媽給的）', owner:'雙方家', keeper:'待定', place:'福容套房客廳', status:'todo' },
    { group:'福容：文定', name:'壓茶甌紅包', owner:'男方家', keeper:'待定', place:'男方親友帶著', status:'todo' },

    { group:'福容：迎娶', name:'新郎西裝（訂製）', owner:'華紳西裝', keeper:'待定', place:'福容（換裝房間待定）', status:'ready' },
    { group:'福容：迎娶', name:'新郎西裝（租，考慮退）', owner:'華紳西裝', keeper:'待定', place:'福容（換裝房間待定）', status:'ask' },
    { group:'福容：迎娶', name:'胸花 6 朵（新郎、父母、媒人）', owner:'J2+', keeper:'待定', place:'福容套房', status:'venue' },
    { group:'福容：迎娶', name:'捧花', owner:'J2+', keeper:'新郎', place:'新郎下車時拿著', status:'venue' },
    { group:'福容：迎娶', name:'橘子或蘋果', owner:'待定', keeper:'待定', place:'福容飯店門口', status:'todo' },
    { group:'福容：迎娶', name:'闖關道具', owner:'闖關的家人', keeper:'闖關的家人（待定）', place:'套房門口', status:'todo', suggest:true },
    { group:'福容：迎娶', name:'紅包：端橘子、撿扇子、司機', owner:'新人', keeper:'待定', place:'指定的人帶著（待定）', status:'todo' },
    { group:'福容：迎娶', name:'紅包：媒人、好命婆', owner:'雙方家', keeper:'待定', place:'爸媽帶著', status:'todo', suggest:true },
    { group:'福容：迎娶', name:'禮車 2 台', owner:'禮車公司', keeper:'禮車公司', place:'福容飯店門口（8:20 前到）', status:'book' },
    { group:'福容：迎娶', name:'娃娃車彩、車把花', owner:'J2+', keeper:'待定', place:'禮車上', status:'venue' },

    { group:'川門子：迎賓區', name:'背板', owner:'餐廳', keeper:'餐廳', place:'迎賓區', status:'venue' },
    { group:'川門子：迎賓區', name:'收禮台與桌面布置', owner:'餐廳', keeper:'餐廳', place:'迎賓區', status:'venue' },
    { group:'川門子：迎賓區', name:'禮金本、紅包袋、文具', owner:'餐廳', keeper:'表妹（收禮金，待找）', place:'迎賓區收禮桌', status:'venue' },
    { group:'川門子：迎賓區', name:'可上鎖的禮金收納袋', owner:'新人', keeper:'表妹（收禮金，待找）', place:'迎賓區收禮桌', status:'todo' },
    { group:'川門子：迎賓區', name:'報到與喜餅名單', owner:'新人', keeper:'妹妹、妹婿組', place:'迎賓區收禮桌', status:'todo' },
    { group:'川門子：迎賓區', name:'喜餅', owner:'待定', keeper:'妹妹、妹婿組', place:'迎賓區收禮桌旁', status:'todo' },
    { group:'川門子：迎賓區', name:'迎賓喜糖', owner:'餐廳', keeper:'妹妹、妹婿組', place:'迎賓區收禮桌', status:'venue' },
    { group:'川門子：迎賓區', name:'簽名冊 1 本', owner:'J2+', keeper:'待定', place:'迎賓區收禮桌', status:'venue' },
    { group:'川門子：迎賓區', name:'婚紗照畫架', owner:'餐廳', keeper:'餐廳', place:'迎賓區（位置待定）', status:'venue' },
    { group:'川門子：迎賓區', name:'24 或 30 吋無框畫', owner:'J2+', keeper:'待定', place:'畫架上', status:'venue' },
    { group:'川門子：迎賓區', name:'12 吋超薄無框畫', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'川門子：迎賓區', name:'雙面木盒謝卡', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'川門子：迎賓區', name:'相本桌', owner:'餐廳', keeper:'餐廳', place:'待定', status:'venue' },
    { group:'川門子：迎賓區', name:'20 吋相本', owner:'J2+', keeper:'待定', place:'相本桌', status:'venue' },
    { group:'川門子：迎賓區', name:'桌次表（我們給排桌資料）', owner:'餐廳', keeper:'餐廳', place:'迎賓區', status:'venue' },
    { group:'川門子：迎賓區', name:'迎賓指示牌', owner:'餐廳', keeper:'餐廳', place:'待定', status:'venue' },

    { group:'川門子：宴會廳', name:'調酒機', owner:'點點酒', keeper:'點點酒', place:'廳內左前方', status:'venue' },
    { group:'川門子：宴會廳', name:'小小物（小物喜糖桌）', owner:'新人', keeper:'妹妹、妹婿組', place:'廳內左前方', status:'todo' },
    { group:'川門子：宴會廳', name:'影片檔、音樂清單', owner:'新人', keeper:'待定', place:'音控室', status:'todo' },
    { group:'川門子：宴會廳', name:'流程表（給主持人）', owner:'新人', keeper:'主持人', place:'交給主持人', status:'todo' },

    { group:'川門子：新娘休息室', name:'新娘席前餐點', owner:'餐廳', keeper:'餐廳', place:'川門子新娘休息室', status:'venue' },

    { group:'川門子：抵達與送客', name:'火爐、瓦片', owner:'待定', keeper:'待定', place:'川門子入口', status:'ask' },
    { group:'川門子：抵達與送客', name:'送客喜糖與喜糖籃', owner:'餐廳', keeper:'妹妹、妹婿組', place:'迎賓區背板旁', status:'venue' },

    { group:'J2+ 結婚禮盒', name:'母舅帖', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'J2+ 結婚禮盒', name:'姻親帖', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'J2+ 結婚禮盒', name:'囍字貼紙', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'J2+ 結婚禮盒', name:'簽字筆', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'J2+ 結婚禮盒', name:'名條', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'J2+ 結婚禮盒', name:'禮盒胸花', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'J2+ 結婚禮盒', name:'紅色小回卡', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },
    { group:'J2+ 結婚禮盒', name:'結婚書約', owner:'J2+', keeper:'待定', place:'待定', status:'venue' },

    { group:'接駁', name:'搭車名單', owner:'新人', keeper:'車掌（待定）', place:'車掌帶著', status:'todo' },
    { group:'接駁', name:'舉牌', owner:'車掌', keeper:'車掌（待定）', place:'車掌帶著', status:'todo' },
    { group:'接駁', name:'車掌聯絡卡', owner:'新人', keeper:'車掌（待定）', place:'車掌帶著', status:'todo' }
  ],

  /* 找誰：who 是看得到這一列的身分；省略＝大家都看得到 */
  people: [
    { job:'總召（有狀況先找）', name:'待定' },
    { job:'媒人',               name:'家裡長輩（待定）',           who:['family','photo'] },
    { job:'好命婆',             name:'另一位長輩（待定）',         who:['family','photo','makeup'] },
    { job:'闖關',               name:'女方姊妹或表姊妹 2–3 位（待定）', who:['family','photo'] },
    { job:'端橘子、開車門',     name:'家族晚輩 1 位（待定）',      who:['family','photo'] },
    { job:'福容收東西、退房',   name:'待定',                       who:['family'] },
    { job:'送重婚紗到川門子',   name:'待定',                       who:['family','makeup'] },
    { job:'報到、喜餅、補喜糖', name:'妹妹、妹婿組（4 人）',       who:['gift','helper','family'] },
    { job:'收禮金',             name:'表妹 2 人（待找）',          who:['gift','family'] },
    { job:'婚禮顧問',           name:'川門子提供 1 位',            who:['helper','mc','gift','makeup','photo','family'] },
    { job:'婚宴小管家',         name:'川門子方案',                 who:['helper','mc','gift','makeup','photo'] },
    { job:'主持人',   name:'ALLY（帶 1 位小幫手）',         ig:'https://www.instagram.com/allywed.host/',       note:'停車／交通待確認' },
    { job:'新秘',     name:'Naomi makeup（帶 1 位小幫手）', ig:'https://www.instagram.com/naomimakeupstudio/', note:'停車／交通待確認' },
    { job:'攝影團隊', name:'鏡頭任務（3攝1拍）',            ig:'https://www.instagram.com/mirrorheadstudio/',  note:'停車／交通待確認' }
  ],

  /* 廠商頁（vendors.html）。owner 對到 items 的「誰準備」，role 對到 timeline 的 who */
  vendors: [
    { group:'當天到場', type:'主持人', name:'ALLY', team:'2 人（含小幫手）', ig:'https://www.instagram.com/allywed.host/', role:'mc',
      todo:['停車／交通','工作人員餐 2 份','跟餐廳內含的主持人怎麼分工','流程表什麼時候給'] },
    { group:'當天到場', type:'新秘', name:'Naomi makeup', team:'2 人（含小幫手）', ig:'https://www.instagram.com/naomimakeupstudio/', role:'makeup',
      todo:['停車／交通','4:00 到福容，早餐怎麼處理','工作人員餐 2 份','改好的白紗髮型能同時搭輕、重婚紗嗎','換衣服 10 分鐘夠不夠'] },
    { group:'當天到場', type:'攝影團隊', name:'鏡頭任務', team:'4 人（3攝1拍）', ig:'https://www.instagram.com/mirrorheadstudio/', role:'photo',
      todo:['停車／交通','幾點到福容','工作人員餐 4 份'] },
    { group:'當天到場', type:'調酒機（賓客手機點酒）', name:'點點酒 Line Bar（拍拍印）', team:'已下訂 120 分鐘（11:30–13:30）· 現場人員 2 位', site:'https://linebar.tw/zh/wedding', owner:'點點酒',
      todo:['11:30 開；2027/1/31 前決定要不要加時','賓客超過 200 人要不要 2 台','場地要有長桌、110V 電源、Wi-Fi','停車／交通、工作人員餐 2 份','酒單命名、範例照片'] },

    { group:'場地', type:'訂婚、迎娶場地', name:'A8 福容飯店', owner:'A8 福容',
      todo:['停車能不能全部折抵','自助早餐能不能改餐盒','交誼廳能不能用、能做什麼','停車空間怎麼預約','套房能不能容納約 15 人'] },
    { group:'場地', type:'午宴場地', name:'川門子時尚餐廳', owner:'餐廳', team:'婚禮顧問 1 位、婚宴小管家',
      todo:['10:00 新娘休息室能不能用、主走道能否彩排','過火爐踩瓦片、放炮、下車地點','收禮台大小、能不能兩張','前一天能放多少東西','貨梯怎麼用','外請人員的工作人員餐'] },

    { group:'禮服、飾品', type:'婚紗與禮盒', name:'J2+', owner:'J2+', todo:['胸花跟禮盒裡的胸花是不是同一批','母舅帖、姻親帖什麼時候拿'] },
    { group:'禮服、飾品', type:'婚紗', name:'Livia', owner:'Livia', todo:['重婚紗怎麼送到川門子（10:00 前）'] },
    { group:'禮服、飾品', type:'鞋', name:'ReSarah', owner:'ReSarah', todo:['租的紅鞋哪天拿、哪天還'] },
    { group:'禮服、飾品', type:'對戒', name:'銀座白石', owner:'銀座白石' },
    { group:'禮服、飾品', type:'西裝', name:'華紳西裝', owner:'華紳西裝', todo:['租的那套要不要保留'] },

    { group:'還沒訂', type:'禮車', name:'待訂', owner:'禮車公司', todo:['2 台，8:20 前到福容','車彩已由 J2+ 提供，不用另做','車款、司機、用車時段與費用'] },
    { group:'還沒訂', type:'接駁遊覽車', name:'待訂', todo:['台北車站確切停靠位置','車程與發車時間'] }
  ]
};
})();
