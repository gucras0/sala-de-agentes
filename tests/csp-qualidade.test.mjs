import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('CSP na Sala',()=>{const h=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(h,/Content-Security-Policy/);assert.match(h,/object-src 'none'/);assert.doesNotMatch(h,/script-src[^;]*'unsafe-eval'/);});
