import { useEffect, useRef, useState } from 'react';
import siteContent from '../data/site-content.json'

function Login({ onLogin }) {
  const { profile } = siteContent
  const [status, setStatus] = useState('idle');
  const loadingTimer = useRef(null);
  const successTimer = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(loadingTimer.current);
      clearTimeout(successTimer.current);
    };
  }, []);

  function handleLogin() {
    if (status !== 'idle') return;

    setStatus('loading');

    loadingTimer.current = setTimeout(() => {
      setStatus('success');
      localStorage.setItem('isLoggedIn', 'true');

      successTimer.current = setTimeout(() => {
        onLogin();
      }, 700);
    }, 900);
  }

  return (
    <section className="login-page" aria-live="polite">
      <img className="login-logo" src="/favicon.svg" alt="Project logo" />
      <h2>{profile.name}</h2>
      <p>{profile.title}</p>
      <button
        className={`login-button ${status}`}
        type="button"
        onClick={handleLogin}
        disabled={status !== 'idle'}
      >
        {status === 'loading' && <span className="login-spinner" aria-hidden="true"></span>}
        {status === 'success' && <span className="login-check" aria-hidden="true"></span>}
        {status === 'loading' ? 'LOADING' : status === 'success' ? 'LOGIN SUCCESS' : 'LOGIN'}
      </button>
    </section>
  );
}

export default Login;
