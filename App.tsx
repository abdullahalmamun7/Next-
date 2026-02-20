
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Feed from './pages/Feed';
import Login from './pages/Login';
import Register from './pages/Register';
import Messages from './pages/Messages';
import Friends from './pages/Friends';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Reels from './pages/Reels';
import { UserProfile } from './types';

interface AuthContextType {
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('next_media_user');
    return saved ? JSON.parse(saved) : null;
  });

  const logout = () => {
    localStorage.removeItem('next_media_user');
    setCurrentUser(null);
  };

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('next_media_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  return (
    <AuthContext.Provider value={{ currentUser, setCurrentUser, logout }}>
      <HashRouter>
        <div className="min-h-screen bg-[#f0f2f5] flex flex-col">
          {currentUser && <Navbar />}
          <div className="flex flex-1 pt-14 max-w-[1920px] mx-auto w-full">
            {currentUser && <Sidebar />}
            <main className={`flex-1 overflow-y-auto ${currentUser ? 'p-0 md:p-4' : ''}`}>
              <Routes>
                <Route path="/" element={currentUser ? <Feed /> : <Navigate to="/login" />} />
                <Route path="/login" element={!currentUser ? <Login /> : <Navigate to="/" />} />
                <Route path="/register" element={!currentUser ? <Register /> : <Navigate to="/" />} />
                <Route path="/messages" element={currentUser ? <Messages /> : <Navigate to="/login" />} />
                <Route path="/friends" element={currentUser ? <Friends /> : <Navigate to="/login" />} />
                <Route path="/profile/:username" element={currentUser ? <Profile /> : <Navigate to="/login" />} />
                <Route path="/reels" element={currentUser ? <Reels /> : <Navigate to="/login" />} />
                <Route path="/settings" element={currentUser ? <Settings /> : <Navigate to="/login" />} />
              </Routes>
            </main>
          </div>
        </div>
      </HashRouter>
    </AuthContext.Provider>
  );
};

export default App;
