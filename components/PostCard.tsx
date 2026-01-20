
import React, { useState } from 'react';
import { Post } from '../types';
import { useApp } from '../store';
import { Heart, MessageSquare, DollarSign, Share2, Send, X, MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { sendTip, addComment, likePost, conversations, comments, currentUser } = useApp();
  const [showTipModal, setShowTipModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [tipAmount, setTipAmount] = useState(10);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const postComments = comments.filter(c => c.postId === post.id);

  const handleTip = () => {
    if (sendTip(post.id, tipAmount)) {
      setShowTipModal(false);
    } else {
      alert('Insufficient Patta balance!');
    }
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      addComment(post.id, commentText);
      setCommentText('');
    }
  };

  const handleInternalShare = (participantName: string) => {
    alert(`Post shared with ${participantName} internally!`);
    setShowShareModal(false);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-5 mb-4 shadow-sm transition-all hover:border-primary/30">
      <div className="flex items-center space-x-3 mb-4">
        <img src={post.user.avatar} className="w-10 h-10 rounded-full bg-background border border-border" alt="" />
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <h4 className="font-bold text-foreground hover:underline cursor-pointer">{post.user.displayName}</h4>
            <span className="text-xs text-muted">@{post.user.username}</span>
          </div>
          <p className="text-[10px] text-muted font-mono">{formatDistanceToNow(post.createdAt)} ago</p>
        </div>
      </div>
      
      <p className="text-foreground mb-4 whitespace-pre-wrap leading-relaxed text-lg">
        {post.content}
      </p>
      
      <div className="flex items-center justify-between pt-3 border-t border-border/40 mt-2">
        <button 
          onClick={() => likePost(post.id)}
          className={`flex items-center space-x-1 transition-colors ${post.isLiked ? 'text-primary' : 'text-muted hover:text-primary'}`}
        >
          <Heart size={18} fill={post.isLiked ? "currentColor" : "none"} />
          <span className="text-sm font-bold">{post.likesCount}</span>
        </button>
        
        <button 
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center space-x-1 transition-colors ${showComments ? 'text-secondary' : 'text-muted hover:text-secondary'}`}
        >
          <MessageSquare size={18} />
          <span className="text-sm font-bold">{post.commentsCount}</span>
        </button>
        
        <button 
          onClick={() => setShowTipModal(true)}
          className="flex items-center space-x-1 text-accent hover:scale-105 transition-transform"
        >
          <DollarSign size={18} />
          <span className="text-sm font-bold">{post.tipsReceived} PTA</span>
        </button>
        
        <button 
          onClick={() => setShowShareModal(true)}
          className="flex items-center space-x-1 text-muted hover:text-primary transition-colors"
        >
          <Share2 size={18} />
        </button>
      </div>

      {/* Dropdown Comments Section with Animation */}
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${showComments ? 'max-h-[1000px] opacity-100 mt-4 pt-4 border-t border-border' : 'max-h-0 opacity-0'}`}>
        <div className="space-y-4 mb-6">
          {postComments.length === 0 ? (
            <div className="text-center py-4 bg-background/30 rounded-lg">
              <p className="text-xs text-muted italic">No reflections yet. Be the first to add value.</p>
            </div>
          ) : (
            postComments.map(comment => (
              <div key={comment.id} className="flex space-x-3 group">
                <img src={comment.avatar} className="w-8 h-8 rounded-full border border-border" alt="" />
                <div className="flex-1 bg-background/50 rounded-2xl p-3 border border-border/30 group-hover:border-primary/20 transition-all">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-foreground">@{comment.username}</span>
                    <span className="text-[10px] text-muted">{formatDistanceToNow(comment.createdAt)}</span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{comment.content}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleComment} className="flex space-x-2">
          <img src={currentUser?.avatar} className="w-8 h-8 rounded-full border border-border" alt="" />
          <div className="flex-1 flex space-x-2">
            <input 
              type="text" 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Join the discussion..."
              className="flex-1 bg-background border border-border rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
            />
            <button 
              type="submit"
              disabled={!commentText.trim()}
              className="bg-primary text-white text-xs px-4 py-2 rounded-xl font-bold hover:bg-primary/90 disabled:opacity-50 flex items-center space-x-2"
            >
              <span>Reply</span>
              <Send size={14} />
            </button>
          </div>
        </form>
      </div>

      {/* Tip Modal */}
      {showTipModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-card w-full max-w-sm rounded-2xl p-6 border-2 border-primary shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-foreground">Tip Creator</h3>
              <button onClick={() => setShowTipModal(false)} className="text-muted hover:text-foreground">
                <X size={20} />
              </button>
            </div>
            
            <p className="text-sm text-muted mb-4 text-center">Support {post.user.displayName}'s contribution to the economy.</p>
            
            <div className="grid grid-cols-4 gap-2 mb-6">
              {[5, 10, 25, 50].map(amt => (
                <button 
                  key={amt}
                  onClick={() => setTipAmount(amt)}
                  className={`py-2 rounded-lg font-mono font-bold border transition-all ${tipAmount === amt ? 'bg-primary text-white border-primary' : 'bg-background border-border text-foreground'}`}
                >
                  {amt}
                </button>
              ))}
            </div>
            
            <button 
              onClick={handleTip}
              className="w-full py-3 bg-accent text-white rounded-xl font-bold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20"
            >
              Confirm {tipAmount} PTA Tip
            </button>
          </div>
        </div>
      )}

      {/* Internal Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-card w-full max-w-sm rounded-2xl p-6 border-2 border-border shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Share with Network</h3>
              <button onClick={() => setShowShareModal(false)} className="text-muted hover:text-foreground">
                <X size={20} />
              </button>
            </div>
            <p className="text-xs text-muted mb-4">Send this post as a direct message to your connections.</p>
            
            <div className="max-h-60 overflow-y-auto space-y-2 mb-6">
              {conversations.map(conv => (
                <button 
                  key={conv.id}
                  onClick={() => handleInternalShare(conv.participantName)}
                  className="w-full flex items-center space-x-3 p-3 rounded-xl border border-border hover:bg-primary/5 hover:border-primary/30 transition-all text-left"
                >
                  <img src={conv.participantAvatar} className="w-8 h-8 rounded-full" alt="" />
                  <span className="font-bold flex-1">{conv.participantName}</span>
                  <Send size={14} className="text-primary" />
                </button>
              ))}
              {conversations.length === 0 && (
                <p className="text-center py-4 text-sm text-muted">No connections found to share with.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
