import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
const green='#123D29',gold='#C6A052',ink='#20221F',muted='#5C655B';
const money=c=>c===null?'Pending confirmation':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
export const terms='This quotation is an estimate and does not constitute a confirmed order or payment receipt. Claire Leader Global Group will contact you to confirm product availability, delivery arrangements and the final payable amount before payment.';
const demoText=['DEMO ONLY - ZELLE PAYMENT NOT CONFIGURED - DO NOT SEND MONEY','DEMO ONLY - CASH APP PAYMENT NOT CONFIGURED - DO NOT SEND MONEY'];
export async function generatePdf(q,c){
 const doc=new PDFDocument({size:'LETTER',margin:36,bufferPages:true,info:{Title:'Quotation '+q.reference,Author:'Claire Leader Global Group'}});
 const chunks=[];const done=new Promise((resolve,reject)=>{doc.on('data',b=>chunks.push(b));doc.on('end',()=>resolve(Buffer.concat(chunks)));doc.on('error',reject)});
 const W=540,left=36;
 const text=(s,x,y,opts={})=>doc.font(opts.bold?'Helvetica-Bold':'Helvetica').fontSize(opts.size||10).fillColor(opts.color||ink).text(String(s??''),x,y,{width:opts.width||W,align:opts.align||'left',lineGap:2});
 function header(){doc.rect(0,0,612,100).fill(green);doc.font('Times-Bold').fontSize(32).fillColor(gold).text('CL',36,24,{lineBreak:false});text('CLAIRE LEADER GLOBAL GROUP',97,28,{bold:true,color:'#FFFFFF',size:14,width:345});text('OUR HOME TASTE',97,48,{color:'#E4C87F',size:10,width:345});text(q.demo?'DEMONSTRATION QUOTE':'QUOTATION',350,30,{color:'#FFFFFF',bold:true,size:13,width:225,align:'right'});text(q.reference,350,50,{color:'#E4C87F',size:10,width:225,align:'right'});doc.rect(36,79,540,1.5).fill(gold);const contact=[q.business?.phone,q.business?.publicEmail].filter(Boolean).join('  |  ');if(contact)text(contact,36,84,{color:'#FFFFFF',size:8,width:540});}
 header();
 let y=120;const date=new Date(q.createdAt);text('QUOTATION DATE',36,y,{bold:true,size:8,color:muted});text(date.toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'}),36,y+14,{bold:true,size:10});text('STATUS',320,y,{bold:true,size:8,color:muted});text(q.demo?'DEMO / NOT PAYABLE':'PENDING REVIEW',320,y+14,{bold:true,size:10,color:green});
 y+=40;text('CUSTOMER',36,y,{bold:true,color:green,size:9,width:250});text('DELIVERY ADDRESS',320,y,{bold:true,color:green,size:9,width:256});const a=q.deliveryAddress;const cust=[q.customer.name,q.customer.email,q.customer.phone].filter(Boolean).join('\n');const addr=[a.street,a.unit,[a.city,a.state,a.zip].join(' ')].filter(Boolean).join('\n');text(cust,36,y+15,{width:255});const aY=doc.y;text(addr,320,y+15,{width:256});y=Math.max(aY,doc.y)+17;
 if(a.instructions){text('Delivery instructions: '+a.instructions,36,y,{size:9,width:540});y=doc.y+10;}
 function tableHead(){doc.rect(left,y,W,28).fill(green);for(const [s,x,w,align] of [['PRODUCT',46,205],['SIZE',250,122],['QTY',374,38,'right'],['UNIT',414,73,'right'],['TOTAL',489,77,'right']])text(s,x,y+9,{bold:true,color:'#FFFFFF',size:8,width:w,align});y+=28}
 function newPage(){doc.addPage();header();y=120;}
 tableHead();
 for(let i=0;i<q.items.length;i++){const item=q.items[i];doc.font('Helvetica').fontSize(10);const rowH=Math.max(36,doc.heightOfString(item.name,{width:195})+18,doc.heightOfString(item.size,{width:115})+18);if(y+rowH>675){newPage();tableHead()}doc.rect(left,y,W,rowH).fill(i%2?'#FFFFFF':'#F6F2E8');text(item.name,46,y+10,{width:195,bold:true});text(item.size,250,y+10,{width:115,size:9});text(item.quantity,374,y+10,{width:38,align:'right'});text(money(item.unitPriceCents),414,y+10,{width:73,align:'right'});text(money(item.lineTotalCents),489,y+10,{width:77,align:'right',bold:true});y+=rowH}
 y+=12;
 if(y+315>720)newPage();
 for(const [label,value] of [['Product subtotal',q.subtotalCents],['Delivery',q.deliveryFeeCents],['Taxes',q.taxCents]]){text(label,315,y,{width:130,size:9,color:muted});text(money(value),445,y,{width:131,size:9,align:'right'});y+=17}
 doc.rect(36,y,W,38).fill(green);text(q.totalEstimateCents===null?'ESTIMATED PRODUCT SUBTOTAL':'TOTAL ESTIMATE',46,y+13,{color:'#FFFFFF',bold:true,size:10,width:300});text(money(q.totalEstimateCents??q.subtotalCents),350,y+9,{color:'#E4C87F',bold:true,size:18,width:216,align:'right'});y+=49;
 const hasOfficialQr=Object.keys(c.officialQr||{}).length>0;
 if((q.demo&&c.demoQr)||(!q.demo&&c.samplePaymentQr===true&&!hasOfficialQr)){for(let i=0;i<2;i++){const x=36+i*275;const name=['Zelle','Cash App'][i],accent=['#6D1F9E','#087F42'][i];doc.roundedRect(x,y,265,100,4).lineWidth(.7).strokeColor('#D3D8D0').stroke();doc.rect(x,y,4,100).fill(accent);const qr=await QRCode.toBuffer(demoText[i],{width:320,margin:4,errorCorrectionLevel:'M'});doc.image(qr,x+10,y+12,{width:74,height:74});text(name,x+91,y+13,{size:12,bold:true,color:accent,width:160});text('SAMPLE QR CODE - NOT FOR PAYMENT',x+91,y+34,{size:8,bold:true,color:ink,width:160});text('Demonstration only. Do not send money.',x+91,y+64,{size:8,color:muted,width:160});}y+=113;}
 else if(!q.demo&&hasOfficialQr){for(let i=0;i<2;i++){const key=['zelle','cashapp'][i],p=c.officialQr[key],x=36+i*275,name=['Zelle','Cash App'][i],accent=['#6D1F9E','#087F42'][i];doc.roundedRect(x,y,265,100,4).lineWidth(.7).strokeColor('#D3D8D0').stroke();doc.rect(x,y,4,100).fill(accent);if(p){doc.image(p.buffer,x+10,y+12,{fit:[74,74]});text(name,x+91,y+10,{size:12,bold:true,color:accent,width:162});text(p.recipient,x+91,y+29,{size:8,width:160});text('Pay only after confirmation by the business owner.',x+91,y+65,{size:8,color:muted,width:160});}else{text(name,x+14,y+13,{size:12,bold:true,color:accent,width:235});text('Payment instructions will be provided after confirmation.',x+14,y+36,{size:9,width:235});}}y+=113;}
 else {text('PAYMENT: ZELLE OR CASH APP',36,y,{bold:true,size:10,color:green});y+=15;text('Payment instructions will be provided after the business owner confirms availability, delivery and the final amount.',36,y,{size:9});y=doc.y+10;}
 if(q.preferredPaymentMethod){text('Preferred payment: '+q.preferredPaymentMethod,36,y,{size:9});y=doc.y+5;}
 if(q.customerComments){if(y>660)newPage();text('Comments: '+q.customerComments,36,y,{size:9});y=doc.y+8;}
 if(y+70>730)newPage();
 text(terms,36,y,{size:8,color:muted});y=doc.y+10;text('Thank you for your trust!',36,y,{size:11,bold:true,color:green});
 const range=doc.bufferedPageRange();
 for(let i=0;i<range.count;i++){doc.switchToPage(i);doc.save();doc.rect(36,750,W,1).fill(gold);const old=doc.page.margins.bottom;doc.page.margins.bottom=0;text(q.reference,36,760,{size:8,color:muted,width:405});text('Page '+(i+1)+' of '+range.count,441,760,{size:8,color:muted,width:135,align:'right'});doc.page.margins.bottom=old;doc.restore();}
 doc.end();return done;
}
