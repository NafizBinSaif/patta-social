
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  User, Post, Comment, Message, Transaction,
  TransactionType, TransactionSource, UserQuest, UserAchievement,
  Conversation, Quest, Achievement
} from './types';
import { supabase } from './src/lib/supabase';
import { MESSAGE_COST } from './constants';

interface LoginResult {
  success: boolean;
  message?: string;
}

interface AppContextType {
  currentUser: User | null;
  posts: Post[];
  comments: Comment[];
  messages: Message[];
  transactions: Transaction[];
  userQuests: UserQuest[];
  userAchievements: UserAchievement[];
  conversations: Conversation[];
  loading: boolean;

  login: (email: string, password: string) => Promise<LoginResult>;
  signup: (email: string, password: string, username: string) => Promise<LoginResult>;
  logout: () => void;
  createPost: (content: string) => void;
  sendTip: (postId: string, amount: number) => Promise<boolean>;
  sendPattaDirect: (recipientUsername: string, amount: number) => Promise<{ success: boolean, message: string }>;
  sendMessage: (receiverId: string, content: string) => Promise<boolean>;
  receiveMessageSimulation: (senderId: string, senderName: string, content: string) => void;
  addComment: (postId: string, content: string) => void;
  likePost: (postId: string) => void;
  toggleFollow: (userId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [userQuests, setUserQuests] = useState<UserQuest[]>([]);
  const [questsList, setQuestsList] = useState<Quest[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper to check and unlock quests/achievements
  // Helper to check and unlock quests/achievements
  const checkGamification = async (userId: string, action: 'post' | 'tip' | 'comment' | 'login' | 'tip_amount' | 'post_count' | 'comment_count' | 'balance_hold', value: number = 1) => {
    let currentQuests = questsList;
    if (currentQuests.length === 0) {
      const { data } = await supabase.from('quests').select('*');
      if (data) {
        currentQuests = data.map((q: any) => ({
          id: q.id,
          title: q.title,
          description: q.description,
          reward: q.reward,
          requirementType: q.requirement_type,
          requirementValue: q.requirement_value
        }));
        setQuestsList(currentQuests);
      }
    }

    // Map high-level actions to specific requirement types
    // e.g. 'tip' action might trigger 'tip' (count) AND 'tip_amount' (value)
    const triggeredTypes = [action];

    // Derived mapping: if I do 'tip', I also do 'tip_amount' check
    if (action === 'tip') triggeredTypes.push('tip_amount');
    if (action === 'post') triggeredTypes.push('post_count');
    if (action === 'comment') triggeredTypes.push('comment_count');

    // Filter quests that match any triggered type
    const relevantQuests = currentQuests.filter(q => triggeredTypes.includes(q.requirementType as any));

    for (const quest of relevantQuests) {
      const { data: existing } = await supabase.from('user_quests').select('*').eq('user_id', userId).eq('quest_id', quest.id).single();

      if (existing && existing.completed) continue;

      const currentProgress = existing ? existing.progress : 0;
      let newProgress = currentProgress;

      // Logic depends on type
      if (quest.requirementType === 'tip_amount') {
        // If the loop iteration is for 'tip_amount' quest, we add the value (patta amount)
        // Ensure we only add value if the TRIGGERED action was actually strictly related
        if (action === 'tip') {
          // For 'tip', the value passed to function is the amount
          newProgress += value;
        }
      } else if (quest.requirementType === 'balance_hold') {
        // Check current balance
        const { data: u } = await supabase.from('profiles').select('patta_balance').eq('id', userId).single();
        if (u) newProgress = u.patta_balance;
      } else {
        // Default: increment by 1 for counts (post, comment, login)
        // NOTE: If we want 'post_count' to track total posts, we increment. 
        // If 'post' action is fired, value implies 1 post.
        if (['post', 'comment', 'login', 'tip'].includes(action)) {
          newProgress += 1;
        }
      }

      const isCompleted = newProgress >= quest.requirementValue;

      if (existing) {
        // Only update if progress increased or completed
        if (newProgress > currentProgress || isCompleted) {
          await supabase.from('user_quests').update({
            progress: newProgress,
            completed: isCompleted,
            completed_at: isCompleted ? new Date().toISOString() : null
          }).eq('id', existing.id);
        }
      } else {
        await supabase.from('user_quests').insert({
          user_id: userId,
          quest_id: quest.id,
          progress: newProgress,
          completed: isCompleted,
          completed_at: isCompleted ? new Date().toISOString() : null
        });
      }

      if (isCompleted) {
        await supabase.from('transactions').insert({
          user_id: userId,
          amount: quest.reward,
          type: 'EARNED',
          source: 'QUEST',
          description: `Completed quest: ${quest.title}`
        });
        const { data: u } = await supabase.from('profiles').select('patta_balance').eq('id', userId).single();
        if (u) {
          await supabase.from('profiles').update({ patta_balance: u.patta_balance + quest.reward }).eq('id', userId);
        }
      }
    }
  };

  const fetchData = useCallback(async (userId: string) => {
    setLoading(true);

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (profile) {
      setCurrentUser({
        id: profile.id,
        username: profile.username,
        displayName: profile.display_name || profile.username,
        email: 'private',
        avatar: profile.avatar || '',
        pattaBalance: profile.patta_balance,
        bio: profile.bio || '',
        followersCount: profile.followers_count,
        followingCount: profile.following_count,
        createdAt: new Date(profile.created_at).getTime()
      });
    }

    const { data: qData } = await supabase.from('quests').select('*');
    if (qData) {
      setQuestsList(qData.map((q: any) => ({
        id: q.id,
        title: q.title,
        description: q.description,
        reward: q.reward,
        requirementType: q.requirement_type,
        requirementValue: q.requirement_value
      })));
    }

    const { data: uqData } = await supabase.from('user_quests').select('*').eq('user_id', userId);
    if (uqData) {
      setUserQuests(uqData.map((uq: any) => ({
        questId: uq.quest_id,
        progress: uq.progress,
        completed: uq.completed,
        completedAt: uq.completed_at ? new Date(uq.completed_at).getTime() : undefined
      })));
    }

    const { data: postsData } = await supabase
      .from('posts')
      .select('*, user:profiles(username, display_name, avatar)')
      .order('created_at', { ascending: false });

    if (postsData) {
      // We also need to know if I liked these posts
      const { data: myLikes } = await supabase.from('likes').select('post_id').eq('user_id', userId);
      const likedPostIds = new Set(myLikes?.map((l: any) => l.post_id));

      setPosts(postsData.map((p: any) => ({
        id: p.id,
        userId: p.user_id,
        user: {
          username: p.user?.username || 'unknown',
          displayName: p.user?.display_name || 'Unknown',
          avatar: p.user?.avatar || ''
        },
        content: p.content,
        tipsReceived: p.tips_received,
        commentsCount: p.comments_count,
        likesCount: p.likes_count,
        isLiked: likedPostIds.has(p.id),
        createdAt: new Date(p.created_at).getTime()
      })));

      // Also fetch comments for these posts (simple approach: fetch all recent)
      const { data: cData } = await supabase.from('comments').select('*, user:profiles(username, avatar)').order('created_at', { ascending: true });
      if (cData) {
        setComments(cData.map((c: any) => ({
          id: c.id,
          postId: c.post_id,
          userId: c.user_id,
          username: c.user?.username,
          avatar: c.user?.avatar,
          content: c.content,
          createdAt: new Date(c.created_at).getTime()
        })));
      }
    }

    const { data: txData } = await supabase.from('transactions').select('*').or(`user_id.eq.${userId}`).order('created_at', { ascending: false });
    if (txData) {
      setTransactions(txData.map(t => ({
        id: t.id,
        userId: t.user_id,
        amount: t.amount,
        type: t.type as TransactionType,
        source: t.source as TransactionSource,
        description: t.description,
        createdAt: new Date(t.created_at).getTime()
      })));
    }

    const { data: msgData } = await supabase.from('messages').select('*').or(`sender_id.eq.${userId},receiver_id.eq.${userId}`).order('created_at', { ascending: true });
    if (msgData) {
      const msgs = msgData.map(m => ({
        id: m.id,
        senderId: m.sender_id,
        receiverId: m.receiver_id,
        content: m.content,
        createdAt: new Date(m.created_at).getTime()
      }));
      setMessages(msgs);

      const otherIds = Array.from(new Set(msgs.map(m => m.senderId === userId ? m.receiverId : m.senderId)));
      if (otherIds.length > 0) {
        const { data: others } = await supabase.from('profiles').select('id, username, avatar').in('id', otherIds);
        const othersMap = new Map(others?.map(o => [o.id, o]));

        const convos = new Map<string, Conversation>();
        msgs.forEach(m => {
          const isMe = m.senderId === userId;
          const otherId = isMe ? m.receiverId : m.senderId;
          const otherProfile = othersMap.get(otherId);

          if (otherProfile) {
            convos.set(otherId, {
              id: otherId,
              participantId: otherId,
              participantName: otherProfile.username,
              participantAvatar: otherProfile.avatar || '',
              lastMessage: m.content,
              lastTimestamp: new Date(m.created_at).getTime()
            });
          }
        });
        setConversations(Array.from(convos.values()));
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) fetchData(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchData(session.user.id);
        checkGamification(session.user.id, 'login');
      } else {
        setCurrentUser(null);
        setPosts([]);
        setTransactions([]);
        setMessages([]);
        setUserQuests([]);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchData]);

  // Realtime Setup
  useEffect(() => {
    if (!currentUser) return;

    const channel = supabase
      .channel('public')
      // Posts (Insert)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, async (payload) => {
        const { data: p } = await supabase.from('posts').select('*, user:profiles(username, display_name, avatar)').eq('id', payload.new.id).single();
        if (p) {
          setPosts(prev => {
            if (prev.some(x => x.id === p.id)) return prev; // Avoid dupe from optimistic
            return [{
              id: p.id,
              userId: p.user_id,
              user: {
                username: (p.user as any)?.username || 'unknown',
                displayName: (p.user as any)?.display_name || 'Unknown',
                avatar: (p.user as any)?.avatar || ''
              },
              content: p.content,
              tipsReceived: 0,
              commentsCount: 0,
              likesCount: 0,
              isLiked: false,
              createdAt: new Date(p.created_at).getTime()
            }, ...prev];
          });
        }
      })
      // Posts (Update - likes/tips count)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'posts' }, (payload) => {
        setPosts(prev => prev.map(p => p.id === payload.new.id ? {
          ...p,
          tipsReceived: payload.new.tips_received,
          likesCount: payload.new.likes_count,
          commentsCount: payload.new.comments_count
        } : p));
      })
      // Comments (Insert)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments' }, async (payload) => {
        const c = payload.new;
        const { data: u } = await supabase.from('profiles').select('username, avatar').eq('id', c.user_id).single();
        if (u) {
          setComments(prev => {
            if (prev.some(x => x.id === c.id)) return prev;
            return [...prev, {
              id: c.id,
              postId: c.post_id,
              userId: c.user_id,
              username: u.username,
              avatar: u.avatar,
              content: c.content,
              createdAt: new Date(c.created_at).getTime()
            }];
          });
        }
      })
      // Transactions (My Balance)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'transactions', filter: `user_id=eq.${currentUser.id}` }, (payload) => {
        const t = payload.new;
        setTransactions(prev => {
          if (prev.some(x => x.id === t.id)) return prev;
          return [{
            id: t.id,
            userId: t.user_id,
            amount: t.amount,
            type: t.type as TransactionType,
            source: t.source as TransactionSource,
            description: t.description,
            createdAt: new Date(t.created_at).getTime()
          }, ...prev];
        });

        if (t.type === 'EARNED') {
          setCurrentUser(u => u ? { ...u, pattaBalance: u.pattaBalance + t.amount } : null);
        } else {
          setCurrentUser(u => u ? { ...u, pattaBalance: u.pattaBalance - t.amount } : null);
        }
      })
      // Quests
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'user_quests', filter: `user_id=eq.${currentUser.id}` }, (payload) => {
        const uq = payload.new;
        setUserQuests(prev => {
          const existing = prev.find(q => q.questId === uq.quest_id);
          if (existing) {
            return prev.map(q => q.questId === uq.quest_id ? { ...q, progress: uq.progress, completed: uq.completed } : q);
          }
          return [...prev, { questId: uq.quest_id, progress: uq.progress, completed: uq.completed }];
        });
      })
      // Messages
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const m = payload.new;
        if (m.sender_id === currentUser.id || m.receiver_id === currentUser.id) {
          setMessages(prev => {
            if (prev.some(x => x.id === m.id)) return prev;
            return [...prev, {
              id: m.id,
              senderId: m.sender_id,
              receiverId: m.receiver_id,
              content: m.content,
              createdAt: new Date(m.created_at).getTime()
            }];
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id]);

  const login = async (email: string, password: string): Promise<LoginResult> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, message: error.message };
    return { success: true };
  };

  const signup = async (email: string, password: string, username: string): Promise<LoginResult> => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          display_name: username
        }
      }
    });
    if (error) return { success: false, message: error.message };
    return { success: true, message: "Account created! Please sign in." };
  };

  const logout = () => {
    supabase.auth.signOut();
  };

  const createPost = async (content: string) => {
    if (!currentUser) return;

    // Optimistic Update
    const optimisticPost: Post = {
      id: 'temp-' + Date.now(),
      userId: currentUser.id,
      user: {
        username: currentUser.username,
        displayName: currentUser.displayName,
        avatar: currentUser.avatar
      },
      content,
      tipsReceived: 0,
      commentsCount: 0,
      likesCount: 0,
      isLiked: false,
      createdAt: Date.now()
    };
    setPosts(prev => [optimisticPost, ...prev]);

    const { data, error } = await supabase.from('posts').insert({
      user_id: currentUser.id,
      content
    }).select().single();

    if (error) {
      setPosts(prev => prev.filter(p => p.id !== optimisticPost.id));
      console.error("Post failed:", error);
    } else if (data) {
      setPosts(prev => prev.map(p => p.id === optimisticPost.id ? {
        ...p,
        id: data.id,
        createdAt: new Date(data.created_at).getTime()
      } : p));
    }

    checkGamification(currentUser.id, 'post');
  };

  const sendMessage = async (receiverId: string, content: string) => {
    if (!currentUser || currentUser.pattaBalance < MESSAGE_COST) return false;

    // Optimistic Update for Sender
    const optimisticMsg: Message = {
      id: 'temp-' + Date.now(),
      senderId: currentUser.id,
      receiverId: receiverId,
      content,
      createdAt: Date.now()
    };
    setMessages(prev => [...prev, optimisticMsg]);

    const { data: msgData, error } = await supabase.from('messages').insert({
      sender_id: currentUser.id,
      receiver_id: receiverId,
      content
    }).select().single();

    if (error) {
      setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
      return false;
    }

    if (msgData) {
      setMessages(prev => prev.map(m => m.id === optimisticMsg.id ? { ...m, id: msgData.id } : m));
    }

    // Cost
    await supabase.from('transactions').insert({
      user_id: currentUser.id,
      amount: MESSAGE_COST,
      type: 'SPENT',
      source: 'MESSAGE',
      description: 'Sent message'
    });
    // Receiver
    await supabase.from('transactions').insert({
      user_id: receiverId,
      amount: MESSAGE_COST,
      type: 'EARNED',
      source: 'MESSAGE',
      description: `Received message from @${currentUser.username}`
    });

    await supabase.from('profiles').update({ patta_balance: currentUser.pattaBalance - MESSAGE_COST }).eq('id', currentUser.id);

    const { data: receiver } = await supabase.from('profiles').select('patta_balance').eq('id', receiverId).single();
    if (receiver) {
      await supabase.from('profiles').update({ patta_balance: receiver.patta_balance + MESSAGE_COST }).eq('id', receiverId);
    }

    return true;
  };

  const sendPattaDirect = async (recipientUsername: string, amount: number) => {
    if (!currentUser) return { success: false, message: 'Not logged in' };
    if (currentUser.pattaBalance < amount) return { success: false, message: 'Insufficient balance' };

    const { data: recipient } = await supabase.from('profiles').select('id, patta_balance').eq('username', recipientUsername).single();
    if (!recipient) return { success: false, message: 'User not found' };

    await supabase.from('transactions').insert({
      user_id: currentUser.id,
      amount: amount,
      type: 'SPENT',
      source: 'TRANSFER',
      description: `Transfer to @${recipientUsername}`
    });
    await supabase.from('profiles').update({ patta_balance: currentUser.pattaBalance - amount }).eq('id', currentUser.id);

    await supabase.from('transactions').insert({
      user_id: recipient.id,
      amount: amount,
      type: 'EARNED',
      source: 'TRANSFER',
      description: `Transfer from @${currentUser.username}`
    });
    await supabase.from('profiles').update({ patta_balance: recipient.patta_balance + amount }).eq('id', recipient.id);

    return { success: true, message: `Sent ${amount} PTA!` };
  };

  const sendTip = async (postId: string, amount: number) => {
    if (!currentUser || currentUser.pattaBalance < amount) return false;

    const { data: post } = await supabase.from('posts').select('user_id, tips_received').eq('id', postId).single();
    if (!post) return false;

    // 1. Transaction Logs
    await supabase.from('transactions').insert({
      user_id: currentUser.id,
      amount: amount,
      type: 'SPENT',
      source: 'TIP',
      description: 'Tipped a post'
    });
    await supabase.from('transactions').insert({
      user_id: post.user_id,
      amount: amount,
      type: 'EARNED',
      source: 'TIP',
      description: 'Received tip on post'
    });

    // 2. Balances
    await supabase.from('profiles').update({ patta_balance: currentUser.pattaBalance - amount }).eq('id', currentUser.id);
    const { data: owner } = await supabase.from('profiles').select('patta_balance').eq('id', post.user_id).single();
    if (owner) {
      await supabase.from('profiles').update({ patta_balance: owner.patta_balance + amount }).eq('id', post.user_id);
    }

    // 3. Post Stats
    // Optimistic
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, tipsReceived: p.tipsReceived + amount } : p));
    await supabase.from('posts').update({ tips_received: post.tips_received + amount }).eq('id', postId);

    checkGamification(currentUser.id, 'tip', amount);
    return true;
  };

  const receiveMessageSimulation = () => { };

  const addComment = async (postId: string, content: string) => {
    if (!currentUser) return;

    // Optimistic Update
    const optimisticComment: Comment = {
      id: 'temp-' + Date.now(),
      postId,
      userId: currentUser.id,
      username: currentUser.username,
      avatar: currentUser.avatar,
      content,
      createdAt: Date.now()
    };
    setComments(prev => [...prev, optimisticComment]);
    // Also optimistic update post comment count
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p));

    const { data, error } = await supabase.from('comments').insert({
      post_id: postId,
      user_id: currentUser.id,
      content
    }).select().single();

    if (error) {
      setComments(prev => prev.filter(c => c.id !== optimisticComment.id));
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, commentsCount: p.commentsCount - 1 } : p));
    } else if (data) {
      setComments(prev => prev.map(c => c.id === optimisticComment.id ? { ...c, id: data.id } : c));
    }

    // Update count in DB
    const { data: post } = await supabase.from('posts').select('comments_count').eq('id', postId).single();
    if (post) {
      await supabase.from('posts').update({ comments_count: post.comments_count + 1 }).eq('id', postId);
    }

    checkGamification(currentUser.id, 'comment');
  };

  const likePost = async (postId: string) => {
    if (!currentUser) return;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const isLiked = post.isLiked;

    // Optimistic
    setPosts(prev => prev.map(p => p.id === postId ? {
      ...p,
      isLiked: !isLiked,
      likesCount: isLiked ? p.likesCount - 1 : p.likesCount + 1
    } : p));

    if (isLiked) {
      // Unlike
      await supabase.from('likes').delete().eq('post_id', postId).eq('user_id', currentUser.id);
      await supabase.from('posts').update({ likes_count: post.likesCount - 1 }).eq('id', postId);
    } else {
      // Like
      await supabase.from('likes').insert({ post_id: postId, user_id: currentUser.id });
      await supabase.from('posts').update({ likes_count: post.likesCount + 1 }).eq('id', postId);
    }
  };

  const toggleFollow = () => { };

  return (
    <AppContext.Provider value={{
      currentUser, posts, comments, messages, transactions, userQuests, userAchievements, conversations, loading,
      login, signup, logout, createPost, sendTip, sendPattaDirect, sendMessage, receiveMessageSimulation, addComment, likePost, toggleFollow
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
