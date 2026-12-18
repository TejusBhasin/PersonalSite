import { Suspense, lazy } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import PageNotFound from './lib/PageNotFound';
import ServerError from './pages/ServerError';
import useServerErrorMode from './hooks/useServerErrorMode';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Home from './pages/Home';
import Layout from './components/Layout';
import VisitTracker from './components/VisitTracker';
import ContentGuard from './components/ContentGuard';

// Only the landing page ships in the opening download. Each other page is its own chunk,
// fetched the first time it is opened, so three.js, Monaco, the music engine and the video
// player stay off the wire until a visitor actually goes to those pages.
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const PhotoAlbum = lazy(() => import('./pages/PhotoAlbum'));
const Games = lazy(() => import('./pages/Games'));
const PlayGame = lazy(() => import('./pages/PlayGame'));
const Visits = lazy(() => import('./pages/Visits'));
const Devlog = lazy(() => import('./pages/Devlog'));
const Tools = lazy(() => import('./pages/Tools'));
const Tool = lazy(() => import('./pages/Tool'));
const Tbty = lazy(() => import('./pages/Tbty'));
const More = lazy(() => import('./pages/More'));
const AndMore = lazy(() => import('./pages/AndMore'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ScadLanding = lazy(() => import('./pages/scadman/ScadLanding'));
const ScadSignIn = lazy(() => import('./pages/scadman/ScadSignIn'));
const ScadLayout = lazy(() => import('./components/scadman/ScadLayout'));
const ScadHome = lazy(() => import('./pages/scadman/ScadHome'));
const ScadCreate = lazy(() => import('./pages/scadman/ScadCreate'));
const ScadProjects = lazy(() => import('./pages/scadman/ScadProjects'));
const ScadEditor = lazy(() => import('./pages/scadman/ScadEditor'));
const ScadLibrary = lazy(() => import('./pages/scadman/ScadLibrary'));
const ScadModel = lazy(() => import('./pages/scadman/ScadModel'));
const ScadSlice = lazy(() => import('./pages/scadman/ScadSlice'));
const ScadFavorites = lazy(() => import('./pages/scadman/ScadFavorites'));
const ScadSettings = lazy(() => import('./pages/scadman/ScadSettings'));
const Mp3nowApp = lazy(() => import('./pages/mp3now/Mp3nowApp'));
const AvgeekSite = lazy(() => import('./pages/avgeek/AvgeekSite'));
const Rss = lazy(() => import('./pages/Rss'));
const AndGames = lazy(() => import('./pages/AndGames'));
const PicoIt = lazy(() => import('./pages/picoit/PicoIt'));
// Add page imports here

const RouteFallback = () => (
  <div className="flex min-h-[70vh] items-center justify-center bg-background">
    <div className="h-7 w-7 animate-spin rounded-full border-2 border-muted border-t-foreground" />
  </div>
);

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-7 h-7 border-2 border-muted border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <>
    <ContentGuard />
    <VisitTracker>
    <Suspense fallback={<RouteFallback />}>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/devlog" element={<Devlog />} />
        <Route path="/photo-album" element={<PhotoAlbum />} />
        <Route path="/visits" element={<Visits />} />
        <Route path="/games" element={<Games />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/tools/:toolId" element={<Tool />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/Login" element={<Login />} />
        <Route path="/Register" element={<Register />} />
        {/* Add your page Route elements here */}
      </Route>
      <Route path="/project/:slug" element={<ProjectDetail />} />
      <Route path="/tbty" element={<Tbty />} />
      <Route path="/invidious" element={<Navigate to="/tbty" replace />} />
      <Route path="/vidious" element={<Navigate to="/tbty" replace />} />
      <Route path="/more" element={<More />} />
      <Route path="/andmore" element={<AndMore />} />
      <Route path="/games/:slug" element={<PlayGame />} />
      <Route path="/mp3now" element={<Mp3nowApp />} />
      <Route path="/avgeek" element={<AvgeekSite />} />
      <Route path="/rss" element={<Rss />} />
      <Route path="/andgames" element={<AndGames />} />
      <Route path="/picoit" element={<PicoIt />} />
      <Route path="/scadman" element={<ScadLanding />} />
      <Route path="/scadman/login" element={<ScadSignIn />} />
      <Route element={<ScadLayout />}>
        <Route path="/scadman/library" element={<ScadLibrary />} />
        <Route path="/scadman/library/:slug" element={<ScadModel />} />
        <Route path="/scadman/slice/:projectId" element={<ScadSlice />} />
      </Route>
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/scadman/login" replace />} />}>
        <Route element={<ScadLayout />}>
          <Route path="/scadman/home" element={<ScadHome />} />
          <Route path="/scadman/create" element={<ScadCreate />} />
          <Route path="/scadman/projects" element={<ScadProjects />} />
          <Route path="/scadman/editor/:projectId" element={<ScadEditor />} />
          <Route path="/scadman/favorites" element={<ScadFavorites />} />
          <Route path="/scadman/settings" element={<ScadSettings />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </Suspense>
    </VisitTracker>
    </>
  );
};

function App() {
  const errorMode = useServerErrorMode();

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          {errorMode === 1 ? (
            <Routes>
              <Route path="*" element={<ServerError />} />
            </Routes>
          ) : (
            <AuthenticatedApp />
          )}
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App