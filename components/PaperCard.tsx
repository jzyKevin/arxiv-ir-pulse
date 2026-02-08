import React, { useState } from 'react';
import { ArxivPaper, PaperAnalysis } from '../types';
import { ExternalLink, FileText, ChevronDown, ChevronUp, Star, Cpu } from 'lucide-react';

interface PaperCardProps {
  paper: ArxivPaper;
  onAnalyze: (paper: ArxivPaper) => Promise<void>;
  analysis?: PaperAnalysis;
  isAnalyzing: boolean;
  onToggleSave: (paper: ArxivPaper) => void;
  isSaved: boolean;
}

export const PaperCard: React.FC<PaperCardProps> = ({ 
  paper, 
  onAnalyze, 
  analysis, 
  isAnalyzing,
  onToggleSave,
  isSaved
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 transition-all hover:shadow-md">
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 text-xs text-slate-500 font-medium">
             <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                {paper.category[0]}
             </span>
             <span>{new Date(paper.published).toLocaleDateString()}</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 leading-tight mb-2">
            {paper.title}
          </h3>
          <p className="text-sm text-slate-600 mb-4">
            {paper.authors.slice(0, 5).join(', ')} {paper.authors.length > 5 && `+${paper.authors.length - 5} others`}
          </p>
        </div>
        <button 
          onClick={() => onToggleSave(paper)}
          className={`p-2 rounded-full transition-colors ${isSaved ? 'text-yellow-500 bg-yellow-50' : 'text-slate-300 hover:text-slate-500 hover:bg-slate-50'}`}
        >
          <Star className="w-5 h-5" fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Abstract Preview */}
      <div className={`text-slate-600 text-sm leading-relaxed ${isExpanded ? '' : 'line-clamp-3'}`}>
        {paper.summary}
      </div>
      
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="text-blue-600 text-xs font-semibold mt-2 flex items-center gap-1 hover:underline"
      >
        {isExpanded ? (
          <><ChevronUp className="w-3 h-3" /> 收起</>
        ) : (
          <><ChevronDown className="w-3 h-3" /> 阅读摘要</>
        )}
      </button>

      {/* AI Analysis Section */}
      {analysis && (
        <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-100 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2 mb-2 text-purple-800 font-semibold text-xs uppercase tracking-wider">
            <Cpu className="w-4 h-4" /> AI 核心总结
            <span className="ml-auto bg-purple-200 text-purple-900 px-2 py-0.5 rounded text-[10px]">
              相关性: {analysis.relevanceScore}/10
            </span>
          </div>
          <p className="text-sm text-purple-900 mb-3 font-medium">
            {analysis.summary}
          </p>
          <ul className="space-y-1">
            {analysis.keyTakeaways.map((point, idx) => (
              <li key={idx} className="text-xs text-purple-800 flex items-start gap-2">
                <span className="mt-1 block w-1 h-1 rounded-full bg-purple-400 shrink-0" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
        <div className="flex gap-3">
          <a 
            href={paper.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-slate-600 hover:text-blue-600 text-sm flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-4 h-4" /> ArXiv 原文
          </a>
          {paper.pdfLink && (
            <a 
              href={paper.pdfLink} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-600 hover:text-red-600 text-sm flex items-center gap-1.5 transition-colors"
            >
              <FileText className="w-4 h-4" /> PDF
            </a>
          )}
        </div>

        {!analysis && (
           <button 
             onClick={() => onAnalyze(paper)}
             disabled={isAnalyzing}
             className="text-xs font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50 flex items-center gap-1.5"
           >
             {isAnalyzing ? (
                <span className="w-3 h-3 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></span>
             ) : (
                <Cpu className="w-3 h-3" />
             )}
             生成 AI 总结
           </button>
        )}
      </div>
    </div>
  );
};