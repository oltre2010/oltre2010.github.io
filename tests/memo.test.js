// メモ解析の回帰テスト。使い方： node tests/memo.test.js （--update で期待値を作り直す）
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const js = html.slice(html.indexOf('"use strict";'), html.indexOf("/* ================= 共通 ================= */"));
const ctx = {localStorage:{getItem(){ return null; }, setItem(){}}};
vm.createContext(ctx);
vm.runInContext(js + "\nthis.generateFromMemo = generateFromMemo; this.SAMPLE = typeof SAMPLE_MEMO === 'undefined' ? null : SAMPLE_MEMO;", ctx);

const cases = require("./cases.js");
const file = path.join(__dirname, "expected.json");
const show = g => g.lanes.map(l => "[" + l.label + "]\n" + l.bars.map(b =>
  "  " + b.start + "〜" + b.end + (b.vertical ? " 縦 " : " 横 ") + b.text.replace(/\n/g, "／")).join("\n")).join("\n")
  + "\n案件名=" + g.name + (g.warnings.length ? "\n注意=" + g.warnings.join("｜") : "");
const actual = {};
for(const [name, today, memo] of cases) actual[name] = show(ctx.generateFromMemo(memo, new Date(today + "T09:00:00")));

if(process.argv.includes("--update")){
  fs.writeFileSync(file, JSON.stringify(actual, null, 1));
  console.log("期待値を更新しました：" + Object.keys(actual).length + "件");
  process.exit(0);
}
const expected = JSON.parse(fs.readFileSync(file, "utf8"));
let ng = 0;
for(const name of Object.keys(actual)){
  if(actual[name] !== expected[name]){ ng++; console.log("NG: " + name + "\n--- 期待\n" + expected[name] + "\n--- 実際\n" + actual[name] + "\n"); }
}
console.log((Object.keys(actual).length - ng) + " / " + Object.keys(actual).length + " 件 一致");
process.exit(ng ? 1 : 0);
