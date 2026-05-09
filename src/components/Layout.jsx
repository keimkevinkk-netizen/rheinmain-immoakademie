import { NavLink, Outlet } from 'react-router-dom';
import { APP_CONFIG } from '../config/appConfig.js';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { SyncStatus } from './SyncStatus.jsx';
import { getTodayXp } from '../utils/xp.js';

export function Layout({ progress, levelInfo }) {
  const online = useOnlineStatus();
  const todayXp = getTodayXp(progress || {});
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span>RM</span><div><strong>ImmoAkademie</strong><small>v{APP_CONFIG.version}</small></div></div>
      <nav><NavLink to="/">Dashboard</NavLink><NavLink to="/lernen">Lernen</NavLink><NavLink to="/pruefung">Prüfung</NavLink><NavLink to="/praxis">Praxis</NavLink><NavLink to="/suche">Suche</NavLink><NavLink to="/markt">Markt</NavLink><NavLink to="/statistik">Statistik</NavLink><NavLink to="/cloud">Cloud</NavLink><NavLink to="/admin">Admin</NavLink><NavLink to="/settings">Daten</NavLink></nav>
      <div className="sidebar-card xp-card">
        <small>{levelInfo.rank}</small>
        <strong>Level {levelInfo.level}</strong>
        <div className="bar"><span style={{ width: `${levelInfo.percent}%` }} /></div>
        <small>{progress?.xp || 0} XP gesamt · {todayXp} heute</small>
      </div>
    </aside>
    <header className="mobile-top"><strong>RheinMain ImmoAkademie</strong><span className={online ? 'pill ok' : 'pill'}>{online ? 'Online' : 'Offline'}</span></header>
    <main className="main"><SyncStatus /><Outlet /></main>
    <nav className="bottom-nav"><NavLink to="/">Start</NavLink><NavLink to="/lernen">Lernen</NavLink><NavLink to="/pruefung">Prüfung</NavLink><NavLink to="/praxis">Praxis</NavLink><NavLink to="/cloud">Cloud</NavLink></nav>
  </div>;
}
