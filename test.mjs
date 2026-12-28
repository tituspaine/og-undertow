import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './build.mjs';
const worker=(await import('./worker.mjs')).default;
const get=(u,method='GET')=>worker.fetch(new Request('https://example.org'+u,{method}));
test('embedded build matches the readable source',async()=>{
 const html=await get('/');
 assert.equal(await html.text(),readFileSync('index.html','utf8'));
 assert.ok(html.headers.get('Content-Security-Policy').includes('sha256-'));
 assert.equal((await get('/','POST')).status,405);
 assert.equal((await get('/private')).status,404);
 assert.equal((await get('/','HEAD')).body,null);
});
test('the offline shell and install icons are reachable',async()=>{
 const manifest=await (await get('/app.webmanifest')).json();
 assert.equal(manifest.start_url,'/');
 for(const p of ['/sw.js','/install.js','/icon.svg',...manifest.icons.map(i=>i.src)]){
  const res=await get(p);
  assert.equal(res.status,200);
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),readFileSync('.'+p));
 }
});
