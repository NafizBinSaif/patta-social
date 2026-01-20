
import React from 'react';
import { useApp } from '../store';
import { PostCard } from '../components/PostCard';
import { Settings, Calendar, Link as LinkIcon, MapPin, Grid, Heart, Layers } from 'lucide-react';
import { format } from 'date-fns';

export const Profile: React.FC = () => {
  const { currentUser, posts } = useApp();

  if (!currentUser) return null;

  const userPosts = posts.filter(p => p.userId === currentUser.id);

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Header / Banner - Text based focus */}
      <div className="h-48 bg-gradient-to-r from-primary/20 via-accent/10 to-secondary/20 relative border-b border-border/30">
        <div className="absolute -bottom-16 left-8">
          <img 
            src={currentUser.avatar} 
            className="w-32 h-32 rounded-3xl border-4 border-background shadow-2xl bg-card" 
            alt={currentUser.displayName} 
          />
        </div>
      </div>

      <div className="px-8 pt-20 pb-8 border-b border-border bg-card/20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground tracking-tight">{currentUser.displayName}</h1>
            <p className="text-primary font-mono font-bold">@{currentUser.username}</p>
          </div>
          <button className="px-6 py-2 border-2 border-border rounded-xl font-bold hover:bg-muted/10 transition-all flex items-center space-x-2 text-sm">
            <Settings size={18} />
            <span>Manage Profile</span>
          </button>
        </div>

        <p className="text-foreground max-w-2xl mb-8 text-xl leading-relaxed italic border-l-4 border-primary/30 pl-6">
          "{currentUser.bio}"
        </p>

        <div className="flex flex-wrap gap-6 text-sm text-muted mb-10">
          <div className="flex items-center space-x-2 bg-muted/10 px-3 py-1.5 rounded-lg border border-border/50">
            <MapPin size={16} />
            <span>Earth, Web3 Network</span>
          </div>
          <div className="flex items-center space-x-2 bg-muted/10 px-3 py-1.5 rounded-lg border border-border/50">
            <LinkIcon size={16} />
            <a href="#" className="text-primary hover:underline">patta.social/{currentUser.username}</a>
          </div>
          <div className="flex items-center space-x-2 bg-muted/10 px-3 py-1.5 rounded-lg border border-border/50">
            <Calendar size={16} />
            <span>Member since {format(currentUser.createdAt, 'MMMM yyyy')}</span>
          </div>
        </div>

        <div className="flex space-x-12">
          <div className="flex flex-col items-center">
            <span className="text-2xl font-mono font-bold text-foreground">{currentUser.followingCount}</span>
            <span className="text-[10px] text-muted uppercase font-bold tracking-widest">Following</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-mono font-bold text-foreground">{currentUser.followersCount}</span>
            <span className="text-[10px] text-muted uppercase font-bold tracking-widest">Followers</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-mono font-bold text-foreground">{userPosts.length}</span>
            <span className="text-[10px] text-muted uppercase font-bold tracking-widest">Reflections</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <button className="flex-1 py-4 border-b-2 border-primary text-primary font-bold flex items-center justify-center space-x-2">
          <Grid size={18} />
          <span>My Posts</span>
        </button>
        <button className="flex-1 py-4 text-muted font-bold flex items-center justify-center space-x-2 hover:bg-muted/5 transition-colors">
          <Heart size={18} />
          <span>Appreciation</span>
        </button>
      </div>

      <div className="p-4 md:p-8 max-w-2xl mx-auto">
        {userPosts.length === 0 ? (
          <div className="text-center py-20 text-muted italic border-2 border-dashed border-border rounded-2xl">
            "Your page is a canvas of thoughts waiting to be filled."
          </div>
        ) : (
          userPosts.map(post => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};
