
import React, { useState } from 'react';
import { useApp } from '../store';
import { TransactionType } from '../types';
import { ArrowUpRight, ArrowDownLeft, Coins, TrendingUp, History, Info, Send, User, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export const Wallet: React.FC = () => {
  const { transactions, currentUser, sendPattaDirect } = useApp();
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);
    
    const transferAmount = parseInt(amount);
    const result = sendPattaDirect(recipient, transferAmount);
    
    if (result.success) {
      setSuccessMessage(result.message);
      setRecipient('');
      setAmount('');
      // Keep modal open briefly to show success or auto-close after delay
      setTimeout(() => {
        setShowTransferModal(false);
        setSuccessMessage(null);
      }, 2000);
    } else {
      setErrorMessage(result.message);
    }
  };

  const isInsufficient = amount !== '' && parseInt(amount) > (currentUser?.pattaBalance || 0);

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
      {/* Balance Hero Card */}
      <div className="bg-gradient-to-br from-primary to-accent p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10">
          <p className="text-white/80 font-bold uppercase tracking-widest text-xs mb-2">Total Balance</p>
          <div className="flex items-center space-x-3 mb-8">
            <Coins size={48} className="text-accent-foreground" />
            <h1 className="text-5xl font-mono font-bold tracking-tighter">{currentUser?.pattaBalance} <span className="text-2xl opacity-80">PTA</span></h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => {
                setShowTransferModal(true);
                setSuccessMessage(null);
                setErrorMessage(null);
              }}
              className="px-6 py-3 bg-white text-primary rounded-xl font-bold flex items-center space-x-2 hover:bg-white/90 transition-all shadow-lg"
            >
              <Send size={18} />
              <span>Send Patta</span>
            </button>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 flex flex-col justify-center">
                <span className="text-[10px] font-bold uppercase opacity-70">Total Earned</span>
                <p className="text-lg font-mono font-bold">1240</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20 flex flex-col justify-center">
                <span className="text-[10px] font-bold uppercase opacity-70">Total Spent</span>
                <p className="text-lg font-mono font-bold">1140</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-secondary/10 p-4 rounded-xl border border-secondary/20 flex items-start space-x-3">
        <Info className="text-secondary shrink-0" />
        <p className="text-sm text-foreground">
          <strong>Economy Tip:</strong> Direct transfers are instant and verified. Use them to pay for services, settle debts, or support fellow community members.
        </p>
      </div>

      {/* Transaction History */}
      <section>
        <div className="flex items-center space-x-3 mb-6">
          <History className="text-primary" />
          <h2 className="text-2xl font-bold">Transaction History</h2>
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          {transactions.length === 0 ? (
            <div className="p-10 text-center text-muted">No transactions yet</div>
          ) : (
            <div className="divide-y divide-border">
              {transactions.map(tx => (
                <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-muted/5 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-xl ${tx.type === TransactionType.EARNED ? 'bg-secondary/10 text-secondary' : 'bg-destructive/10 text-destructive'}`}>
                      {tx.type === TransactionType.EARNED ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                    </div>
                    <div>
                      <p className="font-bold text-foreground">{tx.description}</p>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted/20 text-muted-foreground font-bold uppercase tracking-tighter">
                          {tx.source}
                        </span>
                        <span className="text-xs text-muted font-mono">{format(tx.createdAt, 'MMM d, HH:mm')}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`text-lg font-mono font-bold ${tx.type === TransactionType.EARNED ? 'text-secondary' : 'text-destructive'}`}>
                    {tx.type === TransactionType.EARNED ? '+' : '-'}{tx.amount}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-card w-full max-w-md rounded-2xl p-8 border-2 border-primary shadow-2xl animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold">Transfer Patta</h3>
              <button onClick={() => setShowTransferModal(false)} className="text-muted hover:text-foreground transition-colors">
                <X size={24} />
              </button>
            </div>

            {successMessage ? (
              <div className="py-8 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-secondary/20 text-secondary rounded-full flex items-center justify-center">
                  <CheckCircle2 size={40} />
                </div>
                <p className="text-lg font-bold text-foreground">{successMessage}</p>
              </div>
            ) : (
              <form onSubmit={handleTransfer} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-widest ml-1">Recipient Username</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
                    <input 
                      type="text" 
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      placeholder="e.g. sato_chan"
                      className="w-full bg-background border border-border rounded-xl pl-12 pr-4 py-4 text-foreground focus:ring-2 focus:ring-primary/20 outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-widest ml-1">Amount (PTA)</label>
                  <div className="relative">
                    <Coins className="absolute left-4 top-1/2 -translate-y-1/2 text-accent" size={18} />
                    <input 
                      type="number" 
                      value={amount}
                      onChange={(e) => {
                        setAmount(e.target.value);
                        setErrorMessage(null);
                      }}
                      placeholder="0"
                      min="1"
                      className={`w-full bg-background border rounded-xl pl-12 pr-4 py-4 text-foreground focus:ring-2 focus:ring-primary/20 outline-none font-mono ${isInsufficient ? 'border-destructive' : 'border-border'}`}
                      required
                    />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <p className="text-[10px] text-muted">Your Balance: {currentUser?.pattaBalance} PTA</p>
                    {isInsufficient && (
                      <p className="text-[10px] text-destructive font-bold flex items-center space-x-1">
                        <AlertCircle size={10} />
                        <span>Insufficient Balance</span>
                      </p>
                    )}
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm font-bold flex items-center space-x-2">
                    <AlertCircle size={16} />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={isInsufficient || !recipient || !amount}
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-primary/90 disabled:opacity-50 transition-all shadow-xl shadow-primary/20"
                >
                  Confirm Transfer
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
