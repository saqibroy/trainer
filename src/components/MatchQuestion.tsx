import { useState, useCallback } from 'react';

interface MatchQuestionProps {
  leftItems: string[];
  rightItems: string[];
  onSubmit: (matches: string[]) => void;
  disabled: boolean;
  highlightVocabulary: (text: string, onClick: (vocab: any) => void) => React.ReactNode;
  handleWordClick: (vocab: any) => void;
}

export default function MatchQuestion({
  leftItems,
  rightItems,
  onSubmit,
  disabled,
  highlightVocabulary,
  handleWordClick,
}: MatchQuestionProps) {
  const [shuffledRight] = useState<string[]>(() => [...rightItems].sort(() => Math.random() - 0.5));
  const [matches, setMatches] = useState<(number | null)[]>(leftItems.map(() => null));
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);

  const usedRightIndices = new Set(matches.filter((m): m is number => m !== null));

  const tryMatch = useCallback(
    (leftIdx: number, rightIdx: number) => {
      setMatches((prev) => {
        const next = [...prev];
        next[leftIdx] = rightIdx;
        return next;
      });
      setSelectedLeft(null);
      setSelectedRight(null);
    },
    [],
  );

  const handleLeftClick = useCallback(
    (idx: number) => {
      if (disabled) return;
      if (matches[idx] !== null) {
        setMatches((prev) => { const next = [...prev]; next[idx] = null; return next; });
        setSelectedLeft(null);
        setSelectedRight(null);
        return;
      }
      if (selectedRight !== null) {
        tryMatch(idx, selectedRight);
      } else {
        setSelectedLeft(selectedLeft === idx ? null : idx);
      }
    },
    [disabled, matches, selectedRight, selectedLeft, tryMatch],
  );

  const handleRightClick = useCallback(
    (idx: number) => {
      if (disabled || usedRightIndices.has(idx)) return;
      if (selectedLeft !== null) {
        tryMatch(selectedLeft, idx);
      } else {
        setSelectedRight(selectedRight === idx ? null : idx);
      }
    },
    [disabled, selectedLeft, selectedRight, usedRightIndices, tryMatch],
  );

  const handleSubmit = () => {
    const result = leftItems.map((left, i) => {
      const rightIdx = matches[i];
      return rightIdx !== null ? `${left}-${shuffledRight[rightIdx]}` : '';
    });
    onSubmit(result);
  };

  const handleReset = () => {
    setMatches(leftItems.map(() => null));
    setSelectedLeft(null);
    setSelectedRight(null);
  };

  const allMatched = matches.every((m) => m !== null);
  const matchedCount = matches.filter((m) => m !== null).length;

  const pairColors = [
    { bg: 'bg-blue-100', border: 'border-blue-400', text: 'text-blue-900' },
    { bg: 'bg-emerald-100', border: 'border-emerald-400', text: 'text-emerald-900' },
    { bg: 'bg-amber-100', border: 'border-amber-400', text: 'text-amber-900' },
    { bg: 'bg-rose-100', border: 'border-rose-400', text: 'text-rose-900' },
    { bg: 'bg-violet-100', border: 'border-violet-400', text: 'text-violet-900' },
    { bg: 'bg-cyan-100', border: 'border-cyan-400', text: 'text-cyan-900' },
    { bg: 'bg-orange-100', border: 'border-orange-400', text: 'text-orange-900' },
    { bg: 'bg-teal-100', border: 'border-teal-400', text: 'text-teal-900' },
  ];

  const getColor = (leftIdx: number) => pairColors[leftIdx % pairColors.length];

  const getColorForRight = (rightIdx: number) => {
    const leftIdx = matches.findIndex((m) => m === rightIdx);
    return leftIdx >= 0 ? getColor(leftIdx) : null;
  };

  return (
    <div>
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-4 mb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-lg">🔗</span>
          <span className="font-bold text-indigo-900 text-sm">Match the pairs</span>
        </div>
        <p className="text-xs text-indigo-700 leading-relaxed">
          Tap an item on the <strong>left</strong>, then tap its match on the <strong>right</strong>. Tap a matched pair to undo it.
        </p>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            {leftItems.map((_, i) => (
              <div key={i} className={`w-2.5 h-2.5 rounded-full ${matches[i] !== null ? 'bg-indigo-500' : 'bg-gray-200'}`} />
            ))}
          </div>
          <span className="text-xs text-gray-500 font-medium">{matchedCount}/{leftItems.length}</span>
        </div>
        {matchedCount > 0 && !disabled && (
          <button onClick={handleReset} className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
            ↺ Reset
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-6">
        {/* Left Column */}
        <div className="space-y-2">
          {leftItems.map((item, idx) => {
            const isSelected = selectedLeft === idx;
            const isMatched = matches[idx] !== null;
            const color = isMatched ? getColor(idx) : null;
            return (
              <button
                key={`l-${idx}`}
                onClick={() => handleLeftClick(idx)}
                disabled={disabled}
                className={`w-full text-left px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 transition-all duration-150 ${
                  isMatched && color
                    ? `${color.bg} ${color.border} ${color.text}`
                    : isSelected
                      ? 'bg-indigo-50 border-indigo-500 shadow-md ring-2 ring-indigo-200'
                      : 'bg-white border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                } ${disabled ? 'opacity-70 cursor-default' : 'cursor-pointer active:scale-[0.98]'}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                    isMatched ? `${color!.bg} ${color!.text}` : isSelected ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {isMatched ? '✓' : idx + 1}
                  </span>
                  <span className="text-sm font-medium leading-snug text-gray-900">{highlightVocabulary(item, handleWordClick)}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="space-y-2">
          {shuffledRight.map((item, idx) => {
            const isSelected = selectedRight === idx;
            const isUsed = usedRightIndices.has(idx);
            const color = getColorForRight(idx);
            return (
              <button
                key={`r-${idx}`}
                onClick={() => handleRightClick(idx)}
                disabled={disabled || isUsed}
                className={`w-full text-left px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 transition-all duration-150 ${
                  isUsed && color
                    ? `${color.bg} ${color.border} ${color.text}`
                    : isSelected
                      ? 'bg-indigo-50 border-indigo-500 shadow-md ring-2 ring-indigo-200'
                      : isUsed
                        ? 'bg-gray-50 border-gray-200 opacity-40'
                        : 'bg-white border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                } ${disabled || isUsed ? 'cursor-default' : 'cursor-pointer active:scale-[0.98]'}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                    isUsed && color ? `${color.bg} ${color.text}` : isSelected ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {isUsed ? '✓' : String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm font-medium leading-snug text-gray-900">{highlightVocabulary(item, handleWordClick)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={disabled || !allMatched}
        className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all ${
          disabled || !allMatched
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl active:scale-[0.98]'
        }`}
      >
        {allMatched ? '✓ Submit Matches' : `Match all items (${matchedCount}/${leftItems.length})`}
      </button>
    </div>
  );
}
