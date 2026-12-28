
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
const project = Deno.env.get('SUPABASE_URL')!;
const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(project, service,{auth:{persistSession:false}});
const originAllow = ['https://monasaadmr-arch.github.io','http://localhost:5173','http://127.0.0.1:5173'];
const json=(body:unknown,status=200,origin='')=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':originAllow.includes(origin)?origin:'https://monasaadmr-arch.github.io','vary':'Origin','access-control-allow-headers':'content-type,authorization,apikey','access-control-allow-methods':'POST,OPTIONS'}});
async function digest(token:string){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));return Array.from(new Uint8Array(buf)).map(x=>x.toString(16).padStart(2,'0')).join('');}
function validToken(token:unknown):token is string{return typeof token==='string'&&/^[a-f0-9]{64}$/.test(token);}
function correct(q:any,answer:any):boolean{
 if(q.question_type==='text') {const expected=Array.isArray(q.correct_answer)?q.correct_answer:[q.correct_answer];return typeof answer==='string'&&expected.some((s:any)=>String(s).trim().normalize('NFKC').toLowerCase()===answer.trim().normalize('NFKC').toLowerCase());}
 if(q.question_type==='order'){return Array.isArray(answer)&&Array.isArray(q.correct_answer)&&JSON.stringify(answer)===JSON.stringify(q.correct_answer);}
 if(q.question_type==='match'){return !!answer&&typeof answer==='object'&&!Array.isArray(answer)&&JSON.stringify(answer)===JSON.stringify(q.correct_answer);}
 return JSON.stringify(answer)===JSON.stringify(q.correct_answer);
}
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'';
 if(req.method==='OPTIONS')return json({},200,origin);
 if(req.method!=='POST')return json({error:'Method not allowed'},405,origin);
 try{
  const body=await req.json();
  if(!validToken(body.token))return json({error:'Invalid access link'},401,origin);
  const tokenHash=await digest(body.token);
  const {data:student,error:sErr}=await db.from('students').select('id,full_name,active').eq('token_hash',tokenHash).maybeSingle();
  if(sErr||!student?.active)return json({error:'Invalid access link'},401,origin);
  if(body.action==='portal'){
   const {data:items,error:e}=await db.from('assignments').select('id,title,semester,period,mastery_target,course_id,courses(title),created_at,due_at').eq('student_id',student.id).eq('active',true).order('created_at',{ascending:false});
   if(e)throw e;
   const ids=(items||[]).map((a:any)=>a.id);
   let attempts:any[]=[];
   if(ids.length){const r=await db.from('attempts').select('assignment_id,score,learning_mode,completed_at').in('assignment_id',ids);if(r.error)throw r.error;attempts=r.data||[];}
   return json({student:student.full_name,assignments:(items||[]).map((a:any)=>({...a,best:Math.max(0,...attempts.filter(x=>x.assignment_id===a.id).map(x=>Number(x.score)||0)),attempts:attempts.filter(x=>x.assignment_id===a.id).length}))},200,origin);
  }
  const aid=body.assignment_id;
  if(typeof aid!=='string'|| !/^[a-f0-9-]{36}$/.test(aid))return json({error:'Invalid assignment'},400,origin);
  const {data:a,error:ae}=await db.from('assignments').select('id,title,student_id,mastery_target,active,period,semester').eq('id',aid).eq('student_id',student.id).eq('active',true).maybeSingle();
  if(ae||!a)return json({error:'Assignment not available'},404,origin);
  const {data:links,error:le}=await db.from('assignment_questions').select('question_id').eq('assignment_id',aid);
  if(le)throw le;
  const ids=(links||[]).map((x:any)=>x.question_id);
  if(!ids.length)return json({error:'No questions assigned'},404,origin);
  const {data:qs,error:qe}=await db.from('questions').select('id,question,question_type,learning_mode,options,correct_answer,media_url,explanation,active').in('id',ids).eq('active',true);
  if(qe)throw qe;
  function shuffle(input:any[]){const a=[...input];for(let i=a.length-1;i>0;i--){const rand=crypto.getRandomValues(new Uint32Array(1))[0];const j=rand%(i+1);[a[i],a[j]]=[a[j],a[i]];}if(a.length>1&&JSON.stringify(a)===JSON.stringify(input))a.reverse();return a;}
  const publicQ=(qs||[]).map(({correct_answer,explanation,active,...safe}:any)=>{
   if(safe.question_type==='order'&&Array.isArray(safe.options))safe.options=shuffle(safe.options);
   if(safe.question_type==='match'&&safe.options&&Array.isArray(safe.options.left)&&Array.isArray(safe.options.right))safe.options={left:safe.options.left,right:shuffle(safe.options.right)};
   return safe;
  });
  if(body.action==='certificate'){
   const {data:passed,error:pe}=await db.from('attempts').select('id,score,correct_questions,total_questions,completed_at').eq('assignment_id',aid).gte('score',Number(a.mastery_target||90)).order('score',{ascending:false}).limit(20);
   if(pe)throw pe;
   if(!passed?.length)return json({error:'Certificate not available'},404,origin);
   const {data:cert,error:ce}=await db.from('certificates').select('attempt_id').in('attempt_id',passed.map((x:any)=>x.id)).limit(20);
   if(ce)throw ce;
   const found=passed.find((x:any)=>(cert||[]).some((c:any)=>c.attempt_id===x.id));
   if(!found)return json({error:'Certificate not available'},404,origin);
   return json({student:student.full_name,title:a.title,score:Number(found.score),mastered:true,correct:found.correct_questions??0,total:found.total_questions??0,attempt_id:found.id,issued_at:found.completed_at},200,origin);
  }
  if(body.action==='load'){
   const {data:drafts}=await db.from('drafts').select('learning_mode,answers').eq('assignment_id',aid);
   return json({assignment:a,questions:publicQ,drafts:drafts||[]},200,origin);
  }
  if(body.action==='save'){
   const mode=body.mode;
   if(!['auditory','visual','written','kinesthetic'].includes(mode))return json({error:'Invalid style'},400,origin);
   const answers=body.answers;
   if(!answers||typeof answers!=='object'||Array.isArray(answers)||JSON.stringify(answers).length>15000)return json({error:'Invalid answers'},400,origin);
   const allowed=new Set((qs||[]).filter((q:any)=>q.learning_mode===mode).map((q:any)=>q.id));
   const sanitized=Object.fromEntries(Object.entries(answers).filter(([k])=>allowed.has(k)));
   const {error:e}=await db.from('drafts').upsert({assignment_id:aid,learning_mode:mode,answers:sanitized,updated_at:new Date().toISOString()},{onConflict:'assignment_id,learning_mode'});
   if(e)throw e;
   return json({ok:true},200,origin);
  }
  if(body.action==='submit'){
   const mode=body.mode;
   const group=(qs||[]).filter((q:any)=>q.learning_mode===mode);
   if(!group.length)return json({error:'No questions for style'},400,origin);
   const answers=body.answers;
   if(!answers||typeof answers!=='object'||JSON.stringify(answers).length>15000)return json({error:'Invalid answers'},400,origin);
   const details=group.map((q:any)=>({id:q.id,correct:correct(q,answers[q.id])}));
   const count=details.filter(d=>d.correct).length;
   const score=Math.round(count/group.length*100);
   const {data:attempt,error:e}=await db.from('attempts').insert({assignment_id:aid,learning_mode:mode,score,answers:Object.fromEntries(group.map((q:any)=>[q.id,answers[q.id]??null])),feedback:Object.fromEntries(details.map(d=>[d.id,d.correct])),correct_questions:count,total_questions:group.length}).select('id').single();
   if(e)throw e;
   if(score >= Number(a.mastery_target||90))await db.from('certificates').insert({attempt_id:attempt.id});
   await db.from('drafts').delete().eq('assignment_id',aid).eq('learning_mode',mode);
   return json({score,mastered:score>=Number(a.mastery_target||90),correct:count,total:group.length,details,student:student.full_name,title:a.title,attempt_id:attempt.id},200,origin);
  }
  return json({error:'Unknown action'},400,origin);
 }catch(e){console.error('student-api',e);return json({error:'تعذر إتمام العملية'},500,origin);}
});
