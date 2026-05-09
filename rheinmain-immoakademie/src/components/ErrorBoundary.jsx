import React from 'react';
export class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error('App error', error, info); }
  render() {
    if (this.state.hasError) return <main className="screen"><section className="panel"><h1>Wiederherstellung nötig</h1><p>Die App ist nicht abgestürzt, aber ein Bereich konnte nicht geladen werden.</p><button className="primary" onClick={() => location.reload()}>Neu laden</button></section></main>;
    return this.props.children;
  }
}
