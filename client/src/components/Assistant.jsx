import { Sparkles, Timer } from 'lucide-react'
import { useEffect,useState } from 'react'
export default function Assistant({tasks}) {
 const [running,setRunning]=useState(false),[seconds,setSeconds]=useState(1500),[plan,setPlan]=useState(false)
 useEffect(()=>{if(!running||seconds===0)return;const id=setTimeout(()=>setSeconds(s=>s-1),1000);return()=>clearTimeout(id)},[running,seconds])
 const next=tasks.filter(t=>t.status!=='Completed').sort((a,b)=>['High','Medium','Low'].indexOf(a.priority)-['High','Medium','Low'].indexOf(b.priority))[0]
 return <aside className="right"><section className="panel assistant"><h3><Sparkles size={18}/> Sync Assistant</h3><div className="orb"/><h2>Find your focus.</h2><p>Choose your next best action.</p><button className="primary" onClick={()=>setPlan(true)}>Recommend a task</button>{plan&&<p>{next?`${next.title} · ${next.minutes} min`:'All tasks complete!'}</p>}<small>Local rule-based preview · AI integration pending</small></section><section className="panel"><h3><Timer size={18}/> Sync Focus</h3><div className="timer">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</div><button className="primary" onClick={()=>{if(seconds===0)setSeconds(1500);setRunning(r=>!r)}}>{running&&seconds>0?'Pause':'Start focus'}</button> <button onClick={()=>{setRunning(false);setSeconds(1500)}}>Reset</button></section></aside>
}
