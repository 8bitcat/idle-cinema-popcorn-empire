import fs from 'fs'; import crypto from 'crypto';
const key=fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8','utf8'),b=(o)=>Buffer.from(JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1000);
const h=b({alg:'ES256',kid:'94H7H2CY53',typ:'JWT'}),p=b({iss:'08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b',iat:n-60,exp:n+600,aud:'appstoreconnect-v1'});
const r=await fetch('https://api.appstoreconnect.apple.com/v1/apps/6850369907/appStoreVersions?limit=3&fields[appStoreVersions]=versionString,appStoreState',{headers:{Authorization:`Bearer ${h}.${p}.${crypto.sign('sha256',Buffer.from(`${h}.${p}`),{key,dsaEncoding:'ieee-p1363'}).toString('base64url')}`}});
console.log(new Date().toTimeString().slice(0,5),r.status,r.headers.get('x-rate-limit'),((await r.json()).data||[]).map(v=>v.attributes.versionString+' '+v.attributes.appStoreState).join(', '));
