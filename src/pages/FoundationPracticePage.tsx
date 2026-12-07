import { useAuth } from "@/hooks/useAuth";
import { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
type PracticeQuestion = Record<string,string>;
const subjectData = {
  Physics: () => import("../../content/launch/physics.csv?raw"),
  Chemistry: () => import("../../content/launch/chemistry.csv?raw"),
  Mathematics: () => import("../../content/launch/mathematics.csv?raw"),
};
type Subject = keyof typeof subjectData;
const pageSize = 12;
const EMPTY: PracticeQuestion[] = [];
export default function FoundationPracticePage() {
  const [params] = useSearchParams();
  const {user}=useAuth();
  const requestedSubject = params.get("subject");
  const initialSubject: Subject = requestedSubject && Object.prototype.hasOwnProperty.call(subjectData,requestedSubject) ? requestedSubject as Subject : "Physics";
  const [subject,setSubject] = useState<Subject>(initialSubject);
  const [chapter,setChapter] = useState(params.get("chapter") || "");
  const [query,setQuery] = useState(params.get("topic") || "");
  const [page,setPage] = useState(0);
  const [answers,setAnswers] = useState<Record<string,string>>({});
  const [checked,setChecked] = useState<Record<string,boolean>>({});
  const [statusFilter,setStatusFilter]=useState("all");
  const [loadedFor,setLoadedFor]=useState<string|null>(null);
  const storageKey=user?.id?"phynetix:foundation-progress:"+user.id:null;
  useEffect(()=>{setAnswers({});setChecked({});setLoadedFor(null);if(!storageKey)return;try{const data=JSON.parse(localStorage.getItem(storageKey)||"{}");if(data.answers&&typeof data.answers==="object")setAnswers(data.answers);if(data.checked&&typeof data.checked==="object")setChecked(data.checked);}catch{}setLoadedFor(storageKey);},[storageKey]);
  useEffect(()=>{if(!storageKey||loadedFor!==storageKey)return;try{localStorage.setItem(storageKey,JSON.stringify({answers,checked}));}catch{}},[storageKey,loadedFor,answers,checked]);
  const {data:items=EMPTY,isPending,isError,refetch}=useQuery({queryKey:["foundation-questions",subject],staleTime:Infinity,gcTime:30*60*1000,retry:false,queryFn:async()=>{
    const [{default:raw},{default:Papa}]=await Promise.all([subjectData[subject](),import("papaparse")]);
    const parsed=Papa.parse<PracticeQuestion>(raw,{header:true,skipEmptyLines:true});
    if(parsed.errors.length||parsed.data.length!==380)throw new Error("Question data unavailable");
    return parsed.data;
  }});
  const chapters = useMemo(()=>[...new Set(items.map(q=>q.chapter))],[items]);
  const filtered = useMemo(()=>items.filter(q=>(!chapter||q.chapter===chapter)&&(!query||[q.question_text,q.chapter,q.topic].join(" ").toLowerCase().includes(query.trim().toLowerCase()))&&(statusFilter==="all"||(statusFilter==="attempted")===!!checked[q.tags.split(";").slice(-1)[0]])),[items,chapter,query,statusFilter,checked]);
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
  const current=Math.min(page,pages-1);
  const id=(q:PracticeQuestion)=>q.tags.split(";").slice(-1)[0]||q.question_text;
  const isCorrect=(q:PracticeQuestion)=>{
    const answer=answers[id(q)]??"";
    if(q.question_type==="integer")return answer.trim()!==""&&Number.isFinite(Number(answer))&&Math.abs(Number(answer)-Number(q.correct_answer))<0.01;
    return answer===q.correct_answer;
  };
  const attempted=items.filter(q=>checked[id(q)]).length;
  return <DashboardLayout><div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
    <header className="space-y-3">
      <Link to="/question-bank" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={15}/> Question bank</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">PhyNetix · Foundation practice</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Build your PCM foundations</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Original foundation and standard-level practice with worked explanations. Not official previous-year papers.</p></div>
        <div className="rounded-lg border bg-card px-4 py-3"><div className="text-xl font-semibold tabular-nums">{attempted}/380</div><div className="text-xs text-muted-foreground">Attempted on this device</div></div>
      </div>
    </header>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4"><div><h2 className="font-semibold">Need a concept refresher?</h2><p className="text-sm text-muted-foreground">45 foundation lessons with worked examples and linked practice.</p></div><Button asChild variant="outline" size="sm"><Link to="/question-bank/foundation/courses">Study courses <ArrowRight size={15} className="ml-2"/></Link></Button></div>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4"><div><h2 className="font-semibold">Free foundation mock series</h2><p className="text-sm text-muted-foreground">10 timed PCM papers · 75 questions each · worked solutions.</p></div><Button asChild size="sm"><Link to="/batches/2b963622-8507-e0f5-d70f-9a4648224885">Explore mock tests <ArrowRight size={15} className="ml-2"/></Link></Button></div>
    <div className="space-y-4 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap gap-2">{(Object.keys(subjectData) as Subject[]).map(s=><Button key={s} variant={subject===s?"default":"outline"} onClick={()=>{setSubject(s);setChapter("");setQuery("");setPage(0);}}>{s} <span className="ml-2 text-xs opacity-70">380</span></Button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Chapter<select className="mt-1 block h-10 w-full rounded-md border bg-background px-3" value={chapter} onChange={e=>{setChapter(e.target.value);setPage(0);}}><option value="">All chapters</option>{chapters.map(c=><option key={c}>{c}</option>)}</select></label><label className="text-sm">Search<Input className="mt-1" placeholder="Search questions or topics" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/></label></div>
      <label className="text-sm">Progress filter<select className="ml-2 rounded-md border bg-background p-2" value={statusFilter} onChange={e=>{setStatusFilter(e.target.value);setPage(0);}}><option value="all">All</option><option value="attempted">Attempted</option><option value="unattempted">Unattempted</option></select></label>
      <p className="text-xs text-muted-foreground">{filtered.length} questions · 4 marks correct, −1 incorrect</p>
    </div>
    {isPending&&<div role="status" className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-32 rounded-xl border bg-muted/40 animate-pulse"/>)}<p className="text-sm text-muted-foreground">Loading {subject} questions…</p></div>}
    {isError&&<div className="rounded-xl border p-6 text-sm">Could not load questions. <Button size="sm" variant="outline" onClick={()=>void refetch()}>Retry</Button></div>}
    {!isPending&&!isError&&filtered.length===0&&<p className="rounded-xl border p-8 text-center text-muted-foreground">No questions match your filters.</p>}
    {filtered.slice(current*pageSize,(current+1)*pageSize).map((q,i)=>{
      const key=id(q),done=Boolean(checked[key]),answer=answers[key]??"",correct=isCorrect(q);
      return <article key={key} className="space-y-4 rounded-xl border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"><span>Q{current*pageSize+i+1} · {q.chapter}</span><span>{q.question_type==="integer"?"Numerical":"Single correct"} · {q.difficulty} · {key}</span></div>
        <h2 className="text-base font-medium leading-relaxed">{q.question_text}</h2>
        {q.question_image_url&&<img className="max-h-56 w-full max-w-md rounded-md border bg-white object-contain" src={q.question_image_url} alt={q.topic+" diagram"} loading="lazy"/>}
        {q.question_type==="integer"?<Input className="max-w-xs" inputMode="decimal" placeholder="Enter numerical answer" aria-label="Numerical answer" disabled={done} value={answer} onChange={e=>setAnswers(a=>({...a,[key]:e.target.value}))}/>:<div className="grid gap-2 sm:grid-cols-2">{["A","B","C","D"].map((option,j)=><button key={option} type="button" disabled={done} aria-pressed={answer===option} className={`rounded-lg border p-3 text-left text-sm transition-colors ${done&&option===q.correct_answer?"border-emerald-600 bg-emerald-500/10":answer===option?"border-primary bg-primary/10":"hover:bg-muted"}`} onClick={()=>setAnswers(a=>({...a,[key]:option}))}><span className="mr-3 font-semibold">{option}.</span>{q["option_"+(j+1)]}</button>)}</div>}
        {done?<div className="space-y-3 rounded-lg bg-muted/50 p-4"><p className="flex items-center gap-2 text-sm font-semibold">{correct?<CheckCircle2 className="text-emerald-600" size={18}/>:<XCircle className="text-destructive" size={18}/>} {correct?"Correct · +4":"Incorrect · −1"} <span className="ml-auto text-muted-foreground">Answer: {q.correct_answer}</span></p><p className="text-sm leading-relaxed">{q.solution_text}</p><Button size="sm" variant="outline" onClick={()=>{setChecked(c=>({...c,[key]:false}));setAnswers(a=>({...a,[key]:""}));}}>Try again</Button></div>:<Button size="sm" disabled={!answer.trim()} onClick={()=>{if(q.question_type==="integer"&&!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(answer.trim()))return;setChecked(c=>({...c,[key]:true}));}}>Check answer</Button>}
      </article>;
    })}
    <div className="flex items-center justify-between gap-3"><Button variant="outline" disabled={current===0} onClick={()=>{setPage(current-1);window.scrollTo({top:0,behavior:"smooth"});}}><ArrowLeft size={16} className="mr-1"/> Previous</Button><span className="text-sm tabular-nums text-muted-foreground">{current+1} / {pages}</span><Button variant="outline" disabled={current>=pages-1} onClick={()=>{setPage(current+1);window.scrollTo({top:0,behavior:"smooth"});}}>Next <ArrowRight size={16} className="ml-1"/></Button></div>
  </div></DashboardLayout>;
}
