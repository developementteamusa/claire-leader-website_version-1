import {SESv2Client,SendEmailCommand} from '@aws-sdk/client-sesv2';
import {money} from '../services/pricing.js';
import {EmailLog} from '../../models/index.js';
const safe=s=>String(s??'').replace(/[\r\n]/g,' ');
export async function sendQuoteEmails(q,c,pdf){
 if(c.demo)return {customerEmailStatus:'DEMO_NOT_SENT',businessEmailStatus:'DEMO_NOT_SENT'};
 const items=q.items.map(i=>i.name+' ('+i.size+') × '+i.quantity+' — '+money(i.lineTotalCents)).join('\n');
 const estimate=q.totalEstimateCents===null?'Estimated product subtotal (delivery/taxes pending): '+money(q.subtotalCents):'Total estimate: '+money(q.totalEstimateCents);
 const a=q.deliveryAddress;
 const customer='Hello '+q.customer.name+',\n\nThank you for requesting a quotation from Claire Leader Global Group.\nReference: '+q.reference+'\n\n'+items+'\n\n'+estimate+'\n\nYour PDF is attached. We will contact you to confirm product availability, delivery and payment. Do not send payment until confirmed.\n'+[q.business?.phone,q.business?.publicEmail].filter(Boolean).join(' | ');
 const owner='New quotation: '+q.reference+'\nCustomer: '+q.customer.name+'\nEmail: '+q.customer.email+'\nPhone: '+(q.customer.phone||'Not provided')+'\nDelivery: '+[a.street,a.unit,a.city,a.state,a.zip].filter(Boolean).join(', ')+'\nInstructions: '+a.instructions+'\n\n'+items+'\n\n'+estimate+'\nPreferred payment: '+(q.preferredPaymentMethod||'Not specified')+'\nComments: '+q.customerComments+'\n\nPlease confirm availability, delivery and payment with the customer.';
 let client;const send=async(type,to,subject,body)=>{let status='FAILED',providerMessageId,sanitizedError;
 try{if(!c.from||!to||!c.region)throw Error('SES configuration missing');client??=new SESv2Client({region:c.region,maxAttempts:2});const res=await client.send(new SendEmailCommand({FromEmailAddress:c.from,Destination:{ToAddresses:[to]},Content:{Simple:{Subject:{Data:safe(subject),Charset:'UTF-8'},Body:{Text:{Data:body,Charset:'UTF-8'}},Attachments:[{RawContent:pdf,FileName:q.reference+'.pdf',ContentType:'application/pdf',ContentDisposition:'ATTACHMENT',ContentTransferEncoding:'BASE64'}]}}}));status='SENT';providerMessageId=res.MessageId;}catch(e){sanitizedError=String(e.name||'EmailError').slice(0,50);}
 try{await EmailLog.create({reference:q.reference,recipientType:type,status,providerMessageId,sanitizedError,expiresAt:q.expiresAt});}catch{console.error('Email log write failed');}return status;};
 const [customerEmailStatus,businessEmailStatus]=await Promise.all([send('customer',q.customer.email,'Your Claire Leader Global Group Quotation – '+q.reference,customer),send('business',c.notificationEmail,'New Customer Quotation Request – '+q.reference,owner)]);
 return {customerEmailStatus,businessEmailStatus};
}
