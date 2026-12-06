import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import MobileBottomNav from './components/common/MobileBottomNav';
import SaathiAIAssistant from './components/ai/SaathiAIAssistant';
import AppRoutes from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-ivory text-graphite font-sans selection:bg-forest/15 selection:text-forest pb-16 md:pb-0">
          <Header />
          <main className="flex-1">
            <AppRoutes />
          </main>
          <Footer />
          <MobileBottomNav />
          <SaathiAIAssistant />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
