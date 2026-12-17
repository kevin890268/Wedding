// 產生 seating-data.js（只含雜湊，不含姓名）。
// 用法：node tools/seating-build.mjs
// 輸入：invitation/seating.csv（已加入 .gitignore，不要 commit）
//   每行一桌：桌號,姓名1,姓名2,…   例：  3,王小明,王大明,王媽媽
//   第一欄是 # 開頭的行會被略過。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const csv = join(root, 'seating.csv');
const out = join(root, 'seating-data.js');
if (!existsSync(csv)) { console.error('找不到 seating.csv'); process.exit(1); }

// salt 沿用舊檔的，避免每次重產都全部改變；沒有就新產生
let salt = randomBytes(8).toString('hex');
if (existsSync(out)) { const m = readFileSync(out, 'utf8').match(/salt:\s*'([0-9a-f]+)'/); if (m) salt = m[1]; }

const norm = s => s.normalize('NFKC').replace(/\s+/g, '').toLowerCase();
const map = {}; const seen = new Map(); let n = 0;
for (const line of readFileSync(csv, 'utf8').split(/\r?\n/)) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  const [table, ...names] = line.split(',').map(s => s.trim());
  for (const nm of names.filter(Boolean)) {
    const k = norm(nm);
    if (seen.has(k) && seen.get(k) !== table) console.warn(`⚠ 同名「${nm}」出現在第 ${seen.get(k)} 桌與第 ${table} 桌，後者蓋掉前者`);
    seen.set(k, table);
    map[createHash('sha256').update(salt + k).digest('hex')] = table; n++;
  }
}
writeFileSync(out, `// 由 tools/seating-build.mjs 產生，不要手改。只有雜湊，沒有姓名。\nwindow.SEATING = { salt: '${salt}', map: ${JSON.stringify(map)} };\n`);
console.log(`已寫入 ${n} 人 → seating-data.js`);
