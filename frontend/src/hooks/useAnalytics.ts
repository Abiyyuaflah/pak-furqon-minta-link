import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';

const SESSION_KEY = 'wdu_analytics_session';
const SESSION_EXPIRY = 30 * 60 * 1000; // 30 minutes

const getSessionId = () => {
  const raw = localStorage.getItem(SESSION_KEY);
  const now = Date.now();

  if (raw) {
    const session = JSON.parse(raw);
    if (now < session.expiry) {
      session.expiry = now + SESSION_EXPIRY;
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session.id;
    }
  }

  const newSession = {
    id: 'sess_' + Math.random().toString(36).slice(2, 11),
    expiry: now + SESSION_EXPIRY
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
  return newSession.id;
};

export const useAnalytics = () => {
  const location = useLocation();
  const trackIdRef = useRef<string | null>(null);
  const heartbeatIntervalRef = useRef<number | null>(null);

  const trackPage = async () => {
    try {
      const sessionId = getSessionId();
      const res = await api.post('/analytics/track', {
        path: location.pathname,
        page: document.title || location.pathname,
        referrer: document.referrer,
        sessionId
      });

      if (res.data.success && res.data.id) {
        trackIdRef.current = res.data.id;
        startHeartbeat();
      }
    } catch (err) {
      console.error('[Analytics] Failed to track page:', err);
    }
  };

  const startHeartbeat = () => {
    if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);

    heartbeatIntervalRef.current = window.setInterval(async () => {
      if (document.visibilityState === 'visible' && trackIdRef.current) {
        try {
          await api.post('/analytics/heartbeat', { id: trackIdRef.current });
        } catch (err) {
          // Ignore heartbeat errors
        }
      }
    }, 30000);
  };

  useEffect(() => {
    // Only track public pages (not admin)
    if (location.pathname.startsWith('/admin')) {
      return;
    }

    trackPage();

    return () => {
      if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);
    };
  }, [location.pathname]);
};
