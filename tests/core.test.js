import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {PNG} from 'pngjs';
import jsQR from 'jsqr';
import {calculateTotals,priceItems} from '../lib/services/pricing.js';
import {demoProducts} from '../lib/services/demo-catalog.js';
import {quoteSchema} from '../lib/validation/quote.js';
import {checkToken,tokenFor,requestHash} from '../lib/security/token.js';
import {generatePdf} from '../lib/pdf/quotation.js';
const items=[{productSlug:'penja-white-pepper',variantId:'demo-100g',quantity:2},{productSlug:'chili-pepper-oil',variantId:'demo-150ml',quantity:1}];
const payload={customer:{name:'Demo Customer',email:'demo@example.com'},deliveryAddress:{street:'100 Example St',city:'Example City',state:'MD',zip:'00000'},items,accepted:true};
test('server reprices two items from trusted catalog',()=>{const priced=priceItems(items,demoProducts,true);assert.equal(calculateTotals(priced).subtotalCents,3400);assert.equal(calculateTotals(priced).totalEstimateCents,null);assert.equal(calculateTotals(priced,500,100).totalEstimateCents,4000);});
test('production rejects unapproved demo products',()=>assert.throws(()=>priceItems(items,demoProducts,false)));
test('duplicate and unavailable selections rejected',()=>{assert.throws(()=>priceItems([items[0],items[0]],demoProducts,true));assert.throws(()=>priceItems([{...items[0],variantId:'unknown'}],demoProducts,true));});
test('schema rejects client prices, invalid quantities, injected objects and spam',()=>{assert(quoteSchema.safeParse(payload).success);for(const variant of [{...payload,subtotalCents:1},{...payload,items:[{...items[0],unitPriceCents:1}]},{...payload,items:[{...items[0],quantity:0}]},{...payload,customer:{name:{$gt:''},email:'demo@example.com'}},{...payload,website:'spam'},{...payload,accepted:false}])assert.equal(quoteSchema.safeParse(variant).success,false);});
test('PDF authorization is scoped, signed and expires',()=>{const key=randomUUID(),ref='CLG-2026-000001',secret='secret-for-tests-only',now=Date.now();const token=tokenFor(ref,key,secret,now);assert(checkToken(token,ref,key,secret,now));assert(!checkToken(token,'CLG-2026-000002',key,secret,now));assert(!checkToken(token,ref,key,secret,now+901000));assert(!checkToken(token,ref,randomUUID(),secret,now));assert(!checkToken(token+'x',ref,key,secret,now));});
test('request payload hash changes with quantity',()=>assert.notEqual(requestHash(payload),requestHash({...payload,items:[{...items[0],quantity:4}]})));
for(const [name,text] of [['zelle','DEMO ONLY - ZELLE PAYMENT NOT CONFIGURED - DO NOT SEND MONEY'],['cashapp','DEMO ONLY - CASH APP PAYMENT NOT CONFIGURED - DO NOT SEND MONEY']])test(name+' demonstration QR decodes to safe plain text',()=>{const png=PNG.sync.read(readFileSync('public/images/payment/'+name+'-demo-qr.png'));assert.equal(jsQR(new Uint8ClampedArray(png.data),png.width,png.height).data,text);});
test('PDF generation returns a complete PDF',async()=>{const priced=priceItems(items,demoProducts,true),pdf=await generatePdf({...payload,items:priced,...calculateTotals(priced),createdAt:new Date(),demo:true,reference:'CLG-2026-000001',business:{}},{demoQr:true});assert.equal(pdf.subarray(0,4).toString(),'%PDF');assert(pdf.length>5000);assert(pdf.toString('latin1').includes('%%EOF'));});

test('production quotation only embeds sample QR images with explicit preview opt-in',async()=>{
 const priced=priceItems(items,demoProducts,true);
 const q={...payload,items:priced,...calculateTotals(priced),createdAt:new Date(),demo:false,reference:'CLG-2026-000002',business:{}};
 const imageCount=pdf=>(pdf.toString('latin1').match(/\/Subtype \/Image\b/g)||[]).length;
 assert.equal(imageCount(await generatePdf(q,{demoQr:true})),0);
 assert.equal(imageCount(await generatePdf(q,{samplePaymentQr:false})),0);
 assert(imageCount(await generatePdf(q,{samplePaymentQr:true}))>=2);
 // A configured official card must take precedence; a missing second method must not receive a sample.
 const png=readFileSync('public/images/payment/zelle-demo-qr.png');
 const official={zelle:{recipient:'Synthetic test fixture only',buffer:png}};
 const officialOnly=await generatePdf(q,{officialQr:official});
 const officialWithPreview=await generatePdf(q,{officialQr:official,samplePaymentQr:true});
 assert(imageCount(officialOnly)>0);
 assert.equal(imageCount(officialWithPreview),imageCount(officialOnly));
});
