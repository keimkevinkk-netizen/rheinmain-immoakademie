import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
export function Onboarding({ updateProfile }) {
  const nav = useNavigate(); const [form,setForm]=useState({knowledgeLevel:'einsteiger',goal:'Quereinstieg Immobilienvertrieb',dailyGoalMinutes:30});
  async function submit(e){e.preventDefault(); await updateProfile({...form,onboardingDone:true}); nav('/');}
  return <section className="screen narrow"><div className="panel"><h1>Startprofil</h1><p>Damit die App Lernempfehlungen sinnvoll priorisieren kann.</p><form className="form" onSubmit={submit}><label>Wissensstand<select value={form.knowledgeLevel} onChange={e=>setForm({...form,knowledgeLevel:e.target.value})}><option value="einsteiger">Einsteiger</option><option value="basis">Basiswissen vorhanden</option><option value="fortgeschritten">Fortgeschritten</option></select></label><label>Ziel<input value={form.goal} onChange={e=>setForm({...form,goal:e.target.value})}/></label><label>Tägliches Lernziel<select value={form.dailyGoalMinutes} onChange={e=>setForm({...form,dailyGoalMinutes:Number(e.target.value)})}><option value="15">15 Minuten</option><option value="30">30 Minuten</option><option value="45">45 Minuten</option><option value="60">60 Minuten</option></select></label><button className="primary">Speichern</button></form></div></section>
}
