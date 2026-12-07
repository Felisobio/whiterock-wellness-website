'use strict';
const {testConnection}=require('../integration-draft/authentication-reference.cjs');
const crypto=require('node:crypto');
exports.handler=async function(event){
 const reply=(statusCode,body)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(body)});
 if(process.env.CONTEXT==='production'||process.env.BRANCH==='main'||event.headers?.host!=='whiterock-ads-integration-staging--whiterock-wellness.netlify.app') return reply(404,{success:false});
 if(event.httpMethod!=='POST') return reply(405,{success:false});
 const key=process.env.STAGING_TEST_KEY;
 const supplied=event.headers?.authorization||event.headers?.Authorization||'';
 if(!key||key.length<32) return reply(503,{success:false});
 const digest=x=>crypto.createHash('sha256').update(x).digest();
 if(!crypto.timingSafeEqual(digest(supplied),digest('Bearer '+key))) return reply(403,{success:false});
 try{return reply(200,await testConnection());}catch{return reply(502,{success:false});}
};
