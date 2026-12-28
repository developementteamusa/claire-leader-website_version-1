import {createHmac} from 'node:crypto';
import {RateLimit} from '../../models/index.js';
const local=globalThis.__clgRate??(globalThis.__clgRate=new Map());
export async function allowRequest(req,c){
 const current=Math.floor(Date.now()/600000);
 // Set TRUST_PROXY=true only behind a proxy that overwrites X-Forwarded-For.
 const ip=process.env.TRUST_PROXY==='true'?(req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim():'shared';
 const key=createHmac('sha256',c.tokenSecret).update(ip+'|'+current).digest('hex');
 if(c.demo){for(const [k,v] of local)if(v.window<current)local.delete(k);const v=local.get(key)||{count:0,window:current};v.count++;local.set(key,v);return v.count<=15;}
 let record;try{record=await RateLimit.findOneAndUpdate({_id:key},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((current+2)*600000)}},{upsert:true,returnDocument:'after'});}catch(e){if(e.code!==11000)throw e;record=await RateLimit.findOneAndUpdate({_id:key},{$inc:{count:1}},{returnDocument:'after'});}return record.count<=15;
}
export async function limitedJson(req,max=16384){const reader=req.body?.getReader();if(!reader)throw Error('Missing body');let n=0;const chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>max){await reader.cancel();throw Error('Request too large');}chunks.push(Buffer.from(value));}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}finally{reader.releaseLock();}}
