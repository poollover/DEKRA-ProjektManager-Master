import React, { useState, useEffect } from "react";
import { Question, QuestionType } from "../types";
import { Button } from "./Button";
import { CheckCircle2, XCircle, RotateCcw, Lightbulb } from "lucide-react";

interface QuestionCardProps {
  question: Question;
  onComplete: (isCorrect: boolean) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({ question, onComplete }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false); // For Flashcards

  // Reset state when question changes
  useEffect(() => {
    setSelectedOption(null);
    setShowExplanation(false);
    setIsFlipped(false);
  }, [question]);

  const handleMCSubmit = () => {
    if (!selectedOption) return;
    setShowExplanation(true);
  };

  const handleNext = () => {
    const isCorrect = selectedOption === question.correctAnswer;
    onComplete(isCorrect);
  };

  const handleFlashcardRating = (success: boolean) => {
    onComplete(success);
  };

  // ---------------------------------------------------------------------------
  // Renders
  // ---------------------------------------------------------------------------

  const renderHeader = () => (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold uppercase tracking-wide">
          {question.topic}
        </span>
        <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide ${
           question.type === QuestionType.SCENARIO ? "bg-amber-100 text-amber-700" :
           question.type === QuestionType.FLASHCARD ? "bg-indigo-100 text-indigo-700" :
           "bg-sky-100 text-sky-700"
        }`}>
          {question.type === QuestionType.MULTIPLE_CHOICE ? "Quiz" : 
           question.type === QuestionType.SCENARIO ? "Szenario" : "Lernkarte"}
        </span>
      </div>
      <h2 className="text-xl md:text-2xl font-bold text-slate-900 leading-tight">
        {question.question}
      </h2>
    </div>
  );

  const renderFeedback = () => (
    <div className={`mt-6 p-4 rounded-lg border animate-in fade-in slide-in-from-bottom-4 duration-300 ${
      selectedOption === question.correctAnswer 
        ? "bg-emerald-50 border-emerald-200" 
        : "bg-red-50 border-red-200"
    }`}>
      <div className="flex items-start gap-3">
        {selectedOption === question.correctAnswer ? (
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
        ) : (
          <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
        )}
        <div>
          <h3 className={`font-bold mb-1 ${
             selectedOption === question.correctAnswer ? "text-emerald-900" : "text-red-900"
          }`}>
             {selectedOption === question.correctAnswer ? "Richtig!" : "Leider falsch"}
          </h3>
          <p className="text-slate-700 text-sm leading-relaxed mb-4">
            {question.explanation}
          </p>
          <Button onClick={handleNext} fullWidth size="sm" variant={selectedOption === question.correctAnswer ? "primary" : "secondary"}>
            Weiter
          </Button>
        </div>
      </div>
    </div>
  );

  // --- MULTIPLE CHOICE & SCENARIO ---
  if (question.type === QuestionType.MULTIPLE_CHOICE || question.type === QuestionType.SCENARIO) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 p-6 md:p-8">
        {renderHeader()}

        <div className="space-y-3">
          {question.options?.map((option, idx) => {
            const isSelected = selectedOption === option;
            const isCorrect = option === question.correctAnswer;
            
            let buttonStyle = "border-slate-200 hover:border-emerald-500 hover:bg-slate-50";
            if (showExplanation) {
               if (isCorrect) buttonStyle = "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500";
               else if (isSelected) buttonStyle = "border-red-500 bg-red-50 ring-1 ring-red-500";
               else buttonStyle = "border-slate-100 opacity-50";
            } else if (isSelected) {
               buttonStyle = "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600";
            }

            return (
              <button
                key={idx}
                disabled={showExplanation}
                onClick={() => setSelectedOption(option)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 relative ${buttonStyle}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected || (showExplanation && isCorrect) ? "border-emerald-600" : "border-slate-300"
                  }`}>
                    {(isSelected || (showExplanation && isCorrect)) && <div className="w-3 h-3 rounded-full bg-emerald-600" />}
                  </div>
                  <span className="text-slate-800 font-medium">{option}</span>
                </div>
              </button>
            );
          })}
        </div>

        {!showExplanation ? (
          <div className="mt-8">
            <Button 
              onClick={handleMCSubmit} 
              disabled={!selectedOption} 
              fullWidth 
              size="lg"
            >
              Antwort prüfen
            </Button>
          </div>
        ) : (
          renderFeedback()
        )}
      </div>
    );
  }

  // --- FLASHCARD ---
  if (question.type === QuestionType.FLASHCARD) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div 
            onClick={() => !isFlipped && setIsFlipped(true)}
            className="perspective-1000 cursor-pointer group h-[400px]"
        >
          <div className={`relative w-full h-full transition-all duration-500 transform-style-3d ${isFlipped ? "rotate-y-180" : ""}`}>
            
            {/* FRONT */}
            <div className="absolute w-full h-full backface-hidden bg-white rounded-2xl shadow-xl border border-slate-200 p-8 flex flex-col items-center justify-center text-center hover:shadow-2xl transition-shadow">
               <div className="absolute top-6 left-6 flex gap-2">
                 <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-bold uppercase">Lernkarte</span>
                 <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold uppercase">{question.topic}</span>
               </div>
               <Lightbulb className="w-12 h-12 text-indigo-400 mb-6" />
               <h3 className="text-2xl font-bold text-slate-800">{question.question}</h3>
               <p className="mt-8 text-slate-400 text-sm font-medium flex items-center gap-2 animate-pulse">
                 Klicken zum Umdrehen <RotateCcw className="w-4 h-4" />
               </p>
            </div>

            {/* BACK */}
            <div className="absolute w-full h-full backface-hidden bg-slate-900 rounded-2xl shadow-xl p-8 flex flex-col items-center justify-center text-center rotate-y-180 text-white">
              <h4 className="text-slate-400 uppercase tracking-widest text-xs font-bold mb-4">Lösung / Erklärung</h4>
              <p className="text-lg leading-relaxed">{question.explanation}</p>
              
              <div className="mt-8 grid grid-cols-2 gap-4 w-full">
                <Button variant="secondary" onClick={(e) => { e.stopPropagation(); handleFlashcardRating(false); }}>
                  Noch unsicher
                </Button>
                <Button variant="primary" onClick={(e) => { e.stopPropagation(); handleFlashcardRating(true); }}>
                  Gewusst
                </Button>
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  return null;
};
