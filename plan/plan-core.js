/* =========================================================================
   plan-core.js — 川門子場地規劃的共用資料與繪圖
   index.html（可編輯）與 snapshot.html（靜態截圖）都讀這一份。
   要改標記、桌位、版本，改這裡。
   ========================================================================= */
(function () {
'use strict';

/* 版本：每次出新一版的截圖前改這裡 */
var VERSION = { name: '地圖第十一版', date: '2026-12-08' };

/* 空拍標記。group:'bus' 的只出現在「含公車站」那張截圖 */
var PINS = [
  { id:'hall2f',  label:'紫豔廳（2F）',          tag:'2F', color:'#C7343F', ll:[25.04165,121.28441],
    note:'宴會廳在二樓；1F 是一般餐廳。' },
  { id:'gate',    label:'車輛入口（南竹路二段）', tag:'入', color:'#1B2340', ll:[25.04125,121.28425],
    note:'從南竹路二段轉進來的位置。要確認實際入口。' },
  { id:'park',    label:'停車場（後方）',       tag:'P',  color:'#2F6FB0', ll:[25.04246,121.28357],
    note:'免費，200–250 位（數字要跟餐廳確認）。' },
  { id:'bus',     label:'接駁車上下車點',       tag:'巴', color:'#7A4FA3', ll:[25.04195,121.28395],
    note:'遊覽車專用車位在哪要問餐廳。車掌在這裡把整車賓客交給一樓引導。' },
  { id:'limo',    label:'禮車位（2 台）',        tag:'禮', color:'#C9A227', ll:[25.04150,121.28410],
    note:'方案含 2 台免費保留車位，位置要問餐廳。' },
  { id:'door',    label:'樓梯入口（往 2F）',     tag:'梯', color:'#2E8B57', ll:[25.04145,121.28430],
    note:'宴會區有獨立出入口與樓梯（偏小）。一樓引導站這裡。' },
  { id:'access',  label:'無障礙入口：請餐廳人員協助', tag:'♿', color:'#0F7C8C', ll:[25.04152,121.28452],
    note:'川門子沒有電梯，只有貨梯。行動較不方便的賓客請告知餐廳人員，由餐廳人員協助搭貨梯到 2F。標記位置是推測。' },
  { id:'bus302a', group:'bus', label:'公車 302A · 南竹奉化路口', tag:'A', color:'#3B7D3B', ll:[25.04194,121.28573],
    note:'經過：302A（高鐵桃園站 ⇄ 蘆竹區公所）、708A（捷運山鼻站 ⇄ 桃園長庚轉運站）、5014A、5014B（只停一側）。302A 往高鐵在偏東的那個站牌。資料：桃園公車動態資訊系統（2026/12/8）。班次與週六有無行駛要查時刻表。' },
  { id:'bus5250', group:'bus', label:'公車 302、5250A/B/C · 奉化南順一街口', tag:'站', color:'#1F5FA8', ll:[25.04132,121.28545],
    note:'桃園客運等站牌：302（桃園 ⇄ 高鐵桃園站，約 31 分鐘直達）、13、13A、309、708A、729A、GR，另有只停一側的 5014A、5014B、L303、L303A；302 往高鐵在偏北的那個站牌。' +
         '亞通站牌「奉化南順一街口[亞通]」：5250A/B/C 往台北松山機場（走國道一號，經捷運民權西路站、中山國小站，不到台北車站），往台北在偏西的那個站牌。' +
         '資料：桃園公車動態資訊系統（2026/12/8）；方向現場再確認。' }
];

/* 「含公車站」截圖下方的摘要 */
var BUS_SUMMARY = [
  ['高鐵桃園站', '302',         '奉化南順一街口',       '約 31 分鐘直達'],
  ['高鐵桃園站', '302A',        '南竹奉化路口',         '高鐵桃園站 ⇄ 蘆竹區公所'],
  ['桃園火車站', '302',         '奉化南順一街口',       '終點桃園客運桃園總站（火車站旁）'],
  ['台北',       '5250A/B/C',   '奉化南順一街口［亞通］', '終點松山機場，不到台北車站']
];

/* 兩個站牌經過的所有路線（桃園公車動態資訊系統，2026/12/8 查詢）；「*」＝只停一側 */
var STOP_ROUTES = [
  ['奉化南順一街口', ['302 桃園⇄高鐵桃園站', '13 忠孝東橋⇄江山社區', '13A 忠孝東橋⇄開南大學', '309 銘傳大學⇄蘆竹區公所',
    '708A 捷運山鼻站⇄桃園長庚轉運站', '729A 大竹消防隊⇄捷運三重國小站', 'GR 桃園⇄捷運坑口站',
    '5014A* 捷運山鼻站⇄蘆竹區公所', '5014B* 桃園⇄蘆竹區公所', 'L303* 蘆竹區公所環狀', 'L303A* 蘆竹區公所環狀']],
  ['奉化南順一街口［亞通］', ['5250A 松山機場⇄竹圍（福元宮）', '5250B 松山機場⇄南竹中正北路口', '5250C 松山機場⇄南竹中正北路口']],
  ['南竹奉化路口', ['302A 高鐵桃園站⇄蘆竹區公所', '708A 捷運山鼻站⇄桃園長庚轉運站', '5014A* 捷運山鼻站⇄蘆竹區公所', '5014B* 桃園⇄蘆竹區公所']]
];

/* 平面圖：座標照桌圖原圖（1134×756）量的 */
var TABLES = (function(){
  var rows = [
    [72,  [237,347,449]],
    [163, [302,420,537,654,771,888]],
    [262, [420,537,654,771,888]],
    [428, [320,502,630,760,888]],
    [528, [320,502,630,760,888]]
  ];
  var list = [{ id:'main', x:173, y:330, r:63, main:true, name:'主桌' }];
  var n = 1;
  rows.forEach(function(r){ r[1].forEach(function(x){ list.push({ id:'t'+n, x:x, y:r[0], r:42, name:String(n) }); n++; }); });
  return list;
})();

/* 平面圖畫布大小（廳在上半部，廳外的梯形區、廁所、樓梯在下面） */
var FLOOR = { w:1134, h:1000 };

/* 廳外：依新人描述畫的，可在規劃頁拖曳調整。
   foyer：賓客入口外的梯形區，四個角（左上、右上、右下、左下）；只有左邊是斜的
   wc：梯形區左邊的廁所（長方形）
   stairs：梯形區右邊往 1F 的 L 型樓梯；fx 左右翻轉、fy 上下翻轉
   wc、stairs 的 x、y 是中心點，rot 是旋轉角度（順時針，度） */
var LAYOUT = {
  foyer:  [[250,640],[600,640],[600,900],[170,900]],
  wc:     { x:85,  y:780, w:120, h:200, rot:0 },
  stairs: { x:750, y:800, w:260, h:300, fx:false, fy:false, rot:0 }
};

/* 可加入的物品；w/h 是矩形預設尺寸（可拉大小），r 是圓形半徑（不能拉） */
var KINDS = {
  backdrop: { label:'背板',         w:200, h:24, color:'#1B2340' },
  gifttable:{ label:'收禮桌',       w:140, h:50, color:'#C7343F' },
  favor:    { label:'小物喜糖桌',   w:130, h:50, color:'#B5651D' },
  candy:    { label:'Candy Bar 區', w:150, h:50, color:'#D98C5F' },
  cocktail: { label:'調酒機',       w:64,  h:40, color:'#2F6FB0' },
  sign:     { label:'簽名區',       w:80,  h:30, color:'#B5651D' },
  album:    { label:'相本桌',       w:80,  h:30, color:'#8E6C8A' },
  easel:    { label:'婚紗照畫架',   r:18,  color:'#8E6C8A' },
  tower:    { label:'香檳塔',       r:20,  color:'#C9A227' },
  bubble:   { label:'泡泡槍',       r:14,  color:'#5BA3C9' },
  signpost: { label:'指示牌',       r:14,  color:'#E07A2E' },
  staff:    { label:'工作人員桌',   r:42,  color:'#7D8597' },
  spare:    { label:'備桌',         r:42,  color:'#A9A9A9' }
};

/* 預設擺放（位置是猜的，在規劃頁拖曳調整）；x、y 是中心點，rot 是旋轉角度 */
var DEFAULT_ITEMS = [
  { id:'i1', kind:'backdrop',  x:390, y:872, note:'' },
  { id:'i2', kind:'gifttable', x:500, y:730, note:'' },
  { id:'i5', kind:'favor',     x:225, y:470, w:100, h:40, note:'' },
  { id:'i3', kind:'candy',     x:185, y:530, note:'' },
  { id:'i4', kind:'cocktail',  x:135, y:470, note:'' }
];

/* 區域：用於時段高亮；foyer:true 的用梯形區的形狀 */
var ZONES = [
  { id:'E', label:'E 迎賓區', foyer:true },
  { id:'D', label:'D 2F 入口', x:350, y:573, w:99, h:67 },
  { id:'F', label:'F 宴會廳', x:101, y:25, w:989, h:548, under:true },
  { id:'G', label:'G 新娘休息室', x:507, y:25, w:495, h:88 }
];

/* 時段 × 區域：開席 12:30 以前依 zone2-chuanmenzi.md §6；T7、T8 沿用 §3 舊排法，還沒重排 */
var AREA_NAMES = { A:'A 接駁', B:'B 停車／1F', C:'C 樓梯', D:'D 2F 入口', E:'E 迎賓區', F:'F 宴會廳', G:'G 新娘房', H:'H 送客' };
/* 川門子的關鍵時間：工程頁和工作人員頁（crew/）共用 */
var TIMES = { arrive:'10:00', rehearsal:'10:30', doors:'11:00', greet:'11:10', redress:'12:10', banquet:'12:30' };
var SLOTS = [
  { id:'T0', t:'前一天', cells:{ E:'新人送東西（能放多少待問餐廳）' } },
  { id:'T1', t:TIMES.arrive, cells:{ B:'禮車抵達、過火爐踩瓦片（待問餐廳）', E:'企劃布置', F:'企劃、主持、音控準備', G:'新娘穿輕婚紗到，換重婚紗（到 10:20）' } },
  { id:'T2', t:TIMES.rehearsal, cells:{ A:'接駁車發車（台北約 10:30、高鐵約 10:40）', E:'收禮桌、背板就緒', F:'新娘穿重婚紗走主走道彩排，不能有賓客', G:'造型師待命' } },
  { id:'T3', t:TIMES.doors, cells:{ A:'接駁下車', B:'引導（人選待定）', C:'貨梯、長輩上樓（待定）', D:'賓客進場', E:'收禮 6 人就位、父母迎賓', F:'賓客入座', G:'新娘換輕婚紗（10 分）' } },
  { id:'T4', t:TIMES.greet, cells:{ B:'引導（人選待定）', D:'賓客進場', E:'新人在背板前迎賓、新娘發糖；收禮、發喜餅', F:'賓客入座；11:30 調酒機開' } },
  { id:'T5', t:TIMES.redress, cells:{ D:'遲到的賓客', E:'收禮', F:'賓客入座', G:'新娘換重婚紗（10 分）' } },
  { id:'T6', t:TIMES.banquet, cells:{ D:'廁所', E:'沒人了就收攤', F:'新娘走主走道到舞台，開席', G:'禮金收好' } },
  { id:'T7', t:'13:45', cells:{ A:'車掌、司機（回程）', B:'一樓引導', C:'一樓引導、貨梯', D:'下樓人潮', F:'散場', G:'新娘換裝', H:'新人、父母送客' } },
  { id:'T8', t:'14:30', cells:{ E:'物品管理收東西', F:'總召結帳', G:'收東西' } }
];

/* ---------- 狀態（localStorage） ---------- */
var KEY = 'wedding-plan-v1';
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function freshState(){ return { v:5, pins:{}, items:clone(DEFAULT_ITEMS), layout:clone(LAYOUT), tables:{}, slot:'T3', seq:10 }; }
function loadState(){
  var s;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch(e){ s = null; }
  if (!s || !s.items) return freshState();
  /* 第一版的物品（收禮桌、甜點區…）換成新的四區 */
  if ((s.v || 1) < 2) { s.items = clone(DEFAULT_ITEMS); s.v = 2; }
  if (!s.layout) s.layout = clone(LAYOUT);
  /* 第二版的梯形兩邊都斜；沒動過的話換成只有左邊斜 */
  if (s.v < 3) {
    if (JSON.stringify(s.layout.foyer) === '[[250,640],[560,640],[640,900],[170,900]]') s.layout.foyer = clone(LAYOUT.foyer);
    s.v = 3;
  }
  /* 第四版的「背板收禮區」「禮桌區」拆成梯形區裡的背板、收禮桌、小物喜糖桌 */
  if (s.v < 4) {
    s.items = s.items.filter(function(i){ return i.kind !== 'reception' && i.kind !== 'giftzone'; });
    DEFAULT_ITEMS.forEach(function(d){
      if (/^(backdrop|gifttable|favor)$/.test(d.kind) && !s.items.some(function(i){ return i.id === d.id; })) s.items.push(clone(d));
    });
    s.v = 4;
  }
  /* 第六版：小物喜糖桌搬到 Candy Bar 旁邊，讓背板前留給攝影（沒拖過的才搬） */
  if (s.v < 5) {
    s.items.forEach(function(i){
      if (i.kind === 'favor' && i.x === 300 && i.y === 770) { i.x = 225; i.y = 470; i.w = 100; i.h = 40; }
      if (i.kind === 'cocktail' && i.x === 150 && i.y === 472) i.x = 135;
    });
    s.v = 5;
  }
  return s;
}
function pinLatLng(state, p){ return (state.pins && state.pins[p.id]) || p.ll; }

/* ---------- 平面圖繪製（SVG） ---------- */
var NS = 'http://www.w3.org/2000/svg';
var FONT = '"Microsoft JhengHei","Noto Sans TC","PingFang TC",sans-serif';
function svgTools(svg){
  function el(tag, attrs, parent){
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e); return e;
  }
  function txt(x, y, s, attrs, parent){
    var t = el('text', Object.assign({ x:x, y:y, 'text-anchor':'middle', 'dominant-baseline':'central', 'font-family':FONT }, attrs||{}), parent);
    t.textContent = s; return t;
  }
  return { el:el, txt:txt };
}

/* 廳的骨架：牆、舞台、音控、新娘房、賓客入口（廳外的東西見 drawOutside） */
function drawFloorBase(svg){
  var T = svgTools(svg), el = T.el, txt = T.txt;
  el('rect', { x:0, y:0, width:FLOOR.w, height:FLOOR.h, fill:'#F6F1E7' });
  el('rect', { x:25, y:25, width:1065, height:548, fill:'#FFFDF9', stroke:'#1B2340', 'stroke-width':3 });
  el('rect', { x:280, y:303, width:810, height:56, fill:'#F3E6D6' });
  txt(680, 331, '主　走　道', { 'font-size':26, fill:'#8A6A55', 'letter-spacing':'8' });
  el('rect', { x:25, y:216, width:76, height:228, fill:'#EDE3D3', stroke:'#1B2340', 'stroke-width':3 });
  txt(63, 330, '舞台', { 'font-size':24, 'writing-mode':'vertical-rl', fill:'#1B2340' });
  el('rect', { x:25, y:25, width:60, height:113, fill:'#EDE3D3', stroke:'#1B2340', 'stroke-width':3 });
  txt(55, 82, '音控室', { 'font-size':16, 'writing-mode':'vertical-rl', fill:'#1B2340' });
  el('rect', { x:507, y:25, width:495, height:88, fill:'#EDE3D3', stroke:'#1B2340', 'stroke-width':3 });
  txt(754, 69, '新娘休息室', { 'font-size':20, fill:'#1B2340' });
  el('rect', { x:350, y:573, width:99, height:67, fill:'#EDE3D3', stroke:'#1B2340', 'stroke-width':3 });
  txt(399, 606, '賓客入口', { 'font-size':16, fill:'#1B2340' });
  var defs = el('defs', {});
  var mk = el('marker', { id:'arr', viewBox:'0 0 10 10', refX:8, refY:5, markerWidth:6, markerHeight:6, orient:'auto' }, defs);
  el('path', { d:'M0,0 L10,5 L0,10 z', fill:'#5E2A25' }, mk);
  txt(FLOOR.w - 30, FLOOR.h - 24, '面對舞台：左前方＝圖左下', { 'font-size':13, fill:'#8A8271', 'text-anchor':'end' });
}

/* 旋轉：中心 (cx,cy) 轉 rot 度後，局部座標 (lx,ly) 在圖上的位置 */
function rotPt(cx, cy, rot, lx, ly){
  var a = (rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [cx + lx*c - ly*s, cy + lx*s + ly*c];
}
/* 字跟著轉，但不要倒過來：角度收在 -90～90 */
function upright(rot){
  var r = ((rot || 0) % 360 + 540) % 360 - 180;
  if (r > 90) r -= 180; else if (r <= -90) r += 180;
  return r;
}

/* 廳外：梯形區、廁所、L 型樓梯。sel 是目前選取的 'foyer'|'wc'|'stairs'。
   回傳三個 <g>，讓規劃頁掛拖曳事件 */
function drawOutside(svg, parent, L, sel){
  var T = svgTools(svg), el = T.el, txt = T.txt, out = {};
  function grp(k){ return out[k] = el('g', { class:'struct' + (sel === k ? ' sel' : '') }, parent); }

  /* 梯形區 */
  var g = grp('foyer'), f = L.foyer;
  el('polygon', { class:'ol', points:f.map(function(p){ return p.join(','); }).join(' '),
    fill:'#EFE7D8', stroke:'#8A8271', 'stroke-width':2.5 }, g);
  var cx = f.reduce(function(a, p){ return a + p[0]; }, 0) / f.length;
  var minY = Math.min.apply(null, f.map(function(p){ return p[1]; }));
  txt(cx, minY + 22, '迎賓區（2F 入口）', { 'font-size':16, fill:'#8A6A55', 'letter-spacing':'2' }, g);

  /* 廁所 */
  var w = L.wc; g = grp('wc');
  el('rect', { class:'ol', x:-w.w/2, y:-w.h/2, width:w.w, height:w.h, fill:'#EAF0F5', stroke:'#3E5A73', 'stroke-width':2.5,
    transform:'translate(' + w.x + ',' + w.y + ') rotate(' + (w.rot || 0) + ')' }, g);
  txt(w.x, w.y, '廁所', { 'font-size':18, fill:'#3E5A73', transform:'rotate(' + upright(w.rot) + ' ' + w.x + ' ' + w.y + ')' }, g);

  /* L 型樓梯：沒翻轉時，橫的一段接梯形區（左端），轉角後往下到 1F */
  var s = L.stairs;
  /* 樓梯寬度（一段的寬）：第四版加寬 1.5 倍 */
  var lw = Math.max(36, Math.min(120, Math.min(s.w, s.h) * 0.46));
  g = grp('stairs');
  var tf = 'translate(' + s.x + ',' + s.y + ') rotate(' + (s.rot || 0) + ') translate(' + (-s.w/2) + ',' + (-s.h/2) + ')' +
           (s.fx ? ' translate(' + s.w + ',0) scale(-1,1)' : '') +
           (s.fy ? ' translate(0,' + s.h + ') scale(1,-1)' : '');
  var inner = el('g', { transform:tf }, g);
  el('path', { class:'ol', d:'M0,0 H' + s.w + ' V' + s.h + ' H' + (s.w - lw) + ' V' + lw + ' H0 Z',
    fill:'#EFEBE3', stroke:'#8A8271', 'stroke-width':2.5 }, inner);
  for (var x = 14; x < s.w - lw - 4; x += 14) el('line', { x1:x, y1:3, x2:x, y2:lw - 3, stroke:'#B8AE9A', 'stroke-width':2 }, inner);
  for (var y = lw + 14; y < s.h - 4; y += 14) el('line', { x1:s.w - lw + 3, y1:y, x2:s.w - 3, y2:y, stroke:'#B8AE9A', 'stroke-width':2 }, inner);
  el('path', { d:'M6,' + lw/2 + ' H' + (s.w - lw/2) + ' V' + (s.h - 12), fill:'none', stroke:'#5E2A25',
    'stroke-width':2, 'marker-end':'url(#arr)' }, inner);
  /* 字不跟著翻轉：放在往下那一段的盡頭外面 */
  var e = rotPt(s.x, s.y, s.rot, (s.fx ? lw/2 : s.w - lw/2) - s.w/2, (s.fy ? -16 : s.h + 16) - s.h/2);
  txt(e[0], e[1], '樓梯往 1F（偏小）', { 'font-size':14, fill:'#5E2A25', transform:'rotate(' + upright(s.rot) + ' ' + e[0] + ' ' + e[1] + ')' }, g);
  return out;
}

/* 一張桌子；回傳 <g> 讓呼叫端掛事件 */
function drawTable(svg, parent, t, note, cls){
  var T = svgTools(svg);
  var g = T.el('g', { class:cls || '' }, parent);
  T.el('circle', { cx:t.x, cy:t.y, r:t.r, fill:t.main ? '#5E2A25' : '#C0675E' }, g);
  T.txt(t.x, t.y - (note ? 9 : 0), t.name, { 'font-size': t.main ? 22 : 20, fill:'#fff', 'font-weight':600 }, g);
  if (note) T.txt(t.x, t.y+13, note.slice(0,6), { 'font-size':11, fill:'#fff' }, g);
  return g;
}

/* 一個物品；回傳 <g> */
function drawItem(svg, parent, it, cls){
  var k = KINDS[it.kind]; if (!k) return null;
  var T = svgTools(svg);
  var rot = k.r ? 0 : (it.rot || 0);
  var g = T.el('g', { class:cls || '', transform:'translate('+it.x+','+it.y+') rotate('+rot+')' }, parent);
  if (k.r) T.el('circle', { cx:0, cy:0, r:k.r, fill:k.color, 'fill-opacity':.85, stroke:'#fff', 'stroke-width':2 }, g);
  else {
    var w = it.w || k.w, h = it.h || k.h;
    T.el('rect', { x:-w/2, y:-h/2, width:w, height:h, rx:5, fill:k.color, 'fill-opacity':.85, stroke:'#fff', 'stroke-width':2 }, g);
  }
  var small = k.r && k.r < 30;
  T.txt(0, small ? k.r + 13 : 0, k.label + (it.note ? '？' : ''), { 'font-size': k.r ? 13 : 15, fill: small ? '#1B2340' : '#fff', 'font-weight':600,
    transform:'rotate(' + (upright(rot) - rot) + ')' }, g);
  return g;
}

window.PLAN = {
  VERSION:VERSION, PINS:PINS, BUS_SUMMARY:BUS_SUMMARY, STOP_ROUTES:STOP_ROUTES, TABLES:TABLES, KINDS:KINDS, DEFAULT_ITEMS:DEFAULT_ITEMS,
  FLOOR:FLOOR, LAYOUT:LAYOUT, ZONES:ZONES, AREA_NAMES:AREA_NAMES, SLOTS:SLOTS, TIMES:TIMES,
  KEY:KEY, freshState:freshState, loadState:loadState, pinLatLng:pinLatLng,
  svgTools:svgTools, rotPt:rotPt, drawFloorBase:drawFloorBase, drawOutside:drawOutside, drawTable:drawTable, drawItem:drawItem
};
})();
