import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { useAppData } from './hooks/useAppData.js';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx').then((m) => ({ default: m.Dashboard })));
const Learning = lazy(() => import('./pages/Learning.jsx').then((m) => ({ default: m.Learning })));
const Search = lazy(() => import('./pages/Search.jsx').then((m) => ({ default: m.Search })));
const Market = lazy(() => import('./pages/Market.jsx').then((m) => ({ default: m.Market })));
const Stats = lazy(() => import('./pages/Stats.jsx').then((m) => ({ default: m.Stats })));
const Exam = lazy(() => import('./pages/Exam.jsx').then((m) => ({ default: m.Exam })));
const Practice = lazy(() => import('./pages/Practice.jsx').then((m) => ({ default: m.Practice })));
const Admin = lazy(() => import('./pages/Admin.jsx').then((m) => ({ default: m.Admin })));
const Cloud = lazy(() => import('./pages/Cloud.jsx').then((m) => ({ default: m.Cloud })));
const Settings = lazy(() => import('./pages/Settings.jsx').then((m) => ({ default: m.Settings })));
const Onboarding = lazy(() => import('./pages/Onboarding.jsx').then((m) => ({ default: m.Onboarding })));
const Changelog = lazy(() => import('./pages/Changelog.jsx').then((m) => ({ default: m.Changelog })));

function PageLoader() {
  return <main className="loading"><div>Bereich wird geladen…</div></main>;
}

export default function App(){
 const data=useAppData();
 if(!data.ready) return <main className="loading"><div>RheinMain ImmoAkademie wird geladen…</div></main>;
 return <Suspense fallback={<PageLoader/>}><Routes><Route element={<Layout progress={data.progress} levelInfo={data.levelInfo}/>}> 
  <Route index element={<Dashboard {...data}/>}/>
  <Route path="lernen" element={<Learning {...data}/>}/>
  <Route path="suche" element={<Search {...data}/>}/>
  <Route path="markt" element={<Market {...data}/>}/>
  <Route path="statistik" element={<Stats {...data}/>}/>
  <Route path="pruefung" element={<Exam {...data}/>}/>
  <Route path="praxis" element={<Practice {...data}/>}/>
  <Route path="admin" element={<Admin {...data}/>}/>
  <Route path="cloud" element={<Cloud {...data}/>}/>
  <Route path="settings" element={<Settings {...data}/>}/>
  <Route path="onboarding" element={<Onboarding {...data}/>}/>
  <Route path="changelog" element={<Changelog/>}/>
  <Route path="*" element={<Navigate to="/" replace/>}/>
 </Route></Routes></Suspense>;
}
