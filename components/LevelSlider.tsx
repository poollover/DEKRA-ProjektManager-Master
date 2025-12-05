import React from "react";
import { Difficulty } from "../types";
import { Gauge, Zap, Brain } from "lucide-react";

interface LevelSliderProps {
  value: Difficulty;
  onChange: (level: Difficulty) => void;
}

export const LevelSlider: React.FC<LevelSliderProps> = ({ value, onChange }) => {
  const levels = [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.EXPERT];
  
  const getIcon = (level: Difficulty) => {
    switch (level) {
      case Difficulty.EASY: return <Zap className="w-5 h-5" />;
      case Difficulty.MEDIUM: return <Gauge className="w-5 h-5" />;
      case Difficulty.EXPERT: return <Brain className="w-5 h-5" />;
    }
  };

  const getColor = (level: Difficulty) => {
     switch (level) {
      case Difficulty.EASY: return "bg-green-100 text-green-700 border-green-200";
      case Difficulty.MEDIUM: return "bg-blue-100 text-blue-700 border-blue-200";
      case Difficulty.EXPERT: return "bg-purple-100 text-purple-700 border-purple-200";
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border border-slate-200 relative">
        {levels.map((level) => {
          const isActive = value === level;
          return (
            <button
              key={level}
              onClick={() => onChange(level)}
              className={`flex-1 flex flex-col items-center justify-center py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? `${getColor(level)} shadow-sm ring-1 ring-inset` 
                  : "text-slate-500 hover:bg-white hover:shadow-sm"
              }`}
            >
              <div className={`mb-1 ${isActive ? "scale-110" : "scale-100"} transition-transform`}>
                {getIcon(level)}
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider">{level}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 text-center text-sm text-slate-500 italic">
        {value === Difficulty.EASY && "Grundlagen und Definitionen festigen."}
        {value === Difficulty.MEDIUM && "Anwendungswissen und Zusammenhänge."}
        {value === Difficulty.EXPERT && "Komplexe Szenarien und Transferleistung."}
      </div>
    </div>
  );
};
