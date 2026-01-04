import { useState, useEffect, Fragment } from 'react';

interface WordBankQuestionProps {
  passage: string; // Text with **__(26)__** markers
  wordList: { [key: string]: string }; // { a: "word1", b: "word2", ... }
  gapAnswers: { gap: number; answer: string; answerWord: string; explanation?: string }[];
  onAnswerChange: (answers: { [gap: number]: string }) => void;
  answers: { [gap: number]: string }; // Current answers
  feedback: 'correct' | 'incorrect' | null;
  showExplanations?: boolean;
}

export default function WordBankQuestion({
  passage,
  wordList,
  gapAnswers,
  onAnswerChange,
  answers,
  feedback,
  showExplanations = false
}: WordBankQuestionProps) {
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());
  const [selectedGap, setSelectedGap] = useState<number | null>(null);

  // Update usedWords when answers change
  useEffect(() => {
    const used = new Set<string>();
    Object.values(answers).forEach(ans => {
      if (ans) used.add(ans);
    });
    setUsedWords(used);
  }, [answers]);

  // Parse passage to find gaps - TRULY INLINE rendering
  const renderPassageWithGaps = () => {
    // Match patterns like **__(26)__** or __(26)__
    const gapPattern = /\*?\*?__\((\d+)\)__\*?\*?/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = gapPattern.exec(passage)) !== null) {
      // Add text before the gap
      if (match.index > lastIndex) {
        const textBefore = passage.slice(lastIndex, match.index);
        parts.push(<Fragment key={`text-${lastIndex}`}>{textBefore}</Fragment>);
      }

      const gapNumber = parseInt(match[1]);
      const currentAnswer = answers[gapNumber] || '';
      const gapAnswer = gapAnswers.find(g => g.gap === gapNumber);
      const isCorrect = feedback && gapAnswer && currentAnswer.toLowerCase() === gapAnswer.answerWord.toLowerCase();
      const isIncorrect = feedback && gapAnswer && currentAnswer && currentAnswer.toLowerCase() !== gapAnswer.answerWord.toLowerCase();
      const isSelected = selectedGap === gapNumber;

      // Determine colors
      let bgColor = '#f3f4f6'; // gray-100
      let borderColor = '#d1d5db'; // gray-300
      let textColor = '#9ca3af'; // gray-400
      let borderStyle = 'dashed';

      if (currentAnswer) {
        bgColor = '#fef3c7'; // yellow-100
        borderColor = '#f59e0b'; // yellow-500
        textColor = '#1f2937'; // gray-800
        borderStyle = 'solid';
      }
      if (isSelected && !feedback) {
        borderColor = '#6366f1'; // indigo-500
        bgColor = '#eef2ff'; // indigo-50
      }
      if (feedback) {
        if (isCorrect) {
          bgColor = '#dcfce7'; // green-100
          borderColor = '#22c55e'; // green-500
          textColor = '#166534'; // green-800
        } else if (isIncorrect) {
          bgColor = '#fee2e2'; // red-100
          borderColor = '#ef4444'; // red-500
          textColor = '#991b1b'; // red-800
        }
      }

      parts.push(
        <span
          key={`gap-${gapNumber}`}
          onClick={() => !feedback && handleGapClick(gapNumber)}
          style={{
            display: 'inline',
            padding: '2px 8px',
            margin: '0 2px',
            minWidth: '70px',
            borderRadius: '4px',
            border: `2px ${borderStyle} ${borderColor}`,
            backgroundColor: bgColor,
            color: textColor,
            fontWeight: '600',
            fontSize: '0.95em',
            cursor: feedback ? 'default' : 'pointer',
            verticalAlign: 'baseline',
            whiteSpace: 'nowrap'
          }}
          title={`Gap ${gapNumber} - Click to ${currentAnswer ? 'clear' : 'select'}`}
        >
          <span style={{ fontSize: '0.7em', color: '#6b7280', marginRight: '4px' }}>({gapNumber})</span>
          {currentAnswer || '______'}
          {feedback && isIncorrect && gapAnswer && (
            <span style={{ color: '#16a34a', marginLeft: '4px', fontSize: '0.85em' }}>→{gapAnswer.answerWord}</span>
          )}
        </span>
      );

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < passage.length) {
      parts.push(<Fragment key={`text-final`}>{passage.slice(lastIndex)}</Fragment>);
    }

    return parts;
  };

  const handleWordSelect = (_letter: string, word: string) => {
    if (feedback) return; // Don't allow changes after feedback

    // If word is already used, find which gap has it and clear it
    const gaps = gapAnswers.map(g => g.gap).sort((a, b) => a - b);
    const existingGap = gaps.find(gap => answers[gap] === word);
    if (existingGap) {
      const newAnswers = { ...answers };
      delete newAnswers[existingGap];
      onAnswerChange(newAnswers);
      setSelectedGap(null);
      return;
    }

    // If a gap is selected, fill that one
    if (selectedGap !== null && !answers[selectedGap]) {
      onAnswerChange({ ...answers, [selectedGap]: word });
      // Move to next empty gap
      const nextEmpty = gaps.find(g => g > selectedGap && !answers[g]);
      setSelectedGap(nextEmpty || null);
      return;
    }

    // Find first empty gap
    let targetGap: number | null = null;
    for (const gap of gaps) {
      if (!answers[gap]) {
        targetGap = gap;
        break;
      }
    }

    if (targetGap !== null) {
      onAnswerChange({ ...answers, [targetGap]: word });
    }
  };

  const handleGapClick = (gapNumber: number) => {
    if (feedback) return;
    
    // If gap has an answer, clear it
    if (answers[gapNumber]) {
      const newAnswers = { ...answers };
      delete newAnswers[gapNumber];
      onAnswerChange(newAnswers);
      setSelectedGap(gapNumber); // Select this gap for next word
    } else {
      // Select this gap
      setSelectedGap(gapNumber === selectedGap ? null : gapNumber);
    }
  };

  // Sort word list entries
  const sortedWords = Object.entries(wordList).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="space-y-4">
      {/* Instructions */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-300 rounded-lg p-3">
        <h4 className="text-sm font-bold text-indigo-900 mb-1 flex items-center">
          📋 Teil 2: Sprachbausteine
        </h4>
        <p className="text-xs text-indigo-800">
          Click a word from the bank to fill gaps in order, or click a gap first to select it. Click filled gaps to clear them.
        </p>
      </div>

      {/* Passage with INLINE gaps */}
      <div className="bg-white rounded-lg border-2 border-gray-300 p-4 sm:p-6 shadow-inner">
        <p style={{ 
          fontSize: '1.05rem', 
          lineHeight: '2.4',
          color: '#1f2937',
          wordWrap: 'break-word'
        }}>
          {renderPassageWithGaps()}
        </p>
      </div>

      {/* Word Bank */}
      <div className="bg-gray-50 rounded-lg border-2 border-gray-300 p-3">
        <h4 className="text-xs font-bold text-gray-700 mb-2 flex items-center justify-between">
          <span>📝 Word Bank</span>
          {selectedGap && <span className="text-indigo-600">Filling gap ({selectedGap})</span>}
        </h4>
        <div className="flex flex-wrap gap-2">
          {sortedWords.map(([letter, word]) => {
            const isUsed = usedWords.has(word);
            return (
              <button
                key={letter}
                onClick={() => handleWordSelect(letter, word)}
                disabled={feedback !== null}
                className={`
                  px-2 py-1 rounded border-2 text-sm font-medium transition-all
                  ${isUsed
                    ? 'bg-gray-200 border-gray-400 text-gray-400 line-through'
                    : 'bg-white border-indigo-300 text-indigo-900 hover:bg-indigo-50 hover:border-indigo-500'
                  }
                  ${feedback ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}
                `}
              >
                <span className="text-xs text-gray-400 mr-1">{letter})</span>
                {word}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact progress */}
      <div className="flex items-center justify-between text-xs text-gray-600 px-1">
        <span>✅ {Object.keys(answers).length}/{gapAnswers.length} filled</span>
        <span>📦 {sortedWords.length - usedWords.size} words left</span>
      </div>

      {/* Show explanations after feedback */}
      {feedback && showExplanations && (
        <div className="bg-blue-50 rounded-lg border border-blue-300 p-3">
          <h4 className="text-sm font-bold text-blue-900 mb-2">💡 Explanations</h4>
          <div className="space-y-1 text-sm">
            {gapAnswers.filter(g => g.explanation).map(g => (
              <div key={g.gap} className="text-blue-800">
                <span className="font-mono text-xs">({g.gap})</span> {g.answerWord}: {g.explanation}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
