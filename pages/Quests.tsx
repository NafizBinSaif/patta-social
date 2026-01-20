
import React from 'react';
import { useApp } from '../store';
import { QUESTS, ACHIEVEMENTS } from '../constants';
import { CheckCircle2, Circle, Trophy, Star, Target, Coins } from 'lucide-react';

export const Quests: React.FC = () => {
  const { userQuests, userAchievements } = useApp();

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-10">
      <section>
        <div className="flex items-center space-x-3 mb-6">
          <Target className="text-primary" size={28} />
          <h2 className="text-2xl font-bold">Active Quests</h2>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2">
          {QUESTS.map(quest => {
            const userQuest = userQuests.find(uq => uq.questId === quest.id);
            const progressPercent = Math.min(100, (userQuest?.progress || 0) / quest.requirementValue * 100);
            
            return (
              <div key={quest.id} className="bg-card border border-border rounded-xl p-5 relative overflow-hidden group">
                {userQuest?.completed && (
                  <div className="absolute top-0 right-0 p-2 text-secondary">
                    <CheckCircle2 size={24} />
                  </div>
                )}
                
                <h3 className="font-bold text-lg mb-1 flex items-center space-x-2">
                  <span>{quest.title}</span>
                  <div className="flex items-center bg-accent/10 px-2 py-0.5 rounded text-[10px] text-accent font-bold">
                    <Coins size={10} className="mr-1" />
                    +{quest.reward}
                  </div>
                </h3>
                <p className="text-sm text-muted mb-4">{quest.description}</p>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-foreground">
                    <span>Progress</span>
                    <span>{userQuest?.progress || 0} / {quest.requirementValue}</span>
                  </div>
                  <div className="h-2 bg-background rounded-full overflow-hidden border border-border/50">
                    <div 
                      className={`h-full transition-all duration-500 ${userQuest?.completed ? 'bg-secondary' : 'bg-primary'}`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-center space-x-3 mb-6">
          <Trophy className="text-accent" size={28} />
          <h2 className="text-2xl font-bold">Hall of Fame</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {ACHIEVEMENTS.map(ach => {
            const unlocked = userAchievements.some(ua => ua.achievementId === ach.id);
            
            return (
              <div key={ach.id} className={`flex flex-col items-center text-center p-6 rounded-2xl border transition-all ${
                unlocked 
                  ? 'bg-accent/5 border-accent shadow-lg scale-105' 
                  : 'bg-card border-border opacity-50 grayscale'
              }`}>
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                  unlocked ? 'bg-accent text-white' : 'bg-muted/20 text-muted'
                }`}>
                  <Star size={32} />
                </div>
                <h3 className="font-bold mb-1">{ach.title}</h3>
                <p className="text-xs text-muted mb-3">{ach.description}</p>
                {unlocked ? (
                  <div className="text-xs font-bold text-accent py-1 px-3 bg-accent/10 rounded-full">
                    Rewarded {ach.reward} Patta
                  </div>
                ) : (
                  <div className="text-xs font-bold text-muted uppercase tracking-widest">Locked</div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
