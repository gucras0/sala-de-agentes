import test from 'node:test';import assert from 'node:assert/strict';
import {detectProvider,localEndpoint,route,callProvider} from '../assets/escola.js';
test('ollama e URL local detectados, endpoint preservado',()=>{
 assert.equal(detectProvider('ollama'),'ollama');
 assert.equal(detectProvider('http://localhost:1234/v1/chat/completions'),'ollama');
 assert.equal(localEndpoint('http://10.0.0.5:11434'),'http://10.0.0.5:11434/v1/chat/completions');
});
test('rota só inclui ollama depois de colado',()=>{
 assert.equal(route({keys:{}}).some(c=>c.provider==='ollama'),false);
 assert.equal(route({keys:{ollama:''}}).some(c=>c.provider==='ollama'),true);
});
test('chamada local sem Authorization no endpoint colado',async()=>{
 let url,headers;const fetchImpl=async(u,o)=>{url=u;headers=o.headers;return{ok:true,json:async()=>({choices:[{message:{content:'ok'}}]})}};
 assert.equal(await callProvider({onChamada:()=>{},provider:'ollama',apiKey:'',model:'llama3.1',endpoint:'http://192.168.0.9:1234/v1/chat/completions',prompt:'oi',fetchImpl}),'ok');
 assert.match(url,/192\.168/);assert.equal(headers.Authorization,undefined);
});
