
import Home from './pages/home.jsx'
import Login from './pages/login.jsx'
import Profil from './pages/profil.jsx'
import Project from './pages/project.jsx'
import Result from './pages/result.jsx'
import siteContent from './data/site-content.json'

import { useEffect, useState } from 'react'
import './App.css'

const PATHS = {
  home: '/home',
  login: '/login',
  profile: '/profile',
  project: '/project',
  result: '/result',
}

const PROTECTED_PATHS = new Set([PATHS.profile, PATHS.project, PATHS.result])

function normalizePath(pathname, isLoggedIn) {
  switch (pathname) {
    case '/':
      return isLoggedIn ? PATHS.home : PATHS.login
    case PATHS.home:
      return PATHS.home
    case PATHS.login:
      return PATHS.login
    case PATHS.profile:
    case '/profil':
      return PATHS.profile
    case PATHS.project:
      return PATHS.project
    case PATHS.result:
      return PATHS.result
    default:
      return isLoggedIn ? PATHS.home : PATHS.login
  }
}

function RouteGuard({ onLogin }) {
  return (
    <section className="route-guard" aria-live="polite">
      <div className="route-guard-card">
        <span className="route-guard-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" role="img" focusable="false">
            <path
              d="M7 10V8a5 5 0 0 1 10 0v2h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h1Zm2 0h6V8a3 3 0 0 0-6 0v2Zm3 4a1.5 1.5 0 0 0-.75 2.8V18h1.5v-1.2A1.5 1.5 0 0 0 12 14Z"
              fill="currentColor"
            />
          </svg>
        </span>
        <h2>Login Required</h2>
        <p>You need to login first to access this page.</p>
        <button className="login-button" type="button" onClick={onLogin}>
          LOGIN
        </button>
      </div>
    </section>
  )
}

function App() {
  const { profile } = siteContent

  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem("isLoggedIn") === "true")
  const [activeTab, setActiveTab] = useState(() =>
    normalizePath(window.location.pathname, localStorage.getItem("isLoggedIn") === "true"),
  )

  useEffect(() => {
    const handlePopState = () => {
      const loggedIn = localStorage.getItem('isLoggedIn') === 'true'
      setIsLoggedIn(loggedIn)
      setActiveTab(normalizePath(window.location.pathname, loggedIn))
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const navigate = (path, replace = false) => {
    const nextPath = normalizePath(path, isLoggedIn)

    if (replace) {
      window.history.replaceState({}, '', nextPath)
    } else {
      window.history.pushState({}, '', nextPath)
    }

    setActiveTab(nextPath)
  }

  const handleLogin = () => {
    localStorage.setItem('isLoggedIn', 'true')
    setIsLoggedIn(true)
    navigate(PATHS.home, true)
  }

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    setIsLoggedIn(false)
    navigate(PATHS.login, true)
  }

  const handleLoginRedirect = () => {
    navigate(PATHS.login, true)
  }

  const isProtectedRoute = PROTECTED_PATHS.has(activeTab)

  let content;
  if (!isLoggedIn && isProtectedRoute) {
    content = <RouteGuard onLogin={handleLoginRedirect} />
  } else if (activeTab === PATHS.login) {
    content = isLoggedIn ? <Home /> : <Login onLogin={handleLogin} />;
  } else if (activeTab === PATHS.home){
    content = <Home />;
  } else if (activeTab === PATHS.profile){
    content = <Profil />;
  } else if (activeTab === PATHS.project){
    content = <Project />;
  } else if (activeTab === PATHS.result){
    content = <Result />;
  } else if (isLoggedIn) {
    content = <Home />;
  } else {
    content = <Login onLogin={handleLogin} />;
  }


  return (
<>
      <section id="center">

        <div>
          <h1 className="text-red-500" >{profile.name}</h1>
          <p>
            {profile.title}
          </p>
        </div>
        {isLoggedIn && (
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        )}
      </section>
      <div className="ticks"></div>

      <section id="next-steps">
        {isLoggedIn && (
        <nav className="Mainnav">
          {[
            { id: PATHS.home, label: "Home" },
            { id: PATHS.profile, label: "Profil" },
            { id: PATHS.project, label: "Project" },
            { id: PATHS.result, label: "Result" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => navigate(tab.id)}
              className={activeTab === tab.id ? "active" : ""}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        )}

        <main>{content}</main>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
