'use strict';
const {testConnection}=require('../integration-draft/authentication-reference.cjs');
const crypto=require('node:crypto');
async function report(){
 const {ENTRA_TENANT_ID:t,ENTRA_CLIENT_ID:c,ENTRA_CLIENT_SECRET_V2:s,POWER_AUTOMATE_REPORT_URL:e}=process.env;
 const guid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
 if(!guid.test(t||'')||!guid.test(c||'')||!s||!e)throw Error('Missing or invalid staging configuration');
 const u=new URL(e);
 if(u.protocol!=='https:'||u.hostname!=='default89eeb06bf74d4def9463ffa01a2e83.66.environment.api.powerplatform.com'||u.username||u.password||!/^\/powerautomate\/automations\/direct\/cu\/\d+\/workflows\/[a-f0-9]{32}\/triggers\/manual\/paths\/invoke$/.test(u.pathname)||u.pathname.includes('37f5f3cd0a224dab88db04ff15859788'))throw Error('Unexpected staging endpoint');
 u.search='';u.hash='';u.searchParams.set('api-version','1');
 const tr=await fetch('https://login.microsoftonline.com/'+t+'/oauth2/v2.0/token',{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),body:new URLSearchParams({client_id:c,client_secret:s,grant_type:'client_credentials',scope:'https://service.flow.microsoft.com//.default'})});
 if(!tr.ok)throw Error('Token request failed: '+tr.status);
 const token=(await tr.json()).access_token;if(typeof token!=='string'||!token)throw Error('Missing access token');
 const rr=await fetch(u,{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({test:true})});
 if(!rr.ok)throw Error('Staging flow failed: '+rr.status);
 const d=await rr.json();if(d.success!==true||d.environment!=='staging'||!Number.isInteger(d.totalTestBookings)||d.totalTestBookings<0||d.totalTestBookings>100||!Number.isInteger(d.confirmedBookings)||d.confirmedBookings<0||d.confirmedBookings>d.totalTestBookings||!Number.isInteger(d.attendedBookings)||d.attendedBookings<0||d.attendedBookings>d.totalTestBookings||d.confirmedBookings+d.attendedBookings>d.totalTestBookings||typeof d.totalRevenue!=='number'||!Number.isFinite(d.totalRevenue)||d.totalRevenue<0)throw Error('Unexpected staging response');
 return {success:true,environment:'staging',totalTestBookings:d.totalTestBookings,confirmedBookings:d.confirmedBookings,attendedBookings:d.attendedBookings,totalRevenue:d.totalRevenue};
}
exports.handler=async function(event){
 const reply=(statusCode,body)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(body)});
 if(process.env.CONTEXT==='production'||process.env.BRANCH==='main'||event.headers?.host!=='whiterock-ads-integration-staging--whiterock-wellness.netlify.app') return reply(404,{success:false});
 if(event.httpMethod!=='POST') return reply(405,{success:false});
 const key=process.env.STAGING_TEST_KEY_V3;
 const supplied=event.headers?.authorization||event.headers?.Authorization||'';
 if(!key||key.length<32) return reply(503,{success:false});
 const digest=x=>crypto.createHash('sha256').update(x).digest();
 if(!crypto.timingSafeEqual(digest(supplied),digest('Bearer '+key))) return reply(403,{success:false});
 try{return reply(200,await report());}catch(error){const m=String(error?.message||'');const allowed=/^(Missing or invalid staging configuration|Unexpected staging endpoint|Token request failed: [0-9]{3}|Missing access token|Staging flow failed: [0-9]{3}(?:; audience=(?:expected|missing trailing slash|other); identity=(?:matches|mismatch|missing); tenant=(?:matches|mismatch)(?:; application=(?:matches|mismatch|missing))?(?:; code=[A-Za-z][A-Za-z0-9_]{0,79})?)?|Unexpected staging response)$/;return reply(502,{success:false,diagnostic:allowed.test(m)?m:'Network or runtime failure'});}
};
