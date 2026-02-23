import { useState, useRef, useEffect } from 'react';

interface ConversationQuestionProps {
  turns: { speaker: string; text: string }[];
  currentTurnIndex: number;
  previousAnswers: string[];
  correctAnswers: string[];
  onSubmitTurn: (answers: string[]) => void;
  disabled: boolean;
  highlightVocabulary: (text: string, onClick: (vocab: any) => void) => React.ReactNode;
  handleWordClick: (vocab: any) => void;
  scenarioText?: string;
}

export default function ConversationQuestion({
  turns,
  currentTurnIndex,
  previousAnswers,
  correctAnswers,
  onSubmitTurn,
  disabled,
  highlightVocabulary,
  handleWordClick,
  scenarioText,
}: ConversationQuestionProps) {
  const currentTurn = turns[currentTurnIndex];
  const parts = currentTurn ? currentTurn.text.split(/\{blank\}/) : [''];
  const numBlanks = parts.length - 1;
  const [answers, setAnswers] = useState<string[]>(Array(numBlanks).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAnswers(Array(numBlanks).fill(''));
    setTimeout(() => {
      if (inputRefs.current[0] && !disabled) inputRefs.current[0].focus();
    }, 100);
  }, [currentTurnIndex, numBlanks, disabled]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [currentTurnIndex]);

  const handleChange = (index: number, value: string) => {
    const next = [...answers];
    next[index] = value;
    setAnswers(next);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (index < numBlanks - 1) {
        inputRefs.current[index + 1]?.focus();
      } else if (allFilled) {
        onSubmitTurn(answers);
      }
    }
  };

  const allFilled = answers.every((a) => a.trim());

  // Helper to count blanks in a turn
  const countBlanks = (turnText: string) => turnText.split(/\{blank\}/).length - 1;

  // Get correct answers for a specific turn
  const getCorrectForTurn = (turnIdx: number): string[] => {
    let startIdx = 0;
    for (let i = 0; i < turnIdx; i++) {
      startIdx += countBlanks(turns[i].text);
    }
    const num = countBlanks(turns[turnIdx].text);
    return correctAnswers.slice(startIdx, startIdx + num);
  };

  // Render a turn's text with blanks filled
  const renderTurnText = (turnText: string, filledAnswers: string[], correctAns?: string[]) => {
    const tParts = turnText.split(/\{blank\}/);
    return (
      <span>
        {tParts.map((part, i) => (
          <span key={i}>
            <span className="whitespace-pre-wrap">{highlightVocabulary(part, handleWordClick)}</span>
            {i < tParts.length - 1 && (
              <span
                className={`inline-block mx-0.5 px-2 py-0.5 rounded-md font-semibold text-sm border-2 ${
                  correctAns
                    ? (filledAnswers[i] || '').toLowerCase() === (correctAns[i] || '').toLowerCase()
                      ? 'bg-green-100 border-green-400 text-green-800'
                      : 'bg-red-100 border-red-400 text-red-800'
                    : 'bg-amber-50 border-amber-300 text-gray-800'
                }`}
              >
                {filledAnswers[i] || '___'}
                {correctAns && (filledAnswers[i] || '').toLowerCase() !== (correctAns[i] || '').toLowerCase() && (
                  <span className="text-green-700 ml-1 text-xs font-bold">→ {correctAns[i]}</span>
                )}
              </span>
            )}
          </span>
        ))}
      </span>
    );
  };

  const speakerColors: Record<number, { bg: string; border: string; align: string }> = {
    0: { bg: 'bg-blue-50', border: 'border-l-4 border-blue-400', align: 'mr-6 sm:mr-12' },
    1: { bg: 'bg-emerald-50', border: 'border-r-4 border-emerald-400', align: 'ml-6 sm:ml-12' },
  };

  const getStyle = (idx: number) => speakerColors[idx % 2] || speakerColors[0];

  return (
    <div>
      {/* Scenario */}
      {scenarioText && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-4 mb-5">
          <div className="flex items-start gap-2.5">
            <span className="text-xl mt-0.5">🎭</span>
            <div>
              <div className="text-xs font-bold text-purple-800 uppercase tracking-wider mb-1">Scenario</div>
              <p className="text-sm text-purple-900 leading-relaxed">{scenarioText}</p>
            </div>
          </div>
        </div>
      )}

      {/* Turn progress */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex gap-1">
          {turns.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i < currentTurnIndex
                  ? 'w-6 bg-green-500'
                  : i === currentTurnIndex
                    ? 'w-8 bg-indigo-500'
                    : 'w-4 bg-gray-200'
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-gray-500 font-medium">
          Turn {currentTurnIndex + 1}/{turns.length}
        </span>
      </div>

      {/* Conversation thread */}
      <div ref={scrollRef} className="space-y-3 mb-5 max-h-[400px] overflow-y-auto scroll-smooth">
        {/* Previous turns */}
        {turns.slice(0, currentTurnIndex).map((turn, idx) => {
          const style = getStyle(idx);
          const userAns = previousAnswers[idx] || '';
          const userAnsParts = userAns.includes(',') ? userAns.split(',').map((p) => p.trim()) : [userAns.trim()];
          const correctAns = getCorrectForTurn(idx);

          return (
            <div key={`prev-${idx}`} className={`p-3.5 rounded-xl ${style.bg} ${style.border} ${style.align}`}>
              <div className="text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">
                {turn.speaker}
              </div>
              <div className="text-sm text-gray-900 leading-relaxed">
                {renderTurnText(turn.text, userAnsParts, correctAns)}
              </div>
            </div>
          );
        })}

        {/* Current turn - input */}
        {!disabled && currentTurn && (
          <div className={`p-4 rounded-xl border-2 border-indigo-300 bg-indigo-50/50 ${getStyle(currentTurnIndex).align}`}>
            <div className="text-xs font-bold text-indigo-700 mb-2 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              {currentTurn.speaker}
            </div>
            <div className="text-sm text-gray-900 leading-[2.4]">
              {parts.map((part, index) => (
                <span key={index}>
                  <span className="whitespace-pre-wrap">{highlightVocabulary(part, handleWordClick)}</span>
                  {index < numBlanks && (
                    <input
                      ref={(el) => { inputRefs.current[index] = el; }}
                      type="text"
                      value={answers[index]}
                      onChange={(e) => handleChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      disabled={disabled}
                      placeholder="____"
                      className={`inline-block mx-0.5 px-2 py-0.5 border-2 rounded-lg text-center font-semibold text-sm transition-all outline-none ${
                        answers[index].trim()
                          ? 'bg-amber-50 border-amber-400 text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                          : 'bg-white border-gray-300 border-dashed text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                      }`}
                      style={{ width: `${Math.max(4, (answers[index]?.length || 0) + 2)}ch`, minWidth: '5ch' }}
                    />
                  )}
                </span>
              ))}
            </div>

            {/* Blanks progress */}
            <div className="flex items-center gap-2 mt-3">
              <div className="flex gap-0.5">
                {answers.map((a, i) => (
                  <div key={i} className={`w-2 h-2 rounded-full ${a.trim() ? 'bg-green-500' : 'bg-gray-300'}`} />
                ))}
              </div>
              <span className="text-[10px] text-gray-500">{answers.filter((a) => a.trim()).length}/{numBlanks}</span>
            </div>

            <button
              onClick={() => allFilled && onSubmitTurn(answers)}
              disabled={disabled || !allFilled}
              className={`w-full mt-3 py-2.5 rounded-xl font-bold text-sm transition-all ${
                !allFilled
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md active:scale-[0.98]'
              }`}
            >
              {allFilled ? '✓ Submit Turn' : `Fill all blanks (${answers.filter((a) => a.trim()).length}/${numBlanks})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
