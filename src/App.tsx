import { useEffect, useMemo, useState } from "react";
import {
  Activity, Apple, ArrowDownRight, ArrowUpRight, BarChart3, Bell, BookOpen,
  CalendarDays, Check, CheckCircle2, ChevronDown, Clock3, Code2, Dumbbell,
  GraduationCap, Home, ListChecks, Moon, Plus, Settings, Target, Trophy,
  X, Droplets, Smartphone, Music2, Heart, Flame, Sparkles, TrendingUp
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";

type Habit = {
  id: string; name: string; category: string; unit: string;
  target: number; value: number; done: boolean; icon: string;
};
type Entry = { id: string; habitId: string; label: string; amount: number; unit: string; note: string; date: string };
type Goal = { id: string; title: string; area: string; progress: number; due: string };
type Grade = { id:string; subject:string; value:number; max:number; date:string; type:string };
type SportSession = { id:string; date:string; kind:string; minutes:number };
type Tournament = { id:string; name:string; date:string; played:number; wins:number };
type SkillProject = { id:string; title:string; area:string; progress:number; kind:string };

const initialHabits: Habit[] = [
  { id:"sleep", name:"Sonno", category:"Benessere", unit:"ore", target:9, value:7.5, done:false, icon:"moon" },
  { id:"training", name:"Allenamento", category:"Sport", unit:"min", target:90, value:60, done:false, icon:"dumbbell" },
  { id:"school", name:"Studio scolastico", category:"Studio", unit:"min", target:120, value:90, done:false, icon:"school" },
  { id:"coding", name:"Programmazione", category:"Competenze", unit:"min", target:60, value:45, done:false, icon:"code" },
  { id:"ai", name:"Intelligenza artificiale", category:"Competenze", unit:"min", target:45, value:30, done:false, icon:"sparkles" },
  { id:"piano", name:"Pianoforte", category:"Cultura", unit:"min", target:30, value:20, done:false, icon:"music" },
  { id:"reading", name:"Lettura", category:"Cultura", unit:"min", target:30, value:15, done:false, icon:"book" },
  { id:"food", name:"Alimentazione", category:"Benessere", unit:"check", target:1, value:0, done:false, icon:"apple" },
  { id:"water", name:"Idratazione", category:"Benessere", unit:"ml", target:2000, value:1200, done:false, icon:"water" },
  { id:"phone", name:"Tempo sul telefono", category:"Benessere", unit:"min", target:120, value:75, done:false, icon:"phone" },
  { id:"care", name:"Cura personale", category:"Benessere", unit:"check", target:1, value:0, done:false, icon:"heart" },
  { id:"morning", name:"Morning routine", category:"Routine", unit:"check", target:1, value:1, done:true, icon:"sun" }
];

const initialGoals: Goal[] = [
  { id:"g1", title:"Portare la media scolastica a 9", area:"Scuola", progress:42, due:"Giugno 2027" },
  { id:"g2", title:"Completare il primo progetto software", area:"Programming", progress:35, due:"Marzo 2027" },
  { id:"g3", title:"Migliorare la costanza negli allenamenti", area:"Sport", progress:60, due:"Giugno 2027" }
];

const weekData = [
  { day:"Lun", routine:72, studio:65, sport:45 },
  { day:"Mar", routine:84, studio:78, sport:55 },
  { day:"Mer", routine:78, studio:70, sport:60 },
  { day:"Gio", routine:91, studio:88, sport:52 },
  { day:"Ven", routine:76, studio:62, sport:70 },
  { day:"Sab", routine:88, studio:74, sport:82 },
  { day:"Dom", routine:82, studio:80, sport:58 }
];

const navItems = [
  { id:"home", label:"Home", icon:Home },
  { id:"routine", label:"Routine", icon:CheckCircle2 },
  { id:"goals", label:"Goals", icon:Target },
  { id:"school", label:"School", icon:GraduationCap },
  { id:"sport", label:"Sport", icon:Trophy },
  { id:"skills", label:"Skills & Projects", icon:Code2 },
  { id:"analytics", label:"Analytics", icon:BarChart3 },
  { id:"settings", label:"Settings", icon:Settings }
];

const iconMap: Record<string, any> = {
  moon:Moon, dumbbell:Dumbbell, school:GraduationCap, code:Code2,
  sparkles:Sparkles, music:Music2, book:BookOpen, apple:Apple,
  water:Droplets, phone:Smartphone, heart:Heart, sun:Flame
};

const today = new Intl.DateTimeFormat("it-IT", { weekday:"long", day:"numeric", month:"long", year:"numeric" }).format(new Date());

function readStorage<T>(key:string, fallback:T):T {
  try { const raw=localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}

export default function App() {
  const [page,setPage] = useState("home");
  const [habits,setHabits] = useState<Habit[]>(()=>readStorage("pd-habits",initialHabits));
  const [entries,setEntries] = useState<Entry[]>(()=>readStorage("pd-entries",[]));
  const [goals,setGoals] = useState<Goal[]>(()=>readStorage("pd-goals",initialGoals));
  const [grades,setGrades] = useState<Grade[]>(()=>readStorage("pd-grades",[]));
  const [sessions,setSessions] = useState<SportSession[]>(()=>readStorage("pd-sessions",[]));
  const [tournaments,setTournaments] = useState<Tournament[]>(()=>readStorage("pd-tournaments",[]));
  const [skills,setSkills] = useState<SkillProject[]>(()=>readStorage("pd-skills",[]));
  const [showAdd,setShowAdd] = useState(false);
  const [selectedHabit,setSelectedHabit] = useState("school");
  const [amount,setAmount] = useState("30");
  const [note,setNote] = useState("");
  const [toast,setToast] = useState("");

  useEffect(()=>{ localStorage.setItem("pd-habits",JSON.stringify(habits)); },[habits]);
  useEffect(()=>{ localStorage.setItem("pd-entries",JSON.stringify(entries)); },[entries]);
  useEffect(()=>{ localStorage.setItem("pd-goals",JSON.stringify(goals)); },[goals]);
  useEffect(()=>{ localStorage.setItem("pd-grades",JSON.stringify(grades)); },[grades]);
  useEffect(()=>{ localStorage.setItem("pd-sessions",JSON.stringify(sessions)); },[sessions]);
  useEffect(()=>{ localStorage.setItem("pd-tournaments",JSON.stringify(tournaments)); },[tournaments]);
  useEffect(()=>{ localStorage.setItem("pd-skills",JSON.stringify(skills)); },[skills]);
  useEffect(()=>{
    const key=new Date().toLocaleDateString("en-CA");
    const previous=localStorage.getItem("pd-current-day");
    if(previous && previous!==key){
      setHabits(prev=>prev.map(h=>({...h,value:0,done:false})));
    }
    localStorage.setItem("pd-current-day",key);
  },[]);

  const completed = habits.filter(h=>h.done || (h.unit!=="check" && h.id!=="phone" && h.value>=h.target)).length;
  const routinePct = Math.round(completed/habits.length*100);
  const productive = habits.filter(h=>["school","coding","ai","piano","reading"].includes(h.id)).reduce((a,h)=>a+h.value,0);
  const totalTraining = habits.find(h=>h.id==="training")?.value ?? 0;

  function updateHabit(id:string, patch:Partial<Habit>) {
    setHabits(prev=>prev.map(h=>h.id===id?{...h,...patch}:h));
  }
  function toggleHabit(id:string) {
    const habit=habits.find(h=>h.id===id);
    if(habit) saveEntry(habit,habit.done?0:Math.max(habit.value,habit.target),"Completamento rapido");
    setHabits(prev=>prev.map(h=>h.id===id?{...h,done:!h.done,value:!h.done?Math.max(h.value,h.target):0}:h));
  }
  function saveEntry(habit:Habit,n:number,entryNote="") {
    setEntries(prev=>[{id:crypto.randomUUID(),habitId:habit.id,label:habit.name,amount:n,unit:habit.unit,note:entryNote,date:new Date().toISOString()},...prev]);
  }
  function addEntry() {
    const habit=habits.find(h=>h.id===selectedHabit);
    if(!habit) return;
    const n=Math.max(0,Number(amount)||0);
    saveEntry(habit,n,note);
    if(habit.unit==="check") updateHabit(habit.id,{done:n>0,value:n>0?1:0});
    else if(habit.id==="phone") updateHabit(habit.id,{value:n,done:n<=habit.target});
    else updateHabit(habit.id,{value:habit.value+n,done:habit.value+n>=habit.target});
    setShowAdd(false); setAmount("30"); setNote(""); setToast("Registrazione salvata");
    window.setTimeout(()=>setToast(""),2200);
  }
  function recordQuickChange(habit:Habit,value:number) {
    const next=Math.max(0,value);
    saveEntry(habit,next,"Aggiornamento rapido");
    updateHabit(habit.id,{value:next,done:habit.unit==="check"?next>0:next>=habit.target});
  }
  const currentPage = navItems.find(n=>n.id===page)?.label ?? "Home";

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">▲</div>
        <div className="brand-title">Personal<br/>Dashboard</div>
        <div className="brand-tag">Dream · Plan · Achieve</div>
      </div>
      <nav>{navItems.map(item=>{const Icon=item.icon;return <button key={item.id} className={`nav-item ${page===item.id?"active":""}`} onClick={()=>setPage(item.id)}><Icon size={19}/><span>{item.label}</span></button>;})}</nav>
      <div className="score-card">
        <div className="eyebrow">PERSONAL PERFORMANCE</div>
        <div className="score-ring"><strong>{routinePct}</strong><span>/100</span></div>
        <div className="score-caption"><TrendingUp size={15}/> Routine di oggi</div>
      </div>
      <div className="sidebar-foot">Versione 0.1 · Dati salvati su questo dispositivo</div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="date"><CalendarDays size={18}/><span>{today}</span></div>
        <div className="top-actions"><span className="demo-pill">DEMO / LOCALE</span><button className="icon-button" aria-label="Notifiche"><Bell size={19}/></button><div className="avatar">L</div></div>
      </header>

      {page==="home" && <HomePage completed={completed} routinePct={routinePct} productive={productive} totalTraining={totalTraining} habits={habits} goals={goals} setPage={setPage} toggleHabit={toggleHabit} openAdd={()=>setShowAdd(true)}/>}
      {page==="routine" && <RoutinePage habits={habits} entries={entries} toggleHabit={toggleHabit} updateHabit={updateHabit} recordQuickChange={recordQuickChange} openAdd={()=>setShowAdd(true)}/>}
      {page==="goals" && <GoalsPage goals={goals} setGoals={setGoals}/>}
      {page==="school" && <SchoolPage grades={grades} setGrades={setGrades}/>}
      {page==="sport" && <SportPage sessions={sessions} setSessions={setSessions} tournaments={tournaments} setTournaments={setTournaments}/>}
      {page==="skills" && <SkillsPage skills={skills} setSkills={setSkills}/>}
      {page==="analytics" && <AnalyticsPage habits={habits} entries={entries} goals={goals} sessions={sessions} grades={grades}/>}
      {page==="settings" && <SettingsPage onReset={()=>{localStorage.removeItem("pd-habits");localStorage.removeItem("pd-entries");localStorage.removeItem("pd-goals");setHabits(initialHabits);setEntries([]);setGoals(initialGoals);setGrades([]);setSessions([]);setTournaments([]);setSkills([]);["pd-current-day","pd-grades","pd-sessions","pd-tournaments","pd-skills"].forEach(k=>localStorage.removeItem(k));setToast("Dati demo ripristinati");window.setTimeout(()=>setToast(""),2200);}}/>}
    </main>

    {showAdd && <div className="modal-backdrop" onClick={()=>setShowAdd(false)}><div className="modal" onClick={e=>e.stopPropagation()}>
      <div className="modal-head"><div><div className="eyebrow">NUOVA REGISTRAZIONE</div><h2>Aggiungi attività</h2></div><button className="icon-button" onClick={()=>setShowAdd(false)}><X/></button></div>
      <label>Attività<select value={selectedHabit} onChange={e=>{setSelectedHabit(e.target.value);const h=habits.find(x=>x.id===e.target.value);setAmount(h?.unit==="check"?"1":h?.id==="water"?"250":h?.id==="sleep"?"1":"30");}}>{habits.map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</select></label>
      <label>Quantità ({habits.find(h=>h.id===selectedHabit)?.unit})<input type="number" min="0" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
      <label>Nota facoltativa<input value={note} onChange={e=>setNote(e.target.value)} placeholder="Es. ripasso algebra, capitolo 3..."/></label>
      <button className="primary full" onClick={addEntry}><Plus size={17}/> Salva registrazione</button>
    </div></div>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function PageHeading({title,subtitle,action}:{title:string;subtitle:string;action?:React.ReactNode}) {
  return <div className="page-heading"><div><div className="eyebrow">PERSONAL DASHBOARD / {title.toUpperCase()}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

function HomePage({completed,routinePct,productive,totalTraining,habits,goals,setPage,toggleHabit,openAdd}:{completed:number;routinePct:number;productive:number;totalTraining:number;habits:Habit[];goals:Goal[];setPage:(page:string)=>void;toggleHabit:(id:string)=>void;openAdd:()=>void}) {
  const daily=habits.slice(0,6);
  return <div className="content">
    <div className="welcome-row"><div><div className="eyebrow">LUNEDÌ · FOCUS SULLA COSTANZA</div><h1>Buona giornata, Leo <span className="gold">✦</span></h1><p>Un passo alla volta: i progressi nascono dalla continuità.</p></div><div className="quote">“La disciplina di oggi,<br/>la libertà di domani.”</div></div>
    <div className="kpi-grid">
      <Kpi icon={<CheckCircle2/>} label="Routine completata" value={`${completed} / ${habits.length}`} detail={`${routinePct}% del percorso`} color="green" progress={routinePct}/>
      <Kpi icon={<Target/>} label="Obiettivi attivi" value={String(goals.length)} detail="Traguardi in corso" color="gold"/>
      <Kpi icon={<Clock3/>} label="Tempo produttivo" value={`${Math.floor(productive/60)}h ${productive%60}m`} detail="Studio e competenze" color="blue"/>
      <Kpi icon={<Dumbbell/>} label="Allenamento" value={`${totalTraining} min`} detail="Tempo registrato oggi" color="purple"/>
    </div>
    <div className="dashboard-grid">
      <section className="panel weekly-panel"><PanelTitle icon={<BarChart3/>} title="Andamento settimanale" extra="ULTIMI 7 GIORNI"/><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={weekData}><CartesianGrid stroke="#252830" vertical={false}/><XAxis dataKey="day" stroke="#8e929e" tickLine={false} axisLine={false}/><YAxis domain={[0,100]} stroke="#8e929e" tickLine={false} axisLine={false}/><Tooltip contentStyle={{background:"#15171c",border:"1px solid #343741",borderRadius:10}}/><Line type="monotone" dataKey="routine" name="Routine" stroke="#e9b92f" strokeWidth={2.5} dot={{r:3}}/><Line type="monotone" dataKey="studio" name="Studio" stroke="#3998f5" strokeWidth={2.5} dot={{r:3}}/><Line type="monotone" dataKey="sport" name="Sport" stroke="#9a68e8" strokeWidth={2.5} dot={{r:3}}/></LineChart></ResponsiveContainer></div><div className="legend"><span><i className="dot gold-bg"/>Routine</span><span><i className="dot blue-bg"/>Studio</span><span><i className="dot purple-bg"/>Sport</span></div></section>
      <section className="panel habit-panel"><PanelTitle icon={<Flame/>} title="Habit tracker" extra="SETTIMANA"/><HabitHeatmap habits={habits.slice(0,9)}/></section>
      <section className="panel today-panel"><PanelTitle icon={<ListChecks/>} title="Le tue attività" extra="OGGI"/><div className="task-list">{daily.map(h=><button className="task-row" key={h.id} onClick={()=>toggleHabit(h.id)}><span className={`task-check ${h.done?"checked":""}`}>{h.done&&<Check size={13}/>}</span><span>{h.name}</span><small>{h.unit==="min"?`${h.value}/${h.target} min`:h.unit==="ore"?`${h.value}h`:h.unit==="ml"?`${h.value} ml`:h.done?"Completata":"Da fare"}</small></button>)}</div><div className="panel-bottom"><button className="text-button" onClick={()=>setPage("routine")}>Apri routine <ArrowUpRight size={14}/></button><button className="outline-button" onClick={openAdd}><Plus size={15}/> Aggiungi</button></div></section>
      <section className="panel goals-panel"><PanelTitle icon={<Trophy/>} title="I tuoi obiettivi" extra="IN CORSO"/>{goals.map((g:Goal)=><div className="goal-line" key={g.id}><div className="goal-meta"><span>{g.title}</span><b>{g.progress}%</b></div><div className="progress-track"><div style={{width:`${g.progress}%`}}/></div><small>{g.area} · {g.due}</small></div>)}<button className="text-button" onClick={()=>setPage("goals")}>Gestisci obiettivi <ArrowUpRight size={14}/></button></section>
      <section className="panel time-panel"><PanelTitle icon={<Clock3/>} title="Distribuzione del tempo" extra="OGGI"/><div className="time-bars">{[["Studio",38,"gold"],["Programmazione e AI",26,"blue"],["Sport",22,"purple"],["Altro",14,"muted"]].map(([n,v,c]:any)=><div className="time-bar" key={n}><div><span>{n}</span><b>{v}%</b></div><div className="progress-track"><div className={c} style={{width:`${v}%`}}/></div></div>)}</div></section>
      <section className="panel long-panel"><PanelTitle icon={<TrendingUp/>} title="Progressi nel tempo" extra="ESEMPIO DEMO"/><div className="chart-wrap short"><ResponsiveContainer width="100%" height="100%"><AreaChart data={weekData}><defs><linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#dcae32" stopOpacity={0.3}/><stop offset="100%" stopColor="#dcae32" stopOpacity={0}/></linearGradient></defs><XAxis dataKey="day" stroke="#8e929e" tickLine={false} axisLine={false}/><Tooltip contentStyle={{background:"#15171c",border:"1px solid #343741",borderRadius:10}}/><Area type="monotone" dataKey="routine" stroke="#e9b92f" fill="url(#goldFill)" strokeWidth={2.5}/></AreaChart></ResponsiveContainer></div></section>
      <section className="panel upcoming-panel"><PanelTitle icon={<CalendarDays/>} title="Prossimi impegni" extra="PROMEMORIA"/><div className="upcoming-item"><span className="upcoming-icon"><Trophy/></span><div><b>Inserisci il prossimo torneo</b><small>Sezione Sport</small></div></div><div className="upcoming-item"><span className="upcoming-icon blue"><BookOpen/></span><div><b>Aggiungi una verifica</b><small>Sezione School</small></div></div></section>
    </div>
    <div className="demo-note"><Sparkles size={14}/> I valori e i grafici contrassegnati come demo sono dati dimostrativi. Le tue registrazioni vengono salvate localmente su questo dispositivo.</div>
  </div>;
}

function Kpi({icon,label,value,detail,color,progress}:any) {
  return <div className={`kpi ${color}`}><div className="kpi-icon">{icon}</div><div className="kpi-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small>{progress!==undefined&&<div className="progress-track"><div style={{width:`${progress}%`}}/></div>}</div></div>;
}
function PanelTitle({icon,title,extra}:any) { return <div className="panel-title"><div>{icon}<h3>{title}</h3></div>{extra&&<span>{extra}</span>}</div>; }
function HabitHeatmap({habits}:any) {
  return <div className="heatmap"><div className="heat-head"><span></span>{["L","M","M","G","V","S","D"].map((d,i)=><small key={i}>{d}</small>)}</div>{habits.map((h:Habit,i:number)=><div className="heat-row" key={h.id}><span>{h.name}</span>{Array.from({length:7},(_,d)=><i key={d} className={(d+i)%3===0?"heat-high":(d+i)%3===1?"heat-mid":"heat-low"}/>)}</div>)}</div>;
}

function RoutinePage({habits,entries,toggleHabit,updateHabit,recordQuickChange,openAdd}:any) {
  const [filter,setFilter]=useState("Tutte");
  const filters=["Tutte","Benessere","Studio","Competenze","Sport","Cultura","Routine"];
  const visible=filter==="Tutte"?habits:habits.filter((h:Habit)=>h.category===filter);
  const done=habits.filter((h:Habit)=>h.done).length;
  return <div className="content"><PageHeading title="Routine" subtitle="Registra le attività quotidiane e costruisci continuità." action={<button className="primary" onClick={openAdd}><Plus size={17}/> Nuova registrazione</button>}/>
    <div className="routine-summary"><div><span className="eyebrow">COMPLETAMENTO DI OGGI</span><strong>{Math.round(done/habits.length*100)}%</strong><small>{done} abitudini completate su {habits.length}</small></div><div className="big-progress"><div style={{width:`${done/habits.length*100}%`}}/></div><div className="summary-stat"><b>{entries.length}</b><span>registrazioni salvate</span></div></div>
    <div className="filter-row">{filters.map(f=><button key={f} className={filter===f?"filter active-filter":"filter"} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <div className="routine-grid">{visible.map((h:Habit)=><HabitCard key={h.id} habit={h} toggle={()=>toggleHabit(h.id)} update={(v:number)=>recordQuickChange(h,v)}/>)}</div>
    <section className="panel history-panel"><PanelTitle icon={<Clock3/>} title="Ultime registrazioni" extra="SALVATE SU QUESTO DISPOSITIVO"/>{entries.length===0?<div className="empty-state">Non hai ancora registrazioni. Usa “Nuova registrazione” per iniziare.</div>:entries.slice(0,8).map((e:Entry)=><div className="entry-row" key={e.id}><div><b>{e.label}</b><small>{new Date(e.date).toLocaleString("it-IT")}{e.note?` · ${e.note}`:""}</small></div><strong>{e.amount} {e.unit}</strong></div>)}</section>
  </div>;
}
function HabitCard({habit,toggle,update}:any) {
  const Icon=iconMap[habit.icon]??Activity;
  const isCheck=habit.unit==="check";
  const pct=isCheck?(habit.done?100:0):Math.min(100,Math.round(habit.value/habit.target*100));
  return <div className="habit-card"><div className="habit-card-top"><div className="habit-icon"><Icon size={19}/></div><span className="habit-category">{habit.category}</span></div><h3>{habit.name}</h3><div className="habit-value">{isCheck?(habit.done?"Completata":"Da completare"):`${habit.value} / ${habit.target} ${habit.unit}`}</div><div className="progress-track"><div style={{width:`${pct}%`}}/></div><div className="habit-card-bottom"><small>{pct}% dell'obiettivo</small>{isCheck?<button className={`mini-check ${habit.done?"is-done":""}`} onClick={toggle}>{habit.done?<Check size={14}/>:<Plus size={14}/>}</button>:<div className="stepper"><button onClick={()=>update(Math.max(0,habit.value-15))} aria-label="Diminuisci di 15">−</button><button onClick={()=>update(habit.value+15)} aria-label="Aumenta di 15">+</button></div>}</div></div>;
}

function GoalsPage({goals,setGoals}:any) {
  const [title,setTitle]=useState(""); const [area,setArea]=useState("Personale");
  function add(){if(!title.trim())return;setGoals((p:Goal[])=>[...p,{id:crypto.randomUUID(),title,area,progress:0,due:"Da definire"}]);setTitle("");}
  return <div className="content"><PageHeading title="Goals" subtitle="Dai una direzione alle tue giornate e monitora i traguardi."/><div className="panel add-goal"><div><div className="eyebrow">NUOVO OBIETTIVO</div><h3>A cosa vuoi lavorare?</h3></div><div className="goal-form"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Es. completare il primo progetto Python"/><select value={area} onChange={e=>setArea(e.target.value)}><option>Personale</option><option>Scuola</option><option>Sport</option><option>Programming</option><option>AI</option></select><button className="primary" onClick={add}><Plus size={16}/> Crea</button></div></div><div className="goal-cards">{goals.map((g:Goal)=><div className="panel goal-card" key={g.id}><div className="goal-card-top"><span className="tag">{g.area}</span><button className="subtle-button" onClick={()=>setGoals((p:Goal[])=>p.filter(x=>x.id!==g.id))}><X size={15}/></button></div><h3>{g.title}</h3><div className="goal-meta"><span>Avanzamento</span><b>{g.progress}%</b></div><input className="range" type="range" min="0" max="100" value={g.progress} onChange={e=>setGoals((p:Goal[])=>p.map(x=>x.id===g.id?{...x,progress:Number(e.target.value)}:x))}/><small>Scadenza: {g.due}</small></div>)}</div></div>;
}
function GenericPage({title,subtitle,icon,items}:any) {
  return <div className="content"><PageHeading title={title} subtitle={subtitle}/><div className="panel coming-soon"><div className="coming-icon">{icon}</div><div><span className="eyebrow">MODULO PREDISPOSTO</span><h2>Questa sezione è in costruzione</h2><p>La struttura è stata definita. Nel prossimo ciclo di sviluppo aggiungeremo registrazioni, database e grafici specifici.</p></div></div><div className="feature-grid">{items.map((item:string,i:number)=><div className="panel feature-item" key={item}><span className="feature-number">0{i+1}</span><b>{item}</b><span className="status">Da implementare</span></div>)}</div></div>;
}
function AnalyticsPage({habits}:any) {
  return <div className="content"><PageHeading title="Analytics" subtitle="Una lettura chiara dei tuoi progressi, senza confondere stime e dati reali."/><div className="kpi-grid"><Kpi icon={<Activity/>} label="Abitudini monitorate" value={String(habits.length)} detail="Categorie attive" color="gold"/><Kpi icon={<CheckCircle2/>} label="Completamento" value={`${Math.round(habits.filter((h:Habit)=>h.done).length/habits.length*100)}%`} detail="Oggi" color="green"/><Kpi icon={<Clock3/>} label="Dati registrati" value="Locale" detail="Su questo dispositivo" color="blue"/><Kpi icon={<TrendingUp/>} label="Storico" value="In avvio" detail="Servono più registrazioni" color="purple"/></div><div className="panel weekly-panel analytics-chart"><PanelTitle icon={<BarChart3/>} title="Andamento settimanale" extra="DATI ILLUSTRATIVI"/><div className="chart-wrap tall"><ResponsiveContainer width="100%" height="100%"><LineChart data={weekData}><CartesianGrid stroke="#252830" vertical={false}/><XAxis dataKey="day" stroke="#8e929e"/><YAxis domain={[0,100]} stroke="#8e929e"/><Tooltip contentStyle={{background:"#15171c",border:"1px solid #343741"}}/><Line dataKey="routine" name="Routine" stroke="#e9b92f" strokeWidth={3}/><Line dataKey="studio" name="Studio" stroke="#3998f5" strokeWidth={3}/></LineChart></ResponsiveContainer></div></div><div className="demo-note">I grafici di esempio non rappresentano ancora uno storico personale. Verranno alimentati dai dati raccolti nelle prossime versioni.</div></div>;
}
function SettingsPage({onReset}:any) {
  return <div className="content"><PageHeading title="Settings" subtitle="Preferenze e gestione dei dati della Dashboard."/><div className="panel settings-panel"><h3>Archiviazione</h3><p>I dati di questa prima versione vengono conservati nel browser del dispositivo corrente tramite memoria locale. Non sono ancora sincronizzati tra Mac e iPad.</p><div className="setting-row"><div><b>Ripristina dati dimostrativi</b><small>Rimuove le registrazioni locali e ripristina i valori iniziali.</small></div><button className="outline-button danger" onClick={onReset}>Ripristina</button></div></div></div>;
}
