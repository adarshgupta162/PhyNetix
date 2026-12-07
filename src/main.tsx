import { createRoot } from "react-dom/client";
import React, { lazy, Suspense, Component, type ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LandingPage from "./pages/LandingPage";
import "./index.css";
import { maybeRedirectToCanonical } from "@/lib/canonical";
maybeRedirectToCanonical();
const App = lazy(() => import("./App"));
const queryClient = new QueryClient();
function AppLoading() {
  return <div className="min-h-screen grid place-items-center bg-background px-6" role="status"><div className="text-center"><div className="mx-auto h-8 w-8 rounded-full border-2 border-muted border-t-primary animate-spin"/><p className="mt-4 text-sm text-muted-foreground">Opening your workspace…</p></div></div>;
}
class AppErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<main className="min-h-screen grid place-items-center bg-background p-6"><div className="text-center"><h1 className="text-xl font-semibold">Unable to open this page</h1><p className="mt-2 text-sm text-muted-foreground">Check your connection and reload.</p><button className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground" onClick={()=>window.location.reload()}>Reload page</button><a className="ml-4 text-sm underline" href="/">Home</a></div></main>:this.props.children;}
}
function RootRoutes(){
  const location=useLocation();
  React.useEffect(()=>{const publicRoute=["/","/about","/contact","/faq","/privacy","/terms","/refund","/register-institute"].includes(location.pathname);let tag=document.querySelector<HTMLMetaElement>('meta[name="robots"]');if(!tag){tag=document.createElement("meta");tag.name="robots";document.head.appendChild(tag);}tag.content=publicRoute?"index,follow":"noindex,follow";const canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');if(canonical)canonical.href="https://www.phynetix.me"+location.pathname;},[location.pathname]);
  const params=new URLSearchParams(location.search);
  const hash=new URLSearchParams(location.hash.slice(1));
  const callback=["code","error","error_description","token_hash","type","access_token"].some(key=>params.has(key)||hash.has(key));
  return location.pathname==="/"&&!callback?<LandingPage/>:<Suspense fallback={<AppLoading/>}><App/></Suspense>;
}
createRoot(document.getElementById("root")!).render(
  <AppErrorBoundary><ThemeProvider attribute="class" defaultTheme="light" enableSystem>
    <QueryClientProvider client={queryClient}><BrowserRouter><RootRoutes/></BrowserRouter></QueryClientProvider>
  </ThemeProvider></AppErrorBoundary>
);
