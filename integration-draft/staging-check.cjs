/* Run only as an explicitly authorized staging build check. No public HTTP handler. */
'use strict';
const {testConnection}=require('./authentication-reference.cjs');
async function main(){
  if(process.env.CONTEXT!=='branch-deploy'||process.env.BRANCH!=='whiterock-ads-integration-staging') throw new Error('Staging branch required');
  const result=await testConnection();
  if(result.success!==true) throw new Error('Connection failed');
  console.log('Synthetic staging authentication succeeded');
}
main().catch(()=>{console.error('Staging authentication failed; inspect configuration securely');process.exitCode=1;});
