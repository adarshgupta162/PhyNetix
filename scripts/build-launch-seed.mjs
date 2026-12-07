import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import Papa from 'papaparse';
import assert from 'node:assert/strict';
const subjects=['Physics','Chemistry','Mathematics'];
const rows=subjects.flatMap(subject=>{
  const parsed=Papa.parse(readFileSync('content/launch/'+subject.toLowerCase()+'.csv','utf8'),{header:true,skipEmptyLines:true});
  if(parsed.errors.length)throw Error(JSON.stringify(parsed.errors));
  return parsed.data.map(r=>({...r,id:r.tags.split(';').at(-1)}));
});
const papers=JSON.parse(readFileSync('content/launch/mock-papers.json','utf8'));
const byId=new Map(rows.map(q=>[q.id,q]));
assert.equal(rows.length,1140);assert.equal(byId.size,1140);
assert.equal(new Set(rows.map(q=>q.question_text)).size,1140);
assert.equal(papers.length,10);assert.equal(new Set(papers.flatMap(p=>p.question_ids)).size,750);
const lit=v=>v==null?'NULL':"'"+String(v).replaceAll("'","''")+"'";
const json=v=>lit(JSON.stringify(v))+'::jsonb';
const uid=v=>`md5(${lit('phynetix-launch-foundation-v1:'+v)})::uuid`;
const arr=v=>'ARRAY['+v.map(lit).join(',')+']::text[]';
const type=q=>q.question_type==='integer'?'integer':'single_choice';
const options=q=>q.question_type==='integer'?[]:[1,2,3,4].map(i=>({label:'ABCD'[i-1],text:q['option_'+i],image_url:null}));
const sql=['-- Draft-only content. Review schema and run on staging first.','BEGIN;','SET LOCAL lock_timeout = \'5s\';','SET LOCAL statement_timeout = \'120s\';','SET LOCAL standard_conforming_strings = on;'];
function insert(table,columns,values){sql.push(`INSERT INTO public.${table} (${columns.join(', ')}) VALUES (${values.join(', ')}) ON CONFLICT (id) DO NOTHING;`);}
for(const q of rows){
  assert(q.id&&q.solution_text&&q.question_text);
  if(q.question_type==='integer')assert(Number.isFinite(Number(q.correct_answer)));
  else{assert(/^[A-D]$/.test(q.correct_answer));assert.equal(new Set(options(q).map(o=>o.text)).size,4);}
  insert('phynetix_library',['id','library_id','subject','chapter','topic','question_text','question_image_url','options','correct_answer','question_type','marks','negative_marks','difficulty','time_seconds','solution_text','tags','is_active'],[uid(q.id),lit(q.id),lit(q.subject),lit(q.chapter),lit(q.topic),lit(q.question_text),lit(q.question_image_url||null),json(options(q)),json(q.correct_answer),lit(type(q)),4,1,lit(q.difficulty),Number(q.time_seconds),lit(q.solution_text),arr(q.tags.split(';')),'true']);
}
const batch='foundation-batch';
insert('batches',['id','name','short_description','description','category','price','is_active','is_featured','features'],[uid(batch),lit('PhyNetix PCM Foundation Mock Series'),lit('Ten full-format foundation mock papers'),lit('Original foundation practice. Draft; review difficulty and content before publishing.'),lit('jee_main'),0,'false','false',json(['10 full-format mocks','Worked solutions','PCM performance analysis'])]);
for(const [paperIndex,p] of papers.entries()){
  const qs=p.question_ids.map(id=>byId.get(id));assert(qs.every(Boolean));assert.equal(qs.length,75);
  insert('tests',['id','name','description','exam_type','test_type','duration_minutes','is_published','show_solutions'],[uid(p.id),lit(p.name),lit('Foundation practice draft; not an official JEE paper.'),lit('jee_mains'),lit('full'),180,'false','true']);
  insert('batch_tests',['id','batch_id','test_id','order_index'],[uid(batch+':'+p.id),uid(batch),uid(p.id),paperIndex]);
  let number=1;
  for(const [si,subject] of subjects.entries()){
    const sid=p.id+':'+subject;
    insert('test_subjects',['id','test_id','name','order_index'],[uid(sid),uid(p.id),lit(subject),si]);
    for(const [ti,kind] of ['single_choice','integer'].entries()){
      const section=sid+':'+kind;const selected=qs.filter(q=>q.subject===subject&&type(q)===kind);
      assert.equal(selected.length,ti===0?20:5);
      insert('test_sections',['id','subject_id','name','section_type','order_index'],[uid(section),uid(sid),lit(ti===0?'Single Correct MCQ':'Numerical Answer'),lit(kind),ti]);
      for(const [qi,q] of selected.entries()){
        insert('test_section_questions',['id','test_id','section_id','question_number','order_index','library_question_id','question_text','image_url','options','correct_answer','marks','negative_marks','difficulty','chapter','topic','solution_text','time_seconds'],[uid(p.id+':'+q.id),uid(p.id),uid(section),number++,qi,uid(q.id),lit(q.question_text),lit(q.question_image_url||null),json(options(q)),json(q.correct_answer),4,1,lit(q.difficulty),lit(q.chapter),lit(q.topic),lit(q.solution_text),Number(q.time_seconds)]);
      }
    }
  }
  assert.equal(number,76);
}
sql.push(`DO $$ BEGIN
IF (SELECT count(*) FROM public.phynetix_library WHERE id IN (${rows.map(q=>uid(q.id)).join(',')})) <> 1140 THEN RAISE EXCEPTION 'Foundation library count mismatch'; END IF;
IF (SELECT count(*) FROM public.tests WHERE id IN (${papers.map(p=>uid(p.id)).join(',')})) <> 10 THEN RAISE EXCEPTION 'Mock test count mismatch'; END IF;
IF (SELECT count(*) FROM public.test_section_questions WHERE test_id IN (${papers.map(p=>uid(p.id)).join(',')})) <> 750 THEN RAISE EXCEPTION 'Mock question count mismatch'; END IF;
END $$;`,'COMMIT;');
mkdirSync('content/launch/generated',{recursive:true});writeFileSync('content/launch/generated/seed-drafts.sql',sql.join('\n')+'\n');console.log('Validated draft seed: 1140 library questions, 10 tests, 750 test questions, 1 inactive batch.');
