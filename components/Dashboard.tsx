import React from "react";
import { UserProgress, Difficulty } from "../types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Trophy, Flame, Target, PlayCircle } from "lucide-react";
import { Button } from "./Button";
import { LevelSlider } from "./LevelSlider";

interface DashboardProps {
  progress: UserProgress;
  onStartSession: () => void;
  selectedDifficulty: Difficulty;
  onDifficultyChange: (diff: Difficulty) => void;
  isLoading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  progress, 
  onStartSession, 
  selectedDifficulty, 
  onDifficultyChange,
  isLoading
}) => {
  const chartData = progress.history.slice(-7).map((h) => ({
    name: new Date(h.date).toLocaleDateString('de-DE', { weekday: 'short' }),
    xp: h.score
  }));

  // Ensure we have at least 7 placeholder slots for visuals if data is empty
  const filledChartData = [...chartData];
  while(filledChartData.length < 5) {
      filledChartData.unshift({ name: '-', xp: 0 });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <Flame className="w-6 h-6 text-orange-100" />
            <span className="font-bold text-orange-100 uppercase text-xs tracking-wider">Tages-Streak</span>
          </div>
          <div className="text-4xl font-extrabold">{progress.streak} <span className="text-lg font-medium opacity-80">Tage</span></div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="w-6 h-6 text-blue-100" />
            <span className="font-bold text-blue-100 uppercase text-xs tracking-wider">Gesamt XP</span>
          </div>
          <div className="text-4xl font-extrabold">{progress.totalXp}</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
           <div className="flex items-center gap-3 mb-4">
            <Target className="w-6 h-6 text-emerald-600" />
            <span className="font-bold text-slate-500 uppercase text-xs tracking-wider">Aktivität (XP)</span>
          </div>
          <div className="h-16">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filledChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="xp" radius={[4, 4, 0, 0]}>
                  {filledChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === filledChartData.length - 1 ? '#10b981' : '#e2e8f0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Action Area */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 md:p-10 text-center">
          <div className="inline-flex p-4 rounded-full bg-emerald-100 text-emerald-600 mb-6">
            <PlayCircle className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-3">Bereit für deine 10 Minuten?</h2>
          <p className="text-slate-600 max-w-lg mx-auto mb-8">
            Tägliches Microlearning steigert die Bestehenswahrscheinlichkeit um bis zu 40%.
            Wähle dein Level und starte durch.
          </p>
          
          <div className="max-w-md mx-auto mb-8">
             <label className="block text-left text-sm font-bold text-slate-700 mb-2 ml-1">Schwierigkeitsgrad wählen</label>
             <LevelSlider value={selectedDifficulty} onChange={onDifficultyChange} />
          </div>

          <Button 
            size="lg" 
            onClick={onStartSession} 
            disabled={isLoading}
            className="w-full md:w-auto min-w-[200px]"
          >
            {isLoading ? "Lade Inhalte..." : "Session starten"}
          </Button>
        </div>
        <div className="bg-slate-50 p-4 text-center text-xs text-slate-400 border-t border-slate-100">
           Basiert auf offiziellen DEKRA & IPMA Standards
        </div>
      </div>
    </div>
  );
};
