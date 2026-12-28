// Generate the Worker from this directory with node build.mjs.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const files={'/':['index.html','text/html; charset=utf-8'],'/install.js':['install.js','text/javascript'],'/sw.js':['sw.js','text/javascript'],'/app.webmanifest':['app.webmanifest','application/manifest+json'],'/icon.svg':['icon.svg','image/svg+xml'],'/icon-192.png':['icon-192.png','image/png'],'/icon-512.png':['icon-512.png','image/png']};
const data={};
for(const [url,[file,type]] of Object.entries(files)){
  const bin=type==='image/png';
  data[url]=[type,readFileSync(file,bin?'base64':'utf8'),bin];
}
const inline=[...data['/'][1].matchAll(/<script>([\s\S]*?)<\/script>/gi)];
if(!inline.length)throw Error('Check script hashes.');
const hashes=inline.map(m=>"'sha256-"+createHash('sha256').update(m[1]).digest('base64')+"'").join(' ');
const policy="default-src 'self'; script-src 'self' "+hashes+"; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
const headers={'Content-Security-Policy':policy,'Permissions-Policy':'camera=(),microphone=(),geolocation=(),payment=()','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-cache','X-Frame-Options':'DENY'};
async function serve(request){
  const path=new URL(request.url).pathname;
  if(!['HEAD','GET'].includes(request.method))return new Response(null,{status:405});
  const key=path==='/index.html'?'/':path;
  if(!Object.hasOwn(data,key))return new Response('Not found',{status:404});
  const [type,raw,bin]=data[key];
  const body=bin?Uint8Array.from(atob(raw),ch=>ch.charCodeAt(0)):raw;
  return new Response(request.method==='HEAD'?null:body,{headers:{...headers,'Content-Type':type}});
}
writeFileSync('worker.mjs','const data='+JSON.stringify(data)+';\nconst headers='+JSON.stringify(headers)+';\nexport default {fetch:'+serve.toString()+'};\n');
