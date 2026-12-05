import { useEffect, useRef, useState } from 'react';
import { mountCard, type Presentation } from '../runtime/card.js';
import '../runtime/card.css';

/** Optional React adapter; keep the adjacent runtime directory when copying. */
export function HolographicCard({ presentation, baseURL }: {presentation:Presentation;baseURL:string}) {
  const host=useRef<HTMLDivElement>(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    // Each effect owns its child, so a late async mount cannot clear a newer card.
    const child=document.createElement('div');host.current!.append(child);
    let cancelled=false;
    let dispose:(()=>void)|undefined;
    setError('');
    mountCard(child,presentation,{baseURL,onError:e=>{if(!cancelled)setError(e.message);}})
      .then(card=>{if(cancelled)card.dispose();else dispose=()=>card.dispose();})
      .catch(e=>{if(!cancelled)setError(String(e.message??e));});
    return ()=>{cancelled=true;dispose?.();child.remove();};
  },[presentation,baseURL]);
  return <div><div ref={host}/>{error&&<p role="alert">{error}</p>}</div>;
}
