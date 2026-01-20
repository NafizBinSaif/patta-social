
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, MessageSquare, Target, Wallet, User, LogOut, Coins, PlusSquare, X, Send } from 'lucide-react';
import { useApp } from '../store';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout, createPost } = useApp();
  const location = useLocation();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [postContent, setPostContent] = useState('');

  const navItems = [
    { icon: <Home size={20} />, label: 'Feed', path: '/' },
    { icon: <MessageSquare size={20} />, label: 'Messages', path: '/messages' },
    { icon: <Target size={20} />, label: 'Quests', path: '/quests' },
    { icon: <Wallet size={20} />, label: 'Wallet', path: '/wallet' },
    { icon: <User size={20} />, label: 'Profile', path: '/profile' },
  ];

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (postContent.trim()) {
      createPost(postContent);
      setPostContent('');
      setShowCreateModal(false);
    }
  };

  if (!currentUser) return <div className="h-full">{children}</div>;

  return (
    <div className="h-screen h-[100dvh] overflow-hidden flex flex-col md:flex-row bg-background max-w-6xl mx-auto border-x border-border/20 shadow-2xl relative">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border p-6 sticky top-0 h-full overflow-y-auto">
        <div className="flex items-center space-x-2 mb-10">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xl font-mono">P</div>
          <h1 className="text-2xl font-bold text-foreground">Patta</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                location.pathname === item.path 
                  ? 'bg-primary text-white shadow-md scale-105' 
                  : 'text-muted-foreground hover:bg-muted/10'
              }`}
            >
              {item.icon}
              <span className="font-semibold">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-border">
          <div className="bg-accent/10 p-4 rounded-xl mb-4 flex items-center justify-between border border-accent/20">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider font-bold text-accent">Balance</span>
              <span className="text-xl font-mono font-bold text-foreground">{currentUser.pattaBalance}</span>
            </div>
            <Coins className="text-accent animate-pulse" />
          </div>
          
          <button 
            onClick={logout}
            className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-semibold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top bar - Mobile (Fixed) */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-background/80 backdrop-blur-md z-30 sticky top-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg font-mono">P</div>
            <span className="font-bold text-lg">Patta</span>
          </div>
          <div className="flex items-center space-x-3">
             <div className="bg-accent/10 px-3 py-1 rounded-full border border-accent/20 flex items-center space-x-1">
                <span className="text-sm font-mono font-bold">{currentUser.pattaBalance}</span>
                <Coins size={14} className="text-accent" />
             </div>
             <img src={currentUser.avatar} className="w-8 h-8 rounded-full border border-primary/30" alt="" />
          </div>
        </header>

        {/* Dynamic Header based on route - Desktop only */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-border bg-background/50 backdrop-blur-sm z-20">
           <h2 className="text-xl font-bold capitalize">
             {location.pathname === '/' ? 'Home Feed' : location.pathname.replace('/', '')}
           </h2>
           <div className="flex items-center space-x-4">
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="relative px-4 py-2 bg-card rounded-lg flex items-center space-x-2 text-sm font-bold border border-border"
                >
                  <PlusSquare size={16} className="text-primary" />
                  <span>Create Post</span>
                </button>
              </div>
           </div>
        </header>

        {/* Content Scrolling Region */}
        <div className="flex-1 overflow-y-auto scroll-smooth pb-4">
          {children}
        </div>

        {/* Mobile Floating Action Button (Outside of Nav) */}
        <button 
          onClick={() => setShowCreateModal(true)}
          className="md:hidden fixed bottom-24 right-6 p-3.5 bg-primary text-white rounded-full shadow-2xl shadow-primary/40 active:scale-90 transition-all z-40 ring-4 ring-background"
          aria-label="Create Post"
        >
          <PlusSquare size={22} />
        </button>

        {/* Bottom Nav - Mobile (Fixed) */}
        <nav className="md:hidden flex items-center justify-around p-3 border-t border-border bg-background/95 backdrop-blur-md z-30 sticky bottom-0">
          {navItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={`p-2 rounded-xl transition-all ${
                location.pathname === item.path 
                  ? 'bg-primary text-white shadow-sm' 
                  : 'text-muted-foreground'
              }`}
            >
              {item.icon}
            </Link>
          ))}
        </nav>
      </main>

      {/* Create Post Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className="bg-card w-full max-w-xl rounded-2xl p-6 border-2 border-primary shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">New Post</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-muted hover:text-foreground transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handlePostSubmit} className="space-y-4">
              <textarea 
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                autoFocus
                placeholder="Share your thoughts with the economy..."
                className="w-full bg-background border border-border rounded-xl p-4 min-h-[150px] text-lg outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              />
              
              <div className="flex justify-end pt-2">
                <button 
                  type="submit"
                  disabled={!postContent.trim()}
                  className="bg-primary text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all flex items-center space-x-2"
                >
                  <span>Publish Reflection</span>
                  <Send size={18} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
