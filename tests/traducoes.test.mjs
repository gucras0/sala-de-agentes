import assert from 'node:assert';import fs from 'node:fs';
const langs=['pt','gn','en','es','fr','ar','da','de','zh','ja','ru','sl','uk','az','it','rm','fa','af','zu','xh','id','eo','sv','ga','jv','zh-TW','hi','ko','tr','vi','th','pl','nl','he','tup','sux','ms'];
assert.equal(langs.length,37);assert.equal(langs[1],'gn');assert.equal(langs[2],'en');
const pt=JSON.parse(fs.readFileSync(new URL('../assets/i18n/pt.json',import.meta.url)));
for(const l of langs){const d=JSON.parse(fs.readFileSync(new URL(`../assets/i18n/${l}.json`,import.meta.url)));
 assert.deepEqual(Object.keys(d).sort(),Object.keys(pt).sort(),l);
 for(const[k,v]of Object.entries(d))assert.ok(String(v).trim(),`${l}.${k}`);}
const app=fs.readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
assert.ok(app.indexOf("'gn'")<app.indexOf("'en'"),'guarani segundo');
console.log('traducoes.test OK 37 línguas x',Object.keys(pt).length,'chaves');
