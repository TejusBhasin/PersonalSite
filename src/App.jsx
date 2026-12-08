import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import PageNotFound from './lib/PageNotFound';
import ServerError from './pages/ServerError';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import useServerErrorMode from './hooks/useServerErrorMode';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Layout from './components/Layout';
import ProjectDetail from './pages/ProjectDetail';
import PhotoAlbum from './pages/PhotoAlbum';
import Games from './pages/Games';
import PlayGame from './pages/PlayGame';
import Visits from './pages/Visits';
import Devlog from './pages/Devlog';
import Tools from './pages/Tools';
import Tool from './pages/Tool';
import VisitTracker from './components/VisitTracker';
import ContentGuard from './components/ContentGuard';
import Tbty from './pages/Tbty';
import More from './pages/More';
import AndMore from './pages/AndMore';
import ScadLanding from './pages/scadman/ScadLanding';
import ScadSignIn from './pages/scadman/ScadSignIn';
import ScadLayout from './components/scadman/ScadLayout';
import ScadHome from './pages/scadman/ScadHome';
import ScadCreate from './pages/scadman/ScadCreate';
import ScadProjects from './pages/scadman/ScadProjects';
import ScadEditor from './pages/scadman/ScadEditor';
import ScadLibrary from './pages/scadman/ScadLibrary';
import ScadModel from './pages/scadman/ScadModel';
import ScadSlice from './pages/scadman/ScadSlice';
import ScadFavorites from './pages/scadman/ScadFavorites';
import ScadSettings from './pages/scadman/ScadSettings';
import Mp3nowApp from './pages/mp3now/Mp3nowApp';
import AvgeekSite from './pages/avgeek/AvgeekSite';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-foreground rounded-full animate-spin" />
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
          {errorMode === null ? (
            <div className="fixed inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-muted border-t-foreground rounded-full animate-spin" />
            </div>
          ) : errorMode === 1 ? (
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