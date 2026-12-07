export function safeReturnPath(value: string|null): string|null {
  if(!value || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f]/.test(value))return null;
  try{const url=new URL(value,"https://phynetix.me");if(url.origin!=="https://phynetix.me"||/^\/(auth|login|signup|staff-login)(\/|$)/.test(url.pathname))return null;return url.pathname+url.search+url.hash;}catch{return null;}
}
export function activeEnrollment(row:any, now=Date.now()):boolean{
 if(!row||row.is_active===false||(row.status!=null&&row.status!=="active"))return false;
 if(row.is_active!==true&&row.status!=="active")return false;
 if(row.expires_at){const end=Date.parse(row.expires_at);if(!Number.isFinite(end)||end<=now)return false;}
 return true;
}
export function latestDate(...values:(string|null|undefined)[]):string|null{
 const dates=values.filter((v):v is string=>!!v&&Number.isFinite(Date.parse(v)));
 return dates.sort((a,b)=>Date.parse(b)-Date.parse(a))[0]??null;
}
export function hasPracticeAnswer(value:unknown):boolean{
 return value!==null&&value!==undefined&&(typeof value!=="string"||value.trim()!=="")&&(!Array.isArray(value)||value.length>0);
}
export function practiceCorrect(kind:string,key:unknown,answer:unknown):boolean{
 if(!hasPracticeAnswer(answer)||!hasPracticeAnswer(key))return false;
 if(kind==="integer"){const pattern=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;return pattern.test(String(answer).trim())&&pattern.test(String(key).trim())&&Number.isFinite(Number(answer))&&Number.isFinite(Number(key))&&Math.abs(Number(answer)-Number(key))<0.01;}
 if(kind==="multi_choice"||kind==="multiple_choice"||kind==="multiple_correct"){if(!Array.isArray(key)||!Array.isArray(answer))return false;const a=[...new Set(answer.map(String))].sort(),b=[...new Set(key.map(String))].sort();return b.length>0&&a.length===b.length&&a.every((v,i)=>v===b[i]);}
 return String(answer)===String(key);
}
