import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { lazy, Suspense } from 'react';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import Scene3D from './components/Scene3D';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Reviews = lazy(() => import('./pages/Reviews'));

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, filter: 'blur(20px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, filter: 'blur(20px)' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><Suspense fallback={null}><Home /></Suspense></PageWrapper>} />
        <Route path="/about" element={<PageWrapper><Suspense fallback={null}><About /></Suspense></PageWrapper>} />
        <Route path="/pricing" element={<PageWrapper><Suspense fallback={null}><Pricing /></Suspense></PageWrapper>} />
        <Route path="/reviews" element={<PageWrapper><Suspense fallback={null}><Reviews /></Suspense></PageWrapper>} />
        <Route path="*" element={<PageWrapper><Suspense fallback={null}><Home /></Suspense></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen overflow-x-hidden">
        <Scene3D />
        <div className="noise-overlay" />
        {/* Blurry background orbs */}
        <div className="blur-orb blur-orb-blue" style={{ width: 600, height: 600, top: '-10%', right: '-5%' }} />
        <div className="blur-orb blur-orb-silver" style={{ width: 500, height: 500, bottom: '10%', left: '-10%' }} />
        <div className="blur-orb blur-orb-blue" style={{ width: 400, height: 400, top: '40%', left: '50%', opacity: 0.15 }} />

        <Nav />
        <main className="relative z-10">
          <AnimatedRoutes />
        </main>
        <Footer />
        <Chatbot />
      </div>
    </BrowserRouter>
  );
}
