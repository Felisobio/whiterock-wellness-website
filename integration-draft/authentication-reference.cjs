/* Staging reference only. Not a public HTTP handler. Run from trusted server-side code. */
'use strict';
async function testConnection(env = process.env, fetcher = fetch) {
  const {ENTRA_TENANT_ID:tenant,ENTRA_CLIENT_ID:client,ENTRA_CLIENT_SECRET_V2:secret,POWER_AUTOMATE_BOOKING_URL:endpoint} = env;
  const guid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
  if (!guid.test(tenant || '') || !guid.test(client || '') || !secret || !endpoint) throw new Error('Missing or invalid staging configuration');
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.environment.api.powerplatform.com') || url.username || url.password || !url.pathname.includes('/workflows/37f5f3cd0a224dab88db04ff15859788/triggers/manual/paths/invoke')) throw new Error('Unexpected staging endpoint');
  // OAuth-only request: retain the API version, never SAS authorization parameters.
  url.search = '';
  url.searchParams.set('api-version','1');
  url.hash = '';
  const tokenResponse = await fetcher('https://login.microsoftonline.com/'+tenant+'/oauth2/v2.0/token',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
    body:new URLSearchParams({client_id:client,client_secret:secret,grant_type:'client_credentials',scope:'https://service.flow.microsoft.com//.default'})
  });
  if (!tokenResponse.ok) throw new Error('Token request failed: '+tokenResponse.status);
  const token = (await tokenResponse.json()).access_token;
  if (typeof token !== 'string' || !token) throw new Error('Missing access token');
  const response = await fetcher(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({test:true,source:'synthetic',requestId:require('node:crypto').randomUUID()})});
  if (!response.ok) {
    let claims={};try{claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString('utf8'));}catch{}
    const audience=claims.aud==='https://service.flow.microsoft.com/'?'expected':claims.aud==='https://service.flow.microsoft.com'?'missing trailing slash':'other';
    const identity=claims.oid==='c906d49d-ef27-422b-b236-d1b857ec980d'?'matches':!claims.oid?'missing':'mismatch';
    const tenantMatch=claims.tid===tenant?'matches':'mismatch';
    let errorCode='unknown';try{const body=await response.json();const code=body?.error?.code; if(typeof code==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,79}$/.test(code))errorCode=code;}catch{}
    throw new Error('Staging flow failed: '+response.status+'; audience='+audience+'; identity='+identity+'; tenant='+tenantMatch+'; application='+((claims.appid||claims.azp)==='bb1b7912-b1ba-4327-8940-638565ebbc55'?'matches':!(claims.appid||claims.azp)?'missing':'mismatch')+'; code='+errorCode);
  }
  const result = await response.json();
  if (result.success !== true || result.environment !== 'staging') throw new Error('Unexpected staging response');
  return {success:true,environment:'staging'};
}
module.exports={testConnection};
