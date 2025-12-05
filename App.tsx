import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Dashboard } from "./components/Dashboard";
import { QuestionCard } from "./components/QuestionCard";
import { Button } from "./components/Button";
import { generateSessionContent } from "./services/gemini";
import { Difficulty, Question, UserProgress } from "./types";
import { Award, ArrowRight, RotateCcw } from "lucide-react";

const App: React.FC = () => {
  const [view, setView] = useState<"dashboard" | "session" | "summary">("dashboard");
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [sessionScore, setSessionScore] = useState(0); // correct answers
  const [loading, setLoading] = useState(false);
  
  // Mock Persisted State
  const [userProgress, setUserProgress] = useState<UserProgress>({
    streak: 3,
    totalXp: 1250,
    level: 5,
    history: [
      { date: new Date(Date.now() - 86400000 * 3).toISOString(), score: 120 },
      { date: new Date(Date.now() - 86400000 * 2).toISOString(), score: 200 },
      { date: new Date(Date.now() - 86400000).toISOString(), score: 150 },
    ]
  });

  const handleStartSession = async () => {
    setLoading(true);
    try {
      const generatedQuestions = await generateSessionContent(difficulty);
      setQuestions(generatedQuestions);
      setCurrentQuestionIndex(0);
      setSessionScore(0);
      setView("session");
    } catch (e) {
      console.error(e);
      alert("Fehler beim Laden der Fragen. Bitte versuchen Sie es erneut.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionComplete = (isCorrect: boolean) => {
    if (isCorrect) setSessionScore(prev => prev + 1);
    
    // Small delay before next question to allow user to read feedback
    // In QuestionCard, user clicks "Weiter" to trigger this, so immediate transition is fine logic-wise,
    // but the card component handles the internal "Check" -> "Next" flow.
    // Here we just move index.
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishSession(isCorrect ? sessionScore + 1 : sessionScore);
    }
  };

  const finishSession = (finalScore: number) => {
    const xpGained = finalScore * 50 + 50; // Base 50 XP for finishing + 50 per correct
    
    const newHistory = [...userProgress.history, { date: new Date().toISOString(), score: xpGained }];
    
    setUserProgress(prev => ({
      ...prev,
      totalXp: prev.totalXp + xpGained,
      streak: prev.streak + 1, // Simplified streak logic
      history: newHistory
    }));
    
    setView("summary");
  };

  const returnToDashboard = () => {
    setView("dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-emerald-100">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-8">
        
        {/* DASHBOARD VIEW */}
        {view === "dashboard" && (
          <Dashboard 
            progress={userProgress}
            onStartSession={handleStartSession}
            selectedDifficulty={difficulty}
            onDifficultyChange={setDifficulty}
            isLoading={loading}
          />
        )}

        {/* SESSION VIEW */}
        {view === "session" && questions.length > 0 && (
          <div className="max-w-2xl mx-auto animate-in fade-in zoom-in-95 duration-300">
            {/* Progress Bar */}
            <div className="mb-6">
               <div className="flex justify-between text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">
                 <span>Fortschritt</span>
                 <span>Frage {currentQuestionIndex + 1} von {questions.length}</span>
               </div>
               <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                 <div 
                    className="h-full bg-emerald-500 transition-all duration-500 ease-out" 
                    style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
                 />
               </div>
            </div>

            <QuestionCard 
              question={questions[currentQuestionIndex]}
              onComplete={handleQuestionComplete}
            />
          </div>
        )}

        {/* SUMMARY VIEW */}
        {view === "summary" && (
          <div className="max-w-lg mx-auto text-center pt-10 animate-in slide-in-from-bottom-8 duration-500">
             <div className="inline-block p-6 rounded-full bg-yellow-100 text-yellow-600 mb-6 shadow-lg shadow-yellow-100/50">
               <Award className="w-16 h-16" />
             </div>
             <h2 className="text-4xl font-extrabold text-slate-900 mb-2">Starke Leistung!</h2>
             <p className="text-slate-500 text-lg mb-8">Du hast deine tägliche Einheit abgeschlossen.</p>
             
             <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8 mb-8">
               <div className="grid grid-cols-2 gap-8 divide-x divide-slate-100">
                 <div>
                    <div className="text-sm text-slate-400 font-bold uppercase tracking-wider mb-1">Richtige</div>
                    <div className="text-3xl font-black text-emerald-600">{sessionScore} / {questions.length}</div>
                 </div>
                 <div>
                    <div className="text-sm text-slate-400 font-bold uppercase tracking-wider mb-1">XP Gewonnen</div>
                    <div className="text-3xl font-black text-indigo-600">+{sessionScore * 50 + 50}</div>
                 </div>
               </div>
             </div>

             <div className="flex flex-col gap-3">
               <Button onClick={returnToDashboard} size="lg" fullWidth>
                 Zurück zum Dashboard <ArrowRight className="w-4 h-4 ml-2" />
               </Button>
               <Button variant="ghost" onClick={handleStartSession}>
                 Noch eine Runde? <RotateCcw className="w-4 h-4 ml-2" />
               </Button>
             </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;
