
import React, { useState } from 'react';
import { useApp } from '../store';
import { PostCard } from '../components/PostCard';
import { Send } from 'lucide-react';

export const Feed: React.FC = () => {
  const { posts, createPost, currentUser } = useApp();
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      createPost(content);
      setContent('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8">
      {/* Create Post Section - Text Optimized */}
      <div className="bg-card border-2 border-border rounded-2xl p-6 mb-10 shadow-sm transition-all focus-within:border-primary/50">
        <div className="flex space-x-4">
          <img src={currentUser?.avatar} className="w-12 h-12 rounded-full border border-border" alt="" />
          <form onSubmit={handleSubmit} className="flex-1">
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What are you thinking? Your words are worth Patta..."
              className="w-full bg-transparent border-none focus:ring-0 text-foreground resize-none text-xl min-h-[120px] outline-none placeholder:text-muted/60"
            />
            <div className="flex items-center justify-end pt-4 border-t border-border/40">
              <button 
                type="submit"
                disabled={!content.trim()}
                className="bg-primary text-white px-8 py-2 rounded-full font-bold shadow-lg shadow-primary/20 hover:scale-105 disabled:opacity-50 disabled:scale-100 transition-all flex items-center space-x-2"
              >
                <span>Post</span>
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Feed List */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
            <p className="text-muted text-lg font-medium">The economy is quiet. Be the first to add value!</p>
          </div>
        ) : (
          posts.map(post => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};
