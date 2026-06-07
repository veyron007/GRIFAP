import { useEffect, useMemo, useState } from 'react';

import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import { setAuthToken } from './utils/api';

const storageKey = 'grifap.session';

function readStoredSession() {
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch (error) {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(() => {
    const storedSession = readStoredSession();
    setAuthToken(storedSession?.token);
    return storedSession;
  });

  const token = useMemo(() => session?.token, [session]);

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  function handleLogin(nextSession) {
    localStorage.setItem(storageKey, JSON.stringify(nextSession));
    setAuthToken(nextSession.token);
    setSession(nextSession);
  }

  function handleLogout() {
    localStorage.removeItem(storageKey);
    setSession(null);
    setAuthToken(null);
  }

  if (!session?.token) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return <HomePage session={session} onLogout={handleLogout} />;
}
