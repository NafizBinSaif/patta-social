
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../store';
import { Search, Send, Coins, Info, User as UserIcon, MessageSquare, ChevronLeft } from 'lucide-react';
import { MESSAGE_COST } from '../constants';
import { format } from 'date-fns';

export const Messaging: React.FC = () => {
  const { conversations, messages, sendMessage, currentUser } = useApp();
  // On mobile, we start with no active conversation to show the list first
  const [activeConv, setActiveConv] = useState('');
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentChat = conversations.find(c => c.id === activeConv);

  const filteredMessages = messages.filter(m => {
    if (!currentChat || !currentUser) return false;
    return (
      (m.senderId === currentUser.id && m.receiverId === currentChat.participantId) ||
      (m.senderId === currentChat.participantId && m.receiverId === currentUser.id)
    );
  }).sort((a, b) => a.createdAt - b.createdAt);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeConv) {
      scrollToBottom();
    }
  }, [filteredMessages, activeConv]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim() && currentChat) {
      const success = sendMessage(currentChat.participantId, messageText);
      if (success) {
        setMessageText('');
      } else {
        alert('Insufficient Patta balance!');
      }
    }
  };

  return (
    <div className="flex h-full overflow-hidden bg-background">
      {/* Sidebar - Chat List */}
      <div className={`w-full md:w-80 border-r border-border h-full flex flex-col bg-card/30 ${activeConv ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-border bg-card/50">
          <h2 className="text-xl font-bold mb-4 hidden md:block">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <input 
              type="text" 
              placeholder="Search chats..."
              className="w-full bg-background border border-border rounded-full pl-10 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-10 text-center">
              <UserIcon className="mx-auto text-muted mb-2" size={32} />
              <p className="text-xs text-muted font-bold uppercase">No conversations</p>
            </div>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => setActiveConv(conv.id)}
                className={`w-full p-4 flex items-center space-x-3 border-b border-border/50 hover:bg-muted/10 transition-colors ${activeConv === conv.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''}`}
              >
                <div className="relative">
                  <img src={conv.participantAvatar} className="w-12 h-12 rounded-full border border-border" alt="" />
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-secondary border-2 border-background rounded-full"></div>
                </div>
                <div className="flex-1 text-left overflow-hidden">
                  <div className="flex justify-between items-center mb-0.5">
                    <h4 className="font-bold text-foreground truncate">{conv.participantName}</h4>
                    {conv.lastTimestamp && (
                      <span className="text-[10px] text-muted font-mono">{format(conv.lastTimestamp, 'HH:mm')}</span>
                    )}
                  </div>
                  <p className="text-xs text-muted truncate">{conv.lastMessage || 'Start a conversation'}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex-col h-full bg-background relative ${activeConv ? 'flex' : 'hidden md:flex'}`}>
        {currentChat ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-card/30 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center space-x-3">
                {/* Back button only visible on mobile */}
                <button 
                  onClick={() => setActiveConv('')}
                  className="md:hidden p-1 -ml-1 hover:bg-muted/20 rounded-full transition-colors"
                >
                  <ChevronLeft size={24} />
                </button>
                <img src={currentChat.participantAvatar} className="w-10 h-10 rounded-full border border-border" alt="" />
                <div>
                  <h4 className="font-bold text-sm md:text-base leading-tight">{currentChat.participantName}</h4>
                  <p className="text-[10px] text-secondary font-bold uppercase tracking-wider">Online</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="bg-accent/10 px-3 py-1 rounded-full border border-accent/20 flex items-center space-x-1.5 shadow-sm">
                  <span className="text-[10px] md:text-xs font-bold text-accent whitespace-nowrap">{MESSAGE_COST} PTA / msg</span>
                  <Coins size={14} className="text-accent" />
                </div>
              </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-background/50">
              <div className="flex justify-center mb-6">
                <div className="bg-card/50 px-4 py-2 rounded-lg border border-border/50 text-center max-w-[280px]">
                   <p className="text-[10px] font-bold text-muted uppercase tracking-widest leading-relaxed">
                     Messages transfer {MESSAGE_COST} PTA from sender to recipient
                   </p>
                </div>
              </div>
              
              {filteredMessages.map((msg) => {
                const isMe = msg.senderId === currentUser?.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                    <div className={`max-w-[85%] md:max-w-[70%] group`}>
                      <div className={`p-3 rounded-2xl shadow-sm relative ${
                        isMe 
                          ? 'bg-primary text-white rounded-tr-none' 
                          : 'bg-card text-foreground border border-border rounded-tl-none'
                      }`}>
                        <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                      </div>
                      <div className={`flex items-center mt-1 space-x-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <p className="text-[10px] text-muted font-mono">
                          {format(msg.createdAt, 'HH:mm')}
                        </p>
                        <span className="text-[9px] font-bold uppercase tracking-tighter text-muted/60">
                          {isMe ? '• Sent 1 PTA' : '• Recv 1 PTA'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border bg-card/10 backdrop-blur-sm">
              <div className="mb-2 flex items-center justify-between px-2">
                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] font-bold text-muted uppercase">Wallet:</span>
                  <span className="text-[10px] font-mono font-bold text-primary">{currentUser?.pattaBalance} PTA</span>
                </div>
                {currentUser && currentUser.pattaBalance < MESSAGE_COST && (
                  <span className="text-[10px] font-bold text-destructive uppercase flex items-center space-x-1 animate-pulse">
                    <Info size={10} />
                    <span>Insufficient Funds</span>
                  </span>
                )}
              </div>
              <form onSubmit={handleSend} className="flex space-x-2">
                <input 
                  type="text" 
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={currentUser && currentUser.pattaBalance < MESSAGE_COST ? "Need more Patta..." : "Type message..."}
                  disabled={currentUser && currentUser.pattaBalance < MESSAGE_COST}
                  className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none disabled:opacity-50 transition-all shadow-inner"
                />
                <button 
                  type="submit"
                  disabled={!messageText.trim() || (currentUser?.pattaBalance || 0) < MESSAGE_COST}
                  className="bg-primary text-white p-3 md:px-6 md:py-3 rounded-xl font-bold shadow-lg hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center space-x-2 transition-all active:scale-95"
                >
                  <Send size={18} />
                  <span className="hidden md:inline">Send</span>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center bg-card/5">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 border border-primary/20 shadow-inner">
              <MessageSquare size={40} className="text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Direct Economic Messaging</h3>
            <p className="text-muted text-sm max-w-sm leading-relaxed">
              Every thought shared has a cost and a reward. Sending a message transfers 1 Patta from your balance to theirs. Engage with intention.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
