"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, BrainCircuit, CheckCircle2, ChevronRight, Ghost, LockKeyhole, Menu, Moon, RotateCcw, Sparkles, Trophy, X, Zap } from "lucide-react";
import { missions, normalizeAnswer, quiz } from "./game-data";

type Tab = "home" | "escape" | "quiz" | "fortune" | "leaderboard";
type Player = { id: string; name: string; score: number };
type Run = { id: string; game: "escape" | "quiz"; answers: (string | number)[] };
const fortunes = [
  "A mysterious bug will reveal itself just before your deadline. Keep your commits small.",
  "The stars align in your favor: a clean build is approaching. Remember to test on mobile.",
  "Beware the tempting shortcut. The function you copy today may haunt your code tomorrow.",
  "A new collaboration is near. Two minds, one repository, fewer merge conflicts.",
  "Your next breakthrough hides in the error log. Read the stack trace before summoning help."
];
export default function Home() {
  const [tab, setTab] = useState<Tab>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [score, setScore] = useState(0);
  const [missionIndex, setMissionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [missionFeedback, setMissionFeedback] = useState("");
  const [quizIndex, setQuizIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [fortune, setFortune] = useState("");
  const [fortuneName, setFortuneName] = useState("");
  const [fortuneCount, setFortuneCount] = useState(0);
  const [savedNotice, setSavedNotice] = useState("");

  const [missionAnswers, setMissionAnswers] = useState<string[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const currentMission = missions[missionIndex];
  const escapeDone = missionAnswers.length === missions.length;

  useEffect(() => {
    if (tab !== "leaderboard") return;
    const controller = new AbortController();
    setLoading(true);
    setLoadError(false);
    fetch("/api/leaderboard", { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Leaderboard unavailable");
        const entries: Player[] = await response.json();
        if (!controller.signal.aborted) setPlayers(entries);
      })
      .catch(() => { if (!controller.signal.aborted) setLoadError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [tab]);

  async function saveRun() {
    const run = runs[0];
    if (!run || saving) return;
    setSaving(true);
    setSavedNotice("");
    try {
      const response = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...run, name: playerName.trim() || "ANONYMOUS" }),
      });
      if (!response.ok) throw new Error("Score could not be saved");
      setPlayers(await response.json());
      setLoadError(false);
      setRuns(pending => pending.filter(entry => entry.id !== run.id));
      setSavedNotice("Score saved.");
    } catch {
      setSavedNotice("Could not save the score. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function submitMission() {
    if (escapeDone) return;
    if (!answer.trim()) { setMissionFeedback("Enter your answer first."); return; }
    const normalized = normalizeAnswer(answer);
    if (normalized !== normalizeAnswer(currentMission.answer)) {
      setMissionFeedback("ACCESS DENIED. Try again or reveal the hint.");
      return;
    }
    const answers = [...missionAnswers, normalized];
    setMissionAnswers(answers);
    setScore(total => total + currentMission.points);
    setAnswer("");
    if (answers.length === missions.length) {
      const run: Run = { id: crypto.randomUUID(), game: "escape", answers };
      setRuns(pending => [...pending, run]);
      setMissionFeedback(`ALL ROOMS CLEARED. +${currentMission.points} XP`);
    } else {
      setMissionIndex(i => i + 1);
      setMissionFeedback(`ACCESS GRANTED +${currentMission.points} XP`);
    }
  }

  function chooseQuiz(i: number) {
    if (selected !== null) return;
    setSelected(i);
    setQuizAnswers(answers => [...answers, i]);
    if (i === quiz[quizIndex].correct) {
      setQuizScore(total => total + 100);
      setScore(total => total + 100);
    }
  }

  function nextQuiz() {
    if (quizIndex === quiz.length - 1) {
      const run: Run = { id: crypto.randomUUID(), game: "quiz", answers: quizAnswers };
      setQuizDone(true);
      setRuns(pending => [...pending, run]);
    } else {
      setQuizIndex(i => i + 1);
      setSelected(null);
    }
  }

  function resetQuiz() {
    setQuizIndex(0);
    setSelected(null);
    setQuizAnswers([]);
    setQuizScore(0);
    setQuizDone(false);
  }
  function makeFortune() {
    const n = fortuneName.trim() || "Mysterious Coder";
    const index = (n.length + fortuneCount * 3) % fortunes.length;
    setFortune(`${n}, ${fortunes[index]}`);
    setFortuneCount(c => c + 1);
  }

  const navItems: { id: Tab; label: string; icon: typeof Ghost }[] = [
    { id: "home", label: "Home", icon: Moon }, { id: "escape", label: "Escape Room", icon: LockKeyhole },
    { id: "quiz", label: "Quiz Arena", icon: BrainCircuit }, { id: "fortune", label: "AI Witch", icon: Sparkles },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy }
  ];

  return <main className="min-h-screen overflow-hidden">
    <div className="noise" />
    <header className="site-header">
      <a className="brand" href="#" onClick={() => setTab("home")}><span className="brand-mark"><Ghost size={22}/></span><span>CYBER<span className="text-ember">WEEN</span></span></a>
      <nav className="desktop-nav">{navItems.map(n => <button key={n.id} onClick={() => setTab(n.id)} className={tab === n.id ? "nav-link active" : "nav-link"}>{n.label}</button>)}</nav>
      <div className="header-right"><button className="menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button></div>
      {mobileOpen && <nav className="mobile-nav">{navItems.map(n => <button key={n.id} onClick={() => { setTab(n.id); setMobileOpen(false); }}>{n.label}<ChevronRight size={16}/></button>)}</nav>}
    </header>

    {tab === "home" && <section className="hero-wrap">
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> OCTOBER 31, 2026 <span className="eyebrow-line"/></div>
          <h1>ENTER THE<br/><span className="outline-text">HAUNTED</span><br/><span className="text-ember">WORLD OF CS.</span></h1>
          <p className="hero-description">Play a Halloween escape room, take a computer science quiz, or get a coder fortune.</p>
          <div className="hero-actions"><button className="btn-primary" onClick={() => setTab("escape")}>ENTER THE ESCAPE ROOM <ArrowRight size={17}/></button><button className="btn-ghost" onClick={() => setTab("quiz")}>TEST YOUR KNOWLEDGE <ArrowDown size={16}/></button></div>
        </div>
        <div className="hero-art" aria-label="Decorative haunted digital portal">
          <div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="portal-glow"/>
          <div className="moon-art"><Moon size={54} strokeWidth={1}/></div>
          <div className="portal"><div className="portal-inner"><Ghost size={112} strokeWidth={1.1}/></div></div>
          <div className="floating-code code-a">01001000<br/>01000001<br/>01010101<br/>01010100</div><div className="floating-code code-b">const fear = true;<br/>while(alive) &#123;<br/> &nbsp; debug();<br/>&#125;</div>
          <div className="spark spark-one">✦</div><div className="spark spark-two">✧</div><div className="spark spark-three">✦</div>
        </div>
      </div>
      <section className="section-block">
        <div className="section-heading"><div><h2>CHOOSE AN <em>ACTIVITY</em></h2></div></div>
        <div className="feature-grid">
          <Feature icon={<LockKeyhole/>} title="CYBER ESCAPE ROOM" desc="Crack the code, identify the threat, and unlock every haunted chamber." onClick={() => setTab("escape")}/>
          <Feature icon={<BrainCircuit/>} title="SPOOKY QUIZ ARENA" desc="Five quick-fire questions. One chance to show your Computer Science instincts." onClick={() => setTab("quiz")}/>
          <Feature icon={<Sparkles/>} title="THE AI WITCH" desc="Consult the digital oracle and discover what fate has compiled for you." onClick={() => setTab("fortune")}/>
        </div>
      </section>
    </section>}

    {tab !== "home" && <section className="app-section">
      <div className="app-topline"><button className="back-link" onClick={() => setTab("home")}>← BACK TO HOME</button><span className="xp-chip"><Zap size={14}/> {score} XP</span></div>
      {tab === "escape" && <div className="game-panel">
        <h1 className="page-title">THE <em>BROKEN</em> PORTAL</h1><p className="panel-intro">Three locks protect the exit. Solve each Computer Science challenge to escape the mansion.</p>
        <div className="mission-layout"><div className="mission-list">{missions.map((m,i)=><div className={`mission-step ${!escapeDone && i === missionIndex ? "current" : ""} ${(escapeDone || i < missionIndex) ? "complete" : ""}`} key={m.title}><span>{(escapeDone || i < missionIndex) ? <CheckCircle2 size={18}/> : `0${i+1}`}</span><div><b>{m.title}</b><small>{(escapeDone || i < missionIndex) ? "CLEARED" : i === missionIndex ? "CURRENT CHAMBER" : "LOCKED"}</small></div></div>)}</div>
          <div className="challenge-card"><div className="challenge-meta"><span>CHAMBER 0{Math.min(missionIndex+1,3)}</span><span>REWARD: {currentMission.points} XP</span></div><h3>{currentMission.title}</h3><p>{currentMission.prompt}</p>{!escapeDone && <><label className="field-label" htmlFor="mission-answer">YOUR ANSWER</label><input id="mission-answer" className="dark-input" value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitMission()} placeholder="Type your answer..."/>
            <div className="challenge-actions"><button className="btn-primary" onClick={submitMission}>SUBMIT ANSWER <ArrowRight size={16}/></button><button className="btn-ghost small" onClick={()=>setMissionFeedback(`HINT: ${currentMission.hint}`)}>REVEAL HINT</button></div></>}
            {missionFeedback && <div className={missionFeedback.startsWith("ACCESS GRANTED") || missionFeedback.startsWith("ALL ROOMS") ? "feedback success" : "feedback"}>{missionFeedback}</div>}
            {escapeDone && <div className="challenge-actions"><button className="btn-primary" onClick={() => setTab("leaderboard")}>VIEW LEADERBOARD <Trophy size={16}/></button><button className="btn-ghost restart" onClick={()=>{setMissionIndex(0);setMissionAnswers([]);setAnswer("");setMissionFeedback("");}}> <RotateCcw size={15}/> REPLAY MISSIONS</button></div>}
          </div></div>
      </div>}
      {tab === "quiz" && <div className="game-panel narrow-panel"><h1 className="page-title">SPOOKY <em>QUIZ ARENA</em></h1>
        {!quizDone ? <><div className="quiz-progress"><span>QUESTION {quizIndex+1} / {quiz.length}</span><span>{quizScore} XP EARNED</span></div><div className="progress-track"><div style={{width:`${(quizIndex+1)/quiz.length*100}%`}}/></div><div className="quiz-card"><h3>{quiz[quizIndex].q}</h3><div className="answer-list">{quiz[quizIndex].a.map((a,i)=><button key={a} disabled={selected!==null} onClick={()=>chooseQuiz(i)} className={`answer-option ${selected===i ? (i===quiz[quizIndex].correct?"correct":"wrong") : selected!==null&&i===quiz[quizIndex].correct?"correct":""}`}><span>{String.fromCharCode(65+i)}</span>{a}{selected!==null&&i===quiz[quizIndex].correct&&<CheckCircle2 size={17}/>}</button>)}</div>
          {selected!==null&&<div className="explanation"><b>{selected===quiz[quizIndex].correct?"CORRECT. +100 XP":"NOT QUITE."}</b><p>{quiz[quizIndex].explain}</p><button className="btn-primary" onClick={nextQuiz}>{quizIndex===quiz.length-1?"FINISH QUIZ":"NEXT QUESTION"} <ArrowRight size={16}/></button></div>}</div></>:
          <div className="result-card"><Trophy size={52}/><span className="section-kicker">CHALLENGE COMPLETE</span><h2>{quizScore} <em>XP</em></h2><button className="btn-primary" onClick={() => setTab("leaderboard")}>VIEW LEADERBOARD <Trophy size={16}/></button> <button className="btn-ghost" onClick={resetQuiz}>PLAY AGAIN <RotateCcw size={16}/></button></div>}
      </div>}
      {tab === "fortune" && <div className="game-panel fortune-panel"><h1 className="page-title">THE <em>AI WITCH</em></h1><div className="crystal"><div className="crystal-ring"/><div className="crystal-ball"><Sparkles size={54}/></div></div><div className="fortune-box"><label className="field-label" htmlFor="fortune-name">CODER ALIAS</label><input id="fortune-name" className="dark-input" value={fortuneName} onChange={e=>setFortuneName(e.target.value)} placeholder="Enter your coder alias..."/><button className="btn-primary" onClick={makeFortune}>REVEAL MY DIGITAL FATE <Sparkles size={16}/></button>{fortune&&<div className="fortune-result"><p>{fortune}</p><small>FICTIONAL FORTUNES</small></div>}</div></div>}
      {tab === "leaderboard" && <div className="game-panel narrow-panel">
        <h1 className="page-title">LEADERBOARD</h1>
        {loading && <p role="status">Loading scores…</p>}
        {loadError && <p role="status">Leaderboard unavailable. Try again later.</p>}
        {!loading && !loadError && players.length === 0 && <p>No scores yet.</p>}
        {players.length > 0 && <div className="leaderboard">{players.map((player, index) => <div className="leader-row" key={player.id}>
          <span className={`rank rank-${index + 1}`}>{index + 1}</span>
          <div className="leader-avatar">{index === 0 ? <Trophy size={18}/> : <Ghost size={18}/>}</div>
          <div className="leader-name"><b>{player.name}</b></div>
          <strong>{player.score.toLocaleString()} <small>XP</small></strong>
        </div>)}</div>}
        <div className="save-score">
          {runs.length > 0 ? <>
            <p>Ready to publish your {runs[0].game === "escape" ? "escape room" : "quiz"} score.</p>
            <label className="field-label" htmlFor="player-name">PUBLIC ALIAS</label>
            <input id="player-name" className="dark-input" value={playerName} maxLength={18} onChange={event => setPlayerName(event.target.value)} placeholder="e.g. BYTE_WITCH"/>
            <p className="muted-note">Use a nickname. Leave blank to post as ANONYMOUS.</p>
            <button className="btn-primary" style={{marginTop:12}} disabled={loading || saving || !/^[a-z0-9_-]*$/i.test(playerName.trim())} onClick={saveRun}>
              {saving ? "SAVING…" : "PUBLISH SCORE"} <Trophy size={15}/>
            </button>
            {playerName.trim() && !/^[a-z0-9_-]+$/i.test(playerName.trim()) && <p className="muted-note">Use letters, numbers, underscores, or hyphens.</p>}
          </> : <p>Finish the escape room or quiz to publish a score.</p>}
          {savedNotice && <p role="status">{savedNotice}</p>}
        </div>
      </div>}

    </section>}

    <footer className="footer"><div className="footer-brand"><Ghost size={20}/> CYBER<span>WEEN</span> 2026</div><span>© 2026 · COMPUTER SCIENCE HALLOWEEN EXPERIENCE</span></footer>
  </main>;
}

function Feature({icon,title,desc,onClick}:{icon:React.ReactNode;title:string;desc:string;onClick:()=>void}) {
  return <button className="feature-card" onClick={onClick}><div className="feature-top"><span>{icon}</span></div><h3>{title}</h3><p>{desc}</p><div className="feature-bottom"><ArrowRight size={17}/></div></button>;
}
