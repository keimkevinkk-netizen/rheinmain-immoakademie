import { track } from '../services/telemetry.js';
export function trackScreen(screen) { return track('screen_view', { screen }); }
export function trackLearningSession(event) { return track('learning_session', event); }
