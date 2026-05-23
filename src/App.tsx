import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import OracleCharacter from './components/OracleCharacter';
const HomePage = React.lazy(() => import('./components/HomePage'));
const BlogDetail = React.lazy(() => import('./components/BlogDetail'));
import { motion, AnimatePresence } from 'motion/react';
import { 
  GitCompare,
  Loader2,
  X
} from 'lucide-react';
const DirectoryPage = React.lazy(() => import('./components/DirectoryPage'));
const WorkflowsPage = React.lazy(() => import('./components/WorkflowsPage'));
const LeaderboardPage = React.lazy(() => import('./components/LeaderboardPage'));
const ComparisonsPage = React.lazy(() => import('./components/ComparisonsPage'));
const AboutPage = React.lazy(() => import('./components/AboutPage'));
const ProfilePage = React.lazy(() => import('./components/ProfilePage'));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard'));
const ToolDetailPage = React.lazy(() => import('./components/ToolDetailPage'));
const NeuralLabs = React.lazy(() => import('./components/NeuralLabs'));
const MatrixPricing = React.lazy(() => import('./components/MatrixPricing'));
const NotFound = React.lazy(() => import('./components/NotFound'));
const PrivacyPage = React.lazy(() => import('./components/StaticPages').then(m => ({ default: m.PrivacyPage })));
const TermsPage = React.lazy(() => import('./components/StaticPages').then(m => ({ default: m.TermsPage })));
const ContactPage = React.lazy(() => import('./components/StaticPages').then(m => ({ default: m.ContactPage })));
import NeuralBackground from './components/NeuralBackground';
const CompareTools = React.lazy(() => import('./components/CompareTools'));
const ComparisonMatrix = React.lazy(() => import('./components/ComparisonMatrix'));
import NeuralVault from './components/NeuralVault';
import NewsPulse from './components/NewsPulse';
import LivePulse from './components/LivePulse';
import NeuralCursor from './components/NeuralCursor';
import CommandPalette from './components/CommandPalette';
import FPSCounter from './components/FPSCounter';
const CategoryPage = React.lazy(() => import('./components/CategoryPage'));
import ScrollToTop from './components/ScrollToTop';
import { soundService } from './services/soundService';
import { HelmetProvider } from 'react-helmet-async';
import ErrorBoundary from './components/ErrorBoundary';

import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';



function AnimatedRoutes({ 
  showCompare, 
  setShowCompare, 
  compareTools, 
  setCompareTools, 
  isMatrixOpen, 
  setIsMatrixOpen 
}: any) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <React.Suspense fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse" />
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
          </div>
          <p className="mt-6 text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500 animate-pulse font-mono">Synchronizing Neural Matrix...</p>
        </div>
      }>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <HomePage 
                onOpenCompare={() => setShowCompare(true)} 
                compareTools={compareTools} 
                setCompareTools={setCompareTools} 
                isMatrixOpen={isMatrixOpen} 
                setIsMatrixOpen={setIsMatrixOpen} 
              />
            </motion.div>
          } />
          <Route path="/directory" element={
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5 }}>
              <DirectoryPage 
                onOpenCompare={() => setShowCompare(true)} 
                compareTools={compareTools} 
                setCompareTools={setCompareTools} 
                setIsMatrixOpen={setIsMatrixOpen} 
              />
            </motion.div>
          } />
          <Route path="/workflows" element={
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <WorkflowsPage />
            </motion.div>
          } />
          <Route path="/leaderboard" element={
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <LeaderboardPage />
            </motion.div>
          } />
          <Route path="/comparisons" element={
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <ComparisonsPage />
            </motion.div>
          } />
          <Route path="/category/:categoryId" element={
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.4 }}>
              <CategoryPage />
            </motion.div>
          } />
          <Route path="/privacy" element={
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <PrivacyPage />
            </motion.div>
          } />
          <Route path="/terms" element={
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <TermsPage />
            </motion.div>
          } />
          <Route path="/contact" element={
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <ContactPage />
            </motion.div>
          } />
          <Route path="/blog" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <HomePage onOpenCompare={() => setShowCompare(true)} compareTools={compareTools} setCompareTools={setCompareTools} isMatrixOpen={isMatrixOpen} setIsMatrixOpen={setIsMatrixOpen} />
            </motion.div>
          } />
          <Route path="/blog/:slug" element={
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <BlogDetail />
            </motion.div>
          } />
          <Route path="/about" element={
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <AboutPage />
            </motion.div>
          } />
          <Route path="/profile" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ProfilePage />
            </motion.div>
          } />
          <Route path="/admin" element={
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <AdminDashboard />
            </motion.div>
          } />
          <Route path="/tool/:id" element={
            <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
              <ToolDetailPage />
            </motion.div>
          } />
          <Route path="/labs" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <NeuralLabs />
            </motion.div>
          } />
          <Route path="/matrix" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <MatrixPricing />
            </motion.div>
          } />
          <Route path="/compare" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <CompareTools 
                selectedTools={compareTools} 
                onRemove={(id: string) => setCompareTools((prev: any[]) => prev.filter(t => t.id !== id))}
                onClose={() => window.history.back()}
              />
            </motion.div>
          } />
          <Route path="*" element={
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <NotFound />
            </motion.div>
          } />
        </Routes>
      </React.Suspense>
    </AnimatePresence>
  );
}

const NeuralCursorMemo = React.memo(NeuralCursor);
const NeuralVaultMemo = React.memo(NeuralVault);
const NewsPulseMemo = React.memo(NewsPulse);
const NeuralBackgroundMemo = React.memo(NeuralBackground);

function ScrollProgress() {
  const [scrollProgress, setScrollProgress] = React.useState(0);

  React.useEffect(() => {
    let ticking = false;
    const updateScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentProgress = window.scrollY;
          const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (scrollHeight) {
            setScrollProgress(Number((currentProgress / scrollHeight).toFixed(4)) * 100);
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  return (
    <motion.div 
      className="fixed top-0 left-0 right-0 h-0.5 bg-indigo-500 z-[1000] origin-left"
      style={{ scaleX: scrollProgress / 100 }}
    />
  );
}

export default function App() {
  const [compareTools, setCompareTools] = React.useState<any[]>([]);
  const [showCompare, setShowCompare] = React.useState(false);
  const [isMatrixOpen, setIsMatrixOpen] = React.useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = React.useState(false);

  // Global Scroll Reset and Dynamic Tab Title Update on Navigation
  const ScrollReset = () => {
    const { pathname, state } = useLocation();
    React.useLayoutEffect(() => {
      // Dynamic document title updates based on current pathname
      let pageTitle = "SmartAIFix | World's Largest Global AI Directory";
      const routeNames: Record<string, string> = {
        '/': "SmartAIFix | World's Largest Global AI Directory & Neural Matrix",
        '/directory': "Directory | Discover 500k+ AI Protocols - SmartAIFix",
        '/workflows': "Workflows | Multi-Agent Productivity Blueprints - SmartAIFix",
        '/leaderboard': "Leaderboard | Top Rated & Trending AI Matrix - SmartAIFix",
        '/comparisons': "Comparisons | Side-by-Side Neural Battle - SmartAIFix",
        '/about': "About Nexus | Our Mission & Neural Lab - SmartAIFix",
        '/profile': "Neural Vault | Your Favorites & Profile - SmartAIFix",
        '/admin': "Admin Matrix | Terminal Controls - SmartAIFix",
        '/labs': "Advanced Neural Labs | AI Code Health Repairs - SmartAIFix",
        '/matrix': "Matrix Pricing | Affordable AI Ecosystem - SmartAIFix",
        '/privacy': "Privacy Policy | SmartAIFix Secure Data",
        '/terms': "Terms of Service | SmartAIFix Workspace Protocols",
        '/contact': "Get in Touch | Human-Matrix Operations - SmartAIFix"
      };

      if (pathname.startsWith('/tool/')) {
        pageTitle = `AI Protocol Detail | SmartAIFix`;
      } else if (pathname.startsWith('/category/')) {
        const cat = pathname.split('/').pop() || '';
        const cleanCat = cat.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        pageTitle = `${cleanCat} Tools | SmartAIFix`;
      } else if (routeNames[pathname]) {
        pageTitle = routeNames[pathname];
      }
      
      document.title = pageTitle;

      // If we're navigating to directory with a search state, don't force top scroll
      // as DirectoryPage will handle scrolling to results
      if (pathname === '/directory' && state?.q) {
        return;
      }
      window.scrollTo(0, 0);
    }, [pathname, state]);
    return null;
  };

  // Global Command Palette Shortcut (Cmd+K)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
        soundService.playSelect();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const removeFromCompare = (id: string) => {
    setCompareTools(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider>
          <AuthProvider>
            <LanguageProvider>
            <Router>
              <ScrollReset />
              <div className="min-h-screen flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
                <NeuralCursorMemo />
                <FPSCounter />
                <ScrollProgress />
                <NeuralVaultMemo />
                <CommandPalette 
                  isOpen={isCommandPaletteOpen}
                  onClose={() => setIsCommandPaletteOpen(false)}
                />
                <ScrollToTop />
                <NewsPulseMemo />
                <NeuralBackgroundMemo />
                <AnimatePresence>
                  {isMatrixOpen && (
                    <ComparisonMatrix 
                      tools={compareTools}
                      onClose={() => setIsMatrixOpen(false)}
                      onRemove={removeFromCompare}
                    />
                  )}
                </AnimatePresence>
                <Navbar />
                <OracleCharacter />
                <AnimatePresence>
                  {showCompare && (
                    <div className="fixed inset-0 z-[200]">
                      <CompareTools 
                        selectedTools={compareTools} 
                        onRemove={(id) => setCompareTools(prev => prev.filter(t => t.id !== id))}
                        onClose={() => setShowCompare(false)}
                      />
                    </div>
                  )}
                </AnimatePresence>
                <AnimatedRoutes 
                  showCompare={showCompare}
                  setShowCompare={setShowCompare}
                  compareTools={compareTools}
                  setCompareTools={setCompareTools}
                  isMatrixOpen={isMatrixOpen}
                  setIsMatrixOpen={setIsMatrixOpen}
                />
                <Footer />
              </div>
            </Router>
          </LanguageProvider>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  </ErrorBoundary>
  );
}
