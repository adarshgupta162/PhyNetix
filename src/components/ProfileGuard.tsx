import { lazy, Suspense, useState, useEffect, type ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
const CompleteProfileDialog=lazy(()=>import("@/components/admin/CompleteProfileDialog"));
export default function ProfileGuard({children}:{children:ReactNode}){
  const {user}=useAuth();
  const userId=user?.id;
  const [pending,setPending]=useState<{id:string;name?:string}|null>(null);
  useEffect(()=>{
    setPending(null);
    if(!userId)return;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),10000);
    let active=true;
    void (async()=>{
      try{
        const {data,error}=await supabase.from("profiles").select("profile_completed, full_name").eq("id",userId).abortSignal(controller.signal).maybeSingle();
        if(active&&!error&&!data?.profile_completed)setPending({id:userId,name:data?.full_name||user?.user_metadata?.full_name});
        if(error&&!controller.signal.aborted)console.error("Profile check failed",error.message);
      }catch(error){if(!controller.signal.aborted)console.error("Profile check failed",error);}
      finally{clearTimeout(timer);}
    })();
    return ()=>{active=false;clearTimeout(timer);controller.abort();};
  },[userId]);
  return <>{children}{user&&pending?.id===user.id&&<Suspense fallback={null}><CompleteProfileDialog open onComplete={()=>setPending(null)} userId={user.id} existingName={pending.name} isGoogleUser={user.app_metadata?.provider==="google"}/></Suspense>}</>;
}
