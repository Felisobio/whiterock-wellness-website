/* Staging reference only. Not a public HTTP handler. Run from trusted server-side code. */
'use strict';
async function testConnection(env = process.env, fetcher = fetch) {
  const {ENTRA_TENANT_ID:tenant,ENTRA_CLIENT_ID:client,ENTRA_CLIENT_SECRET:secret,POWER_AUTOMATE_BOOKING_URL:endpoint} = env;
  const guid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
  if (!guid.test(tenant || '') || !guid.test(client || '') || !secret || !endpoint) throw new Error('Missing or invalid staging configuration');
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.environment.api.powerplatform.com') || url.username || url.password || !url.pathname.includes('/workflows/37f5f3cd0a224dab88db04ff15859788/triggers/manual/paths/invoke')) throw new Error('Unexpected staging endpoint');
  const tokenResponse = await fetcher('https://login.microsoftonline.com/'+tenant+'/oauth2/v2.0/token',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
    body:new URLSearchParams({client_id:client,client_secret:secret,grant_type:'client_credentials',scope:'https://service.flow.microsoft.com/.default'})
  });
  if (!tokenResponse.ok) throw new Error('Token request failed: '+tokenResponse.status);
  const token = (await tokenResponse.json()).access_token;
  if (typeof token !== 'string' || !token) throw new Error('Missing access token');
  const response = await fetcher(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({test:true,source:'synthetic',requestId:require('node:crypto').randomUUID()})});
  if (!response.ok) throw new Error('Staging flow failed: '+response.status);
  const result = await response.json();
  if (result.success !== true || result.environment !== 'staging') throw new Error('Unexpected staging response');
  return {success:true,environment:'staging'};
}
module.exports={testConnection};
