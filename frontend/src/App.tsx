import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { JobScanner } from './components/JobScanner';
import { CompanyVerifier } from './components/CompanyVerifier';
import { ScanHistory } from './components/ScanHistory';
import { AdminDashboard } from './components/AdminDashboard';
import { ProfilePage } from './components/ProfilePage';
import { AuthModal } from './components/AuthModal';
import type { UserProfile } from './types';

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('hireshield_user');
    if (saved) {
      setUser(JSON.parse(saved));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('hireshield_token');
    localStorage.removeItem('hireshield_user');
    setUser(null);
  };

  return (
    <div className="relative min-h-screen bg-[#040711] text-slate-100 overflow-x-hidden">
      {/* V57 Ambient Frosted Mesh Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 h-[460px] w-[460px] rounded-full bg-cyan-500/15 blur-[130px]" />
        <div className="absolute top-1/3 -right-24 h-[420px] w-[420px] rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/3 h-[400px] w-[400px] rounded-full bg-purple-600/15 blur-[130px]" />
      </div>

      <div className="relative z-10">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={user}
          onOpenAuth={() => setShowAuth(true)}
          onLogout={handleLogout}
        />

        <main className="mx-auto max-w-7xl px-4 py-8">
          {activeTab === 'scanner' && <JobScanner />}
          {activeTab === 'verify' && <CompanyVerifier />}
          {activeTab === 'history' && <ScanHistory />}
          {activeTab === 'dashboard' && <AdminDashboard />}
          {activeTab === 'profile' && (
            <ProfilePage
              user={user}
              onUserUpdated={(updated) => setUser(updated)}
              onOpenAuth={() => setShowAuth(true)}
            />
          )}
        </main>
      </div>

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={(u) => setUser(u)}
        />
      )}
    </div>
  );
}

export default App;