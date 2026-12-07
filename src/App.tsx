import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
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
type DashboardSnapshot = {
  habits: Habit[]; entries: Entry[]; goals: Goal[]; grades: Grade[];
  sessions: SportSession[]; tournaments: Tournament[]; skills: SkillProject[]; lastActiveDate?: string;
};

const initialHabits: Habit[] = [
  { id:"sleep", name:"Sonno", category:"Benessere", unit:"ore", target:9, value:0, done:false, icon:"moon" },
  { id:"training", name:"Allenamento", category:"Sport", unit:"min", target:90, value:0, done:false, icon:"dumbbell" },
  { id:"school", name:"Studio scolastico", category:"Studio", unit:"min", target:120, value:0, done:false, icon:"school" },
  { id:"coding", name:"Programmazione", category:"Competenze", unit:"min", target:60, value:0, done:false, icon:"code" },
  { id:"ai", name:"Intelligenza artificiale", category:"Competenze", unit:"min", target:45, value:0, done:false, icon:"sparkles" },
  { id:"piano", name:"Pianoforte", category:"Cultura", unit:"min", target:30, value:0, done:false, icon:"music" },
  { id:"reading", name:"Lettura", category:"Cultura", unit:"min", target:30, value:0, done:false, icon:"book" },
  { id:"food", name:"Alimentazione", category:"Benessere", unit:"check", target:1, value:0, done:false, icon:"apple" },
  { id:"water", name:"Idratazione", category:"Benessere", unit:"ml", target:2000, value:0, done:false, icon:"water" },
  { id:"phone", name:"Tempo sul telefono", category:"Benessere", unit:"min", target:120, value:0, done:false, icon:"phone" },
  { id:"care", name:"Cura personale", category:"Benessere", unit:"check", target:1, value:0, done:false, icon:"heart" },
  { id:"morning", name:"Morning routine", category:"Routine", unit:"check", target:1, value:0, done:false, icon:"sun" }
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
  const [authUser,setAuthUser] = useState<{id:string;email?:string} | null>(null);
  const [authReady,setAuthReady] = useState(false);
  const [cloudReady,setCloudReady] = useState(false);
  const [cloudSaving,setCloudSaving] = useState(false);
  const [cloudError,setCloudError] = useState("");

  useEffect(()=>{ localStorage.setItem("pd-habits",JSON.stringify(habits)); },[habits]);
  useEffect(()=>{ localStorage.setItem("pd-entries",JSON.stringify(entries)); },[entries]);
  useEffect(()=>{ localStorage.setItem("pd-goals",JSON.stringify(goals)); },[goals]);
  useEffect(()=>{ localStorage.setItem("pd-grades",JSON.stringify(grades)); },[grades]);
  useEffect(()=>{ localStorage.setItem("pd-sessions",JSON.stringify(sessions)); },[sessions]);
  useEffect(()=>{ localStorage.setItem("pd-tournaments",JSON.stringify(tournaments)); },[tournaments]);
  useEffect(()=>{ localStorage.setItem("pd-skills",JSON.stringify(skills)); },[skills]);

  useEffect(()=>{
    let active=true;
    supabase.auth.getSession().then(({data})=>{
      if(active){setAuthUser(data.session?.user ? {id:data.session.user.id,email:data.session.user.email} : null);setAuthReady(true);}
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
      if(active)setAuthUser(session?.user ? {id:session.user.id,email:session.user.email} : null);
    });
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);

  useEffect(()=>{
    if(!authUser){setCloudReady(false);return;}
    let cancelled=false;
    setCloudReady(false);setCloudError("");
    (async()=>{
      const {data,error}=await supabase.from("dashboard_user_state").select("payload").eq("user_id",authUser.id).maybeSingle();
      if(cancelled)return;
      if(error){setCloudError("Impossibile leggere i dati cloud: "+error.message);return;}
      const todayKey=new Date().toLocaleDateString("en-CA");
      if(data?.payload){
        const saved=data.payload as Partial<DashboardSnapshot>;
        const savedHabits=Array.isArray(saved.habits)?saved.habits:habits;
        const savedDay=saved.lastActiveDate || localStorage.getItem("pd-current-day");
        setHabits(savedDay && savedDay!==todayKey ? savedHabits.map(h=>({...h,value:0,done:false})) : savedHabits);
        if(Array.isArray(saved.entries))setEntries(saved.entries);
        if(Array.isArray(saved.goals))setGoals(saved.goals);
        if(Array.isArray(saved.grades))setGrades(saved.grades);
        if(Array.isArray(saved.sessions))setSessions(saved.sessions);
        if(Array.isArray(saved.tournaments))setTournaments(saved.tournaments);
        if(Array.isArray(saved.skills))setSkills(saved.skills);
      } else {
        const previousDay=localStorage.getItem("pd-current-day");
        const localHabits=previousDay && previousDay!==todayKey ? habits.map(h=>({...h,value:0,done:false})) : habits;
        setHabits(localHabits);
        const firstSnapshot:DashboardSnapshot={habits:localHabits,entries,goals,grades,sessions,tournaments,skills,lastActiveDate:todayKey};
        const {error:saveError}=await supabase.from("dashboard_user_state").upsert({user_id:authUser.id,payload:firstSnapshot,updated_at:new Date().toISOString()});
        if(cancelled)return;
        if(saveError){setCloudError("Impossibile inizializzare il cloud: "+saveError.message);return;}
      }
      localStorage.setItem("pd-current-day",todayKey);
      if(!cancelled)setCloudReady(true);
    })();
    return ()=>{cancelled=true;};
  },[authUser?.id]);

  useEffect(()=>{
    if(!authUser || !cloudReady)return;
    const snapshot:DashboardSnapshot={habits,entries,goals,grades,sessions,tournaments,skills,lastActiveDate:new Date().toLocaleDateString("en-CA")};
    const timer=window.setTimeout(async()=>{
      setCloudSaving(true);
      const {error}=await supabase.from("dashboard_user_state").upsert({user_id:authUser.id,payload:snapshot,updated_at:new Date().toISOString()});
      setCloudSaving(false);
      if(error)setCloudError("Errore di sincronizzazione: "+error.message);
      else setCloudError("");
    },800);
    return ()=>window.clearTimeout(timer);
  },[authUser?.id,cloudReady,habits,entries,goals,grades,sessions,tournaments,skills]);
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
    saveEntry(habit,next-habit.value,"Aggiornamento rapido");
    updateHabit(habit.id,{value:next,done:habit.unit==="check"?next>0:next>=habit.target});
  }
  const currentPage = navItems.find(n=>n.id===page)?.label ?? "Home";

  if(!authReady)return <div className="auth-loading"><div className="auth-spinner"/><span>Preparazione della dashboard…</span></div>;
  if(!authUser)return <AuthScreen/>;
  if(!cloudReady && !cloudError)return <div className="auth-loading"><div className="auth-spinner"/><span>Caricamento dei tuoi dati cloud…</span></div>;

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
      <div className="sidebar-foot">Versione 0.2 · Account personale e sincronizzazione cloud</div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="date"><CalendarDays size={18}/><span>{today}</span></div>
        <div className="top-actions"><span className={`sync-pill ${cloudError?"sync-error":cloudSaving?"sync-saving":"sync-ok"}`}>{cloudError?"Sync da verificare":cloudSaving?"Salvataggio…":"Cloud sincronizzato"}</span><button className="icon-button" aria-label="Notifiche"><Bell size={19}/></button><div className="avatar">{(authUser.email?.[0]||"L").toUpperCase()}</div></div>
      </header>

      {page==="home" && <HomePage completed={completed} routinePct={routinePct} productive={productive} totalTraining={totalTraining} habits={habits} entries={entries} goals={goals} setPage={setPage} toggleHabit={toggleHabit} openAdd={()=>setShowAdd(true)}/>}
      {page==="routine" && <RoutinePage habits={habits} entries={entries} toggleHabit={toggleHabit} updateHabit={updateHabit} recordQuickChange={recordQuickChange} openAdd={()=>setShowAdd(true)}/>}
      {page==="goals" && <GoalsPage goals={goals} setGoals={setGoals}/>}
      {page==="school" && <SchoolPage grades={grades} setGrades={setGrades}/>}
      {page==="sport" && <SportPage sessions={sessions} setSessions={setSessions} tournaments={tournaments} setTournaments={setTournaments} onSessionAdded={(minutes:number,kind:string)=>{const h=habits.find(x=>x.id==="training");if(h){saveEntry(h,minutes,kind);updateHabit("training",{value:h.value+minutes,done:h.value+minutes>=h.target});}}}/>}
      {page==="skills" && <SkillsPage skills={skills} setSkills={setSkills}/>}
      {page==="analytics" && <AnalyticsPage habits={habits} entries={entries} goals={goals} sessions={sessions} grades={grades}/>}
      {page==="settings" && <SettingsPage email={authUser.email||""} onSignOut={()=>supabase.auth.signOut()} onReset={()=>{localStorage.removeItem("pd-habits");localStorage.removeItem("pd-entries");localStorage.removeItem("pd-goals");setHabits(initialHabits);setEntries([]);setGoals(initialGoals);setGrades([]);setSessions([]);setTournaments([]);setSkills([]);["pd-current-day","pd-grades","pd-sessions","pd-tournaments","pd-skills"].forEach(k=>localStorage.removeItem(k));setToast("Dati demo ripristinati");window.setTimeout(()=>setToast(""),2200);}}/>}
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

function getWeekStats(entries:Entry[],habits:Habit[]) { return Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const key=d.toLocaleDateString("en-CA");const dayEntries=entries.filter(e=>new Date(e.date).toLocaleDateString("en-CA")===key);const productive=dayEntries.filter(e=>["school","coding","ai","piano","reading"].includes(e.habitId)).reduce((a,e)=>a+e.amount,0);const sport=dayEntries.filter(e=>e.habitId==="training").reduce((a,e)=>a+e.amount,0);return {day:d.toLocaleDateString("it-IT",{weekday:"short"}),routine:Math.round(new Set(dayEntries.map(e=>e.habitId)).size/Math.max(1,habits.length)*100),studio:Math.min(100,Math.max(0,Math.round(productive/180*100))),sport:Math.min(100,Math.max(0,Math.round(sport/90*100)))};}); }

function getTimeGroups(entries:Entry[]) { const key=new Date().toLocaleDateString("en-CA"); const today=entries.filter(e=>new Date(e.date).toLocaleDateString("en-CA")===key); return [{name:"Studio",value:today.filter(e=>e.habitId==="school").reduce((a,e)=>a+e.amount,0),color:"gold"},{name:"Programmazione e AI",value:today.filter(e=>["coding","ai"].includes(e.habitId)).reduce((a,e)=>a+e.amount,0),color:"blue"},{name:"Sport",value:today.filter(e=>e.habitId==="training").reduce((a,e)=>a+e.amount,0),color:"purple"},{name:"Altro",value:today.filter(e=>!["school","coding","ai","training"].includes(e.habitId)).reduce((a,e)=>a+e.amount,0),color:"muted"}]; }
function HomePage({completed,routinePct,productive,totalTraining,habits,entries,goals,setPage,toggleHabit,openAdd}:{completed:number;routinePct:number;productive:number;totalTraining:number;habits:Habit[];entries:Entry[];goals:Goal[];setPage:(page:string)=>void;toggleHabit:(id:string)=>void;openAdd:()=>void}) {
  const daily=habits.slice(0,6);
  const chartData=getWeekStats(entries,habits);
  const timeGroups=getTimeGroups(entries);
  const timeTotal=timeGroups.reduce((a,x)=>a+x.value,0);
  return <div className="content">
    <div className="welcome-row"><div><div className="eyebrow">LUNEDÌ · FOCUS SULLA COSTANZA</div><h1>Buona giornata, Leo <span className="gold">✦</span></h1><p>Un passo alla volta: i progressi nascono dalla continuità.</p></div><div className="quote">“La disciplina di oggi,<br/>la libertà di domani.”</div></div>
    <div className="kpi-grid">
      <Kpi icon={<CheckCircle2/>} label="Routine completata" value={`${completed} / ${habits.length}`} detail={`${routinePct}% del percorso`} color="green" progress={routinePct}/>
      <Kpi icon={<Target/>} label="Obiettivi attivi" value={String(goals.length)} detail="Traguardi in corso" color="gold"/>
      <Kpi icon={<Clock3/>} label="Tempo produttivo" value={`${Math.floor(productive/60)}h ${productive%60}m`} detail="Studio e competenze" color="blue"/>
      <Kpi icon={<Dumbbell/>} label="Allenamento" value={`${totalTraining} min`} detail="Tempo registrato oggi" color="purple"/>
    </div>
    <div className="dashboard-grid">
      <section className="panel weekly-panel"><PanelTitle icon={<BarChart3/>} title="Andamento settimanale" extra="ULTIMI 7 GIORNI"/><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData}><CartesianGrid stroke="#252830" vertical={false}/><XAxis dataKey="day" stroke="#8e929e" tickLine={false} axisLine={false}/><YAxis domain={[0,100]} stroke="#8e929e" tickLine={false} axisLine={false}/><Tooltip contentStyle={{background:"#15171c",border:"1px solid #343741",borderRadius:10}}/><Line type="monotone" dataKey="routine" name="Routine" stroke="#e9b92f" strokeWidth={2.5} dot={{r:3}}/><Line type="monotone" dataKey="studio" name="Studio" stroke="#3998f5" strokeWidth={2.5} dot={{r:3}}/><Line type="monotone" dataKey="sport" name="Sport" stroke="#9a68e8" strokeWidth={2.5} dot={{r:3}}/></LineChart></ResponsiveContainer></div><div className="legend"><span><i className="dot gold-bg"/>Routine</span><span><i className="dot blue-bg"/>Studio</span><span><i className="dot purple-bg"/>Sport</span></div></section>
      <section className="panel habit-panel"><PanelTitle icon={<Flame/>} title="Habit tracker" extra="SETTIMANA"/><HabitHeatmap habits={habits.slice(0,9)} entries={entries}/></section>
      <section className="panel today-panel"><PanelTitle icon={<ListChecks/>} title="Le tue attività" extra="OGGI"/><div className="task-list">{daily.map(h=><button className="task-row" key={h.id} onClick={()=>toggleHabit(h.id)}><span className={`task-check ${h.done?"checked":""}`}>{h.done&&<Check size={13}/>}</span><span>{h.name}</span><small>{h.unit==="min"?`${h.value}/${h.target} min`:h.unit==="ore"?`${h.value}h`:h.unit==="ml"?`${h.value} ml`:h.done?"Completata":"Da fare"}</small></button>)}</div><div className="panel-bottom"><button className="text-button" onClick={()=>setPage("routine")}>Apri routine <ArrowUpRight size={14}/></button><button className="outline-button" onClick={openAdd}><Plus size={15}/> Aggiungi</button></div></section>
      <section className="panel goals-panel"><PanelTitle icon={<Trophy/>} title="I tuoi obiettivi" extra="IN CORSO"/>{goals.map((g:Goal)=><div className="goal-line" key={g.id}><div className="goal-meta"><span>{g.title}</span><b>{g.progress}%</b></div><div className="progress-track"><div style={{width:`${g.progress}%`}}/></div><small>{g.area} · {g.due}</small></div>)}<button className="text-button" onClick={()=>setPage("goals")}>Gestisci obiettivi <ArrowUpRight size={14}/></button></section>
      <section className="panel time-panel"><PanelTitle icon={<Clock3/>} title="Distribuzione del tempo" extra="OGGI"/>{timeTotal===0?<div className="empty-state">Le attività registrate oggi compariranno qui.</div>:<div className="time-bars">{timeGroups.map(x=><div className="time-bar" key={x.name}><div><span>{x.name}</span><b>{Math.round(x.value/timeTotal*100)}%</b></div><div className="progress-track"><div className={x.color} style={{width:(x.value/timeTotal*100)+"%"}}/></div></div>)}</div>}</section>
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
function HabitHeatmap({habits,entries}:any) {
  const dates=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return d;});
  return <div className="heatmap"><div className="heat-head"><span></span>{dates.map((d,i)=><small key={i}>{d.toLocaleDateString("it-IT",{weekday:"narrow"})}</small>)}</div>{habits.map((h:Habit)=><div className="heat-row" key={h.id}><span>{h.name}</span>{dates.map((d,i)=>{const key=d.toLocaleDateString("en-CA");const done=entries.some((e:Entry)=>e.habitId===h.id&&new Date(e.date).toLocaleDateString("en-CA")===key);return <i key={i} className={done?"heat-high":""} title={done?"Attività registrata":"Nessuna registrazione"}/>})}</div>)}</div>;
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

function SchoolPage({grades,setGrades}:any) {
  const [subject,setSubject]=useState("Matematica");const [value,setValue]=useState("8");const [max,setMax]=useState("10");const [kind,setKind]=useState("Scritto");
  const subjects=["Italiano","Latino","Greco","Matematica","Inglese","Storia","Geografia","Scienze","Educazione fisica","Educazione civica","Religione"];
  const avg=grades.length?grades.reduce((a:number,g:Grade)=>a+g.value/g.max*10,0)/grades.length:0;
  const bySubject=subjects.map(name=>({name,items:grades.filter((g:Grade)=>g.subject===name)})).filter(x=>x.items.length);
  function add(){const v=Number(value),m=Number(max);if(!Number.isFinite(v)||!Number.isFinite(m)||m<=0||v<0||v>m)return;setGrades((p:Grade[])=>[{id:crypto.randomUUID(),subject,value:v,max:m,date:new Date().toISOString(),type:kind},...p]);}
  return <div className="content"><PageHeading title="School" subtitle="Registro voti e andamento scolastico."/><div className="kpi-grid"><Kpi icon={<GraduationCap/>} label="Media complessiva" value={grades.length?avg.toFixed(2):"—"} detail="In decimi, media semplice" color="gold"/><Kpi icon={<BookOpen/>} label="Voti registrati" value={String(grades.length)} detail="Nel registro personale" color="blue"/><Kpi icon={<Activity/>} label="Materie monitorate" value={String(bySubject.length)} detail="Con almeno un voto" color="green"/></div><div className="panel add-goal"><div><div className="eyebrow">NUOVO VOTO</div><h3>Registra una valutazione</h3></div><div className="goal-form"><select value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(x=><option key={x}>{x}</option>)}</select><input type="number" min="0" max={max} step="0.25" value={value} onChange={e=>setValue(e.target.value)} aria-label="Voto"/><select value={max} onChange={e=>setMax(e.target.value)}><option value="10">Su 10</option><option value="30">Su 30</option><option value="100">Su 100</option></select><select value={kind} onChange={e=>setKind(e.target.value)}><option>Scritto</option><option>Orale</option><option>Pratico</option></select><button className="primary" onClick={add}><Plus size={16}/> Aggiungi</button></div></div><div className="goal-cards">{bySubject.map(x=>{const m=x.items.reduce((a:number,g:Grade)=>a+g.value/g.max*10,0)/x.items.length;return <div className="panel goal-card" key={x.name}><span className="tag">{x.items.length} voti</span><h3>{x.name}</h3><strong className="gold">{m.toFixed(2)} / 10</strong><small>Media semplice normalizzata in decimi</small></div>;})}</div><div className="panel history-panel"><PanelTitle icon={<BookOpen/>} title="Registro valutazioni"/>{grades.length?grades.map((g:Grade)=><div className="entry-row" key={g.id}><div><b>{g.subject} · {g.type}</b><small>{new Date(g.date).toLocaleDateString("it-IT")}</small></div><strong>{g.value}/{g.max} <button className="subtle-button" onClick={()=>setGrades((p:Grade[])=>p.filter(x=>x.id!==g.id))}><X size={14}/></button></strong></div>):<div className="empty-state">Inserisci il primo voto per iniziare.</div>}</div></div>;
}
function SportPage({sessions,setSessions,tournaments,setTournaments,onSessionAdded}:any) {
  const [kind,setKind]=useState("Tennis");const [minutes,setMinutes]=useState("90");const [name,setName]=useState("");const [played,setPlayed]=useState("4");const [wins,setWins]=useState("2");
  const total=sessions.reduce((a:number,x:SportSession)=>a+x.minutes,0);const matches=tournaments.reduce((a:number,x:Tournament)=>a+x.played,0);const won=tournaments.reduce((a:number,x:Tournament)=>a+x.wins,0);
  function addSession(){const n=Number(minutes);if(n<=0||!Number.isFinite(n))return;setSessions((p:SportSession[])=>[{id:crypto.randomUUID(),date:new Date().toISOString(),kind,minutes:n},...p]);onSessionAdded(n,kind);}
  function addTournament(){const p=Number(played),w=Number(wins);if(!name.trim()||p<0||w<0||w>p)return;setTournaments((prev:Tournament[])=>[{id:crypto.randomUUID(),name:name.trim(),date:new Date().toISOString(),played:p,wins:w},...prev]);setName("");}
  return <div className="content"><PageHeading title="Sport" subtitle="Monitora volume di allenamento, tornei e risultati."/><div className="kpi-grid"><Kpi icon={<Dumbbell/>} label="Allenamenti" value={String(sessions.length)} detail="Sessioni registrate" color="gold"/><Kpi icon={<Clock3/>} label="Ore di allenamento" value={(total/60).toFixed(1)} detail="Totale registrato" color="blue"/><Kpi icon={<Trophy/>} label="Tornei" value={String(tournaments.length)} detail="Inseriti nel registro" color="purple"/><Kpi icon={<TrendingUp/>} label="Percentuale vittorie" value={matches?Math.round(won/matches*100)+"%":"—"} detail={matches?won+" vittorie su "+matches+" partite":"Aggiungi i risultati"} color="green"/></div><div className="panel add-goal"><div><div className="eyebrow">NUOVO ALLENAMENTO</div><h3>Registra una sessione</h3></div><div className="goal-form"><select value={kind} onChange={e=>setKind(e.target.value)}><option>Tennis</option><option>Preparazione atletica</option><option>Altro</option></select><input type="number" min="1" value={minutes} onChange={e=>setMinutes(e.target.value)} aria-label="Durata in minuti"/><button className="primary" onClick={addSession}><Plus size={16}/> Registra</button></div></div><div className="panel add-goal"><div><div className="eyebrow">NUOVO TORNEO</div><h3>Registra i risultati</h3></div><div className="goal-form"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Nome torneo"/><input type="number" min="0" value={played} onChange={e=>setPlayed(e.target.value)} placeholder="Partite"/><input type="number" min="0" value={wins} onChange={e=>setWins(e.target.value)} placeholder="Vittorie"/><button className="primary" onClick={addTournament}><Plus size={16}/> Salva</button></div></div><div className="panel history-panel"><PanelTitle icon={<Activity/>} title="Storico allenamenti"/>{sessions.length?sessions.map((x:SportSession)=><div className="entry-row" key={x.id}><div><b>{x.kind}</b><small>{new Date(x.date).toLocaleDateString("it-IT")}</small></div><strong>{x.minutes} min <button className="subtle-button" onClick={()=>setSessions((p:SportSession[])=>p.filter(y=>y.id!==x.id))}><X size={14}/></button></strong></div>):<div className="empty-state">Nessuna sessione registrata.</div>}</div><div className="panel history-panel"><PanelTitle icon={<Trophy/>} title="Tornei e risultati"/>{tournaments.length?tournaments.map((x:Tournament)=><div className="entry-row" key={x.id}><div><b>{x.name}</b><small>{x.wins} vittorie su {x.played} partite</small></div><strong>{x.played?Math.round(x.wins/x.played*100):0}% <button className="subtle-button" onClick={()=>setTournaments((p:Tournament[])=>p.filter(y=>y.id!==x.id))}><X size={14}/></button></strong></div>):<div className="empty-state">Aggiungi un torneo per monitorare i risultati.</div>}</div></div>;
}
function SkillsPage({skills,setSkills}:any) {
  const [title,setTitle]=useState("");const [area,setArea]=useState("Programming");const [kind,setKind]=useState("Progetto");
  function add(){if(!title.trim())return;setSkills((p:SkillProject[])=>[{id:crypto.randomUUID(),title:title.trim(),area,progress:0,kind},...p]);setTitle("");}
  const areas=["Programming","Artificial Intelligence","Computer Science","Pianoforte","Progetti personali","Corsi e certificazioni"];
  return <div className="content"><PageHeading title="Skills & Projects" subtitle="Organizza competenze, progetti, corsi e certificazioni."/><div className="panel add-goal"><div><div className="eyebrow">NUOVA ATTIVITÀ</div><h3>Aggiungi un percorso</h3></div><div className="goal-form"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Nome corso, progetto o certificazione"/><select value={area} onChange={e=>setArea(e.target.value)}>{areas.map(x=><option key={x}>{x}</option>)}</select><select value={kind} onChange={e=>setKind(e.target.value)}><option>Progetto</option><option>Corso</option><option>Certificazione</option><option>Competenza</option></select><button className="primary" onClick={add}><Plus size={16}/> Aggiungi</button></div></div><div className="goal-cards">{skills.map((x:SkillProject)=><div className="panel goal-card" key={x.id}><div className="goal-card-top"><span className="tag">{x.area} · {x.kind}</span><button className="subtle-button" onClick={()=>setSkills((p:SkillProject[])=>p.filter(y=>y.id!==x.id))}><X size={15}/></button></div><h3>{x.title}</h3><div className="goal-meta"><span>Avanzamento</span><b>{x.progress}%</b></div><input className="range" type="range" min="0" max="100" value={x.progress} onChange={e=>setSkills((p:SkillProject[])=>p.map(y=>y.id===x.id?{...y,progress:Number(e.target.value)}:y))}/><small>{x.progress===100?"Completato":"In corso"}</small></div>)}</div>{!skills.length&&<div className="panel empty-state">Non hai ancora aggiunto corsi o progetti.</div>}</div>;
}
function AnalyticsPage({habits,entries,goals,grades}:any) {
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const key=d.toLocaleDateString("en-CA");const day=d.toLocaleDateString("it-IT",{weekday:"short"});const todays=entries.filter((e:Entry)=>new Date(e.date).toLocaleDateString("en-CA")===key);const productive=todays.filter((e:Entry)=>["school","coding","ai","piano","reading"].includes(e.habitId)).reduce((a:number,e:Entry)=>a+e.amount,0);const sport=todays.filter((e:Entry)=>e.habitId==="training").reduce((a:number,e:Entry)=>a+e.amount,0);return {day,routine:Math.min(100,todays.length*15),studio:Math.min(100,Math.round(productive/180*100)),sport:Math.min(100,Math.round(sport/90*100))};});
  const total=entries.filter((e:Entry)=>["school","coding","ai","piano","reading"].includes(e.habitId)).reduce((a:number,e:Entry)=>a+e.amount,0);
  const average=grades.length?grades.reduce((a:number,g:Grade)=>a+g.value/g.max*10,0)/grades.length:0;
  return <div className="content"><PageHeading title="Analytics" subtitle="Statistiche calcolate dalle tue registrazioni sincronizzate."/><div className="kpi-grid"><Kpi icon={<Activity/>} label="Abitudini monitorate" value={String(habits.length)} detail="Categorie attive" color="gold"/><Kpi icon={<CheckCircle2/>} label="Completamento oggi" value={Math.round(habits.filter((h:Habit)=>h.done).length/habits.length*100)+"%"} detail="Abitudini completate" color="green"/><Kpi icon={<Clock3/>} label="Tempo produttivo" value={Math.floor(total/60)+"h "+total%60+"m"} detail="Totale registrato" color="blue"/><Kpi icon={<TrendingUp/>} label="Media scolastica" value={grades.length?average.toFixed(2):"—"} detail={grades.length?grades.length+" voti registrati":"Aggiungi i primi voti"} color="purple"/></div><div className="panel analytics-chart"><PanelTitle icon={<BarChart3/>} title="Attività negli ultimi 7 giorni" extra="DATI REGISTRATI"/><div className="chart-wrap tall"><ResponsiveContainer width="100%" height="100%"><LineChart data={days}><CartesianGrid stroke="#252830" vertical={false}/><XAxis dataKey="day" stroke="#8e929e"/><YAxis domain={[0,100]} stroke="#8e929e"/><Tooltip contentStyle={{background:"#15171c",border:"1px solid #343741"}}/><Line dataKey="routine" name="Attività registrate" stroke="#e9b92f" strokeWidth={3}/><Line dataKey="studio" name="Studio e competenze" stroke="#3998f5" strokeWidth={3}/><Line dataKey="sport" name="Sport" stroke="#a16be8" strokeWidth={3}/></LineChart></ResponsiveContainer></div></div><div className="panel history-panel"><PanelTitle icon={<Target/>} title="Riepilogo obiettivi"/>{goals.length?goals.map((g:Goal)=><div className="goal-line" key={g.id}><div className="goal-meta"><span>{g.title}</span><b>{g.progress}%</b></div><div className="progress-track"><div style={{width:g.progress+"%"}}/></div></div>):<div className="empty-state">Nessun obiettivo inserito.</div>}<p className="demo-note">Le statistiche partono dalla data in cui inizi a registrare. I giorni senza dati restano a zero.</p></div></div>;
}
function SettingsPage({onReset,onSignOut,email}:any) {
  return <div className="content"><PageHeading title="Settings" subtitle="Preferenze e gestione dei dati della Dashboard."/><div className="panel settings-panel"><h3>Account e sincronizzazione</h3><p>Accesso effettuato con <b>{email}</b>. Le tue registrazioni vengono salvate nel cloud e sono disponibili sugli altri dispositivi quando accedi con lo stesso account.</p><div className="setting-row"><div><b>Esci dall'account</b><small>Termina la sessione su questo dispositivo.</small></div><button className="outline-button" onClick={onSignOut}>Esci</button></div><div className="setting-row"><div><b>Ripristina dati personali</b><small>Rimuove le registrazioni del tuo account e ripristina i valori iniziali.</small></div><button className="outline-button danger" onClick={onReset}>Ripristina</button></div></div></div>;
}

function AuthScreen() {
  const [mode,setMode]=useState<"login"|"signup">("login");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  async function submit(e:React.FormEvent){
    e.preventDefault();setBusy(true);setError("");setMessage("");
    try{
      if(mode==="signup"){
        const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+window.location.pathname}});
        if(error)throw error;
        if(!data.session)setMessage("Account creato. Controlla la tua email e conferma l'indirizzo, poi torna qui per accedere.");
        else setMessage("Account creato: accesso in corso…");
      }else{
        const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
        if(error)throw error;
      }
    }catch(err){setError(err instanceof Error?err.message:"Si è verificato un errore. Riprova.");}
    finally{setBusy(false);}
  }
  return <main className="auth-screen"><section className="auth-card"><div className="auth-brand-mark">▲</div><div className="eyebrow">DREAM · PLAN · ACHIEVE</div><h1>Personal Dashboard</h1><p className="auth-intro">Il tuo spazio personale per organizzare obiettivi, studio, sport e crescita.</p><div className="auth-tabs"><button className={mode==="login"?"selected":""} onClick={()=>{setMode("login");setMessage("");setError("");}}>Accedi</button><button className={mode==="signup"?"selected":""} onClick={()=>{setMode("signup");setMessage("");setError("");}}>Crea account</button></div><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nome@email.com"/></label><label>Password<input type="password" autoComplete={mode==="signup"?"new-password":"current-password"} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Almeno 8 caratteri"/></label><button className="primary full" disabled={busy}>{busy?"Attendi…":mode==="login"?"Accedi alla dashboard":"Crea il mio account"}</button></form>{error&&<div className="auth-message error">{error}</div>}{message&&<div className="auth-message success">{message}</div>}<p className="auth-footnote">I tuoi dati sono privati e accessibili solo dal tuo account. Usa una password personale e non condividerla.</p></section></main>;
}
