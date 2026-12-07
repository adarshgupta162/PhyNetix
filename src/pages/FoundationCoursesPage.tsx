import {useAuth} from "@/hooks/useAuth";
import {useState,useEffect} from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,ArrowRight,BookOpen} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {Button} from "@/components/ui/button";
import lessons from "../../content/launch/foundation-lessons.json";
const subjects=["Physics","Chemistry","Mathematics"] as const;
type Subject=typeof subjects[number];
export default function FoundationCoursesPage(){
 const [subject,setSubject]=useState<Subject>("Physics");
 const {user}=useAuth();const [done,setDone]=useState<string[]>([]);
 useEffect(()=>{try{const value=JSON.parse(localStorage.getItem("phynetix:lessons:"+user?.id)||"[]");setDone(Array.isArray(value)?value.filter(v=>typeof v==="string"):[]);}catch{setDone([]);}},[user?.id]);
 const toggle=(id:string)=>{const next=done.includes(id)?done.filter(v=>v!==id):[...done,id];setDone(next);try{localStorage.setItem("phynetix:lessons:"+user?.id,JSON.stringify(next));}catch{}};
 const selected=lessons.filter(l=>l.subject===subject);
 return <DashboardLayout><div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
 <header className="space-y-3"><Link to="/question-bank/foundation" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={15}/> Foundation practice</Link>
 <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">PhyNetix · Study library</p><h1 className="text-3xl font-semibold tracking-tight">PCM foundation courses</h1><p className="max-w-xl text-sm leading-relaxed text-muted-foreground">45 concise concept lessons, worked examples and linked chapter practice. A starter revision library, not a complete JEE syllabus course. Completion is stored on this device.</p></header>
 <div className="flex flex-wrap gap-2 rounded-xl border bg-card p-4">{subjects.map(s=><Button key={s} variant={s===subject?"default":"outline"} onClick={()=>setSubject(s)}>{s} <span className="ml-2 text-xs opacity-70">{done.filter(v=>v.startsWith(s+":")).length}/15 lessons</span></Button>)}</div>
 <div className="rounded-xl border bg-card p-4 sm:p-5"><h2 className="flex items-center gap-2 font-semibold"><BookOpen size={18}/> How to use this course</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Read the concept and method, cover the worked example and solve it yourself, then open the linked questions. Revisit a lesson when you cannot explain the method without looking.</p></div>
 <section className="space-y-3">{selected.map((lesson,i)=><details key={lesson.topic} className="group rounded-xl border bg-card p-4 sm:p-5">
 <summary className="flex cursor-pointer list-none items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-sm text-muted-foreground">{String(i+1).padStart(2,"0")}</span><div className="flex-1"><p className="text-xs text-muted-foreground">{lesson.chapter}</p><h2 className="font-semibold">{lesson.topic}</h2></div><ArrowRight className="text-muted-foreground transition-transform group-open:rotate-90" size={18}/></summary>
 <div className="mt-5 space-y-4 border-t pt-4 text-sm leading-relaxed"><div><h3 className="mb-1 font-semibold">Core concept</h3><p>{lesson.concept}</p></div><div><h3 className="mb-1 font-semibold">How to solve</h3><p>{lesson.method}</p></div><div className="rounded-lg bg-muted/50 p-4"><h3 className="mb-1 font-semibold">Worked example</h3><p>{lesson.example}</p></div><Button size="sm" variant="outline" className="mr-2" onClick={()=>toggle(subject+":"+lesson.topic)}>{done.includes(subject+":"+lesson.topic)?"Mark incomplete":"Mark complete"}</Button><Button asChild size="sm"><Link to={"/question-bank/foundation?"+new URLSearchParams({subject,chapter:lesson.chapter,topic:lesson.topic}).toString()}>Practise this topic <ArrowRight className="ml-2" size={15}/></Link></Button></div></details>)}</section>
 </div></DashboardLayout>;
}
