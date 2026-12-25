import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { Expression } from '@/lib/desmos-presets';
type Calculator = { setExpressions: (expressions: Expression[]) => void; setBlank: () => void; setMathBounds: (b:{left:number;right:number;bottom:number;top:number}) => void; resize:()=>void; destroy:()=>void };
declare global { interface Window { Desmos?: { GraphingCalculator: (element:HTMLElement, options: Record<string, unknown>) => Calculator }; } }
let scriptPromise: Promise<void> | undefined;
function loadScript() {
  if (window.Desmos) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve,reject) => {
    const script=document.createElement('script');
    // Public example key from Desmos's official v1.11 parabola example. Replace via project config with your own key for production.
    const key=import.meta.env['VITE_DESMOS_API_KEY'] || 'dcb31709b452b1cf9dc26972add0fda6';
    script.src=`https://www.desmos.com/api/v1.11/calculator.js?apiKey=${encodeURIComponent(key)}`;
    script.async=true; script.onload=()=>resolve(); script.onerror=()=>{scriptPromise=undefined;script.remove();reject(new Error('Desmos is unavailable'));}; document.head.appendChild(script);
  });
  return scriptPromise;
}
export type CalculatorHandle = { load:(expressions:Expression[])=>void };
export const DesmosCalculator = forwardRef<CalculatorHandle,{ expressions: Expression[] }>(({expressions},ref)=>{
  const container=useRef<HTMLDivElement>(null);const calculator=useRef<Calculator|null>(null);const pending=useRef(expressions);
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');const [retry,setRetry]=useState(0);
  const load=(ex:Expression[])=>{pending.current=ex;calculator.current?.setBlank();calculator.current?.setExpressions(ex);calculator.current?.setMathBounds({left:-10,right:10,bottom:-10,top:12});};
  useImperativeHandle(ref,()=>({load}));
  useEffect(()=>{
    let cancelled=false;let observer:ResizeObserver|undefined;
    setStatus('loading');
    loadScript().then(()=>{
      if(cancelled||!container.current||!window.Desmos)return;
      calculator.current=window.Desmos.GraphingCalculator(container.current,{expressions:true,settingsMenu:true,zoomButtons:true,showResetButtonOnGraphpaper:true,expressionsTopbar:true,autosize:true});
      load(pending.current);setStatus('ready');
      observer=new ResizeObserver(()=>calculator.current?.resize());observer.observe(container.current);
    }).catch(()=>{if(!cancelled)setStatus('error');});
    return()=>{cancelled=true;observer?.disconnect();calculator.current?.destroy();calculator.current=null;};
  },[retry]);
  return <div className="calculator-wrap"><div ref={container} className="calculator-panel" aria-label="Interactive Desmos graphing calculator" data-testid="desmos-calculator" />{status!=='ready'&&<div className="calculator-state" role="status">{status==='loading'?<><div className="loading-orbit"/><strong>Opening your graphing sandbox…</strong></>:<><strong>Desmos couldn’t connect</strong><p>You can still try these expressions on desmos.com.</p><button className="btn-ghost" onClick={()=>setRetry(n=>n+1)}><RefreshCw size={15}/>Try again</button><a className="text-link" href="https://www.desmos.com/calculator" target="_blank" rel="noreferrer">Open in desmos.com <ExternalLink size={14}/></a></>}</div>}</div>;
});
DesmosCalculator.displayName='DesmosCalculator';
