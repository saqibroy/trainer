import { useState, useRef, useEffect, Fragment } from 'react';

interface ClozeQuestionProps {
  passage: string;
  onSubmit: (answers: string[]) => void;
  disabled: boolean;
  highlightVocabulary: (text: string, onClick: (vocab: any) => void) => React.ReactNode;
  handleWordClick: (vocab: any) => void;
}

export default function ClozeQuestion({
  passage,
  onSubmit,
  disabled,
  highlightVocabulary,
  handleWordClick,
}: ClozeQuestionProps) {
  const parts = passage.split(/\{blank\d*\}/);
  const numBlanks = parts.length - 1;
  const [answers, setAnswers] = useState<string[]>(Array(numBlanks).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (inputRefs.current[0] && !disabled) {
      inputRefs.current[0].focus();
    }
  }, [disabled]);

  // Reset answers when passage changes
  useEffect(() => {
    setAnswers(Array(numBlanks).fill(''));
  }, [passage, numBlanks]);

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
        onSubmit(answers);
      }
    } else if (e.key === 'Tab' && !e.shiftKey && index < numBlanks - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === 'Tab' && e.shiftKey && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }
  };

  const allFilled = answers.every((a) => a.trim());
  const filledCount = answers.filter((a) => a.trim()).length;

  return (
    <div>
      {/* Instructions */}
      <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-4 mb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-lg">📄</span>
          <span className="font-bold text-orange-900 text-sm">Cloze Passage</span>
        </div>
        <p className="text-xs text-orange-700 leading-relaxed">
          Fill in the blanks in the text. Press <strong>Enter</strong> or <strong>Tab</strong> to move to the next blank.
        </p>
      </div>

      {/* Passage with inline inputs */}
      <div className="mb-5 p-4 sm:p-6 bg-white rounded-xl border-2 border-gray-200 shadow-sm">
        <div
          style={{
            fontSize: '1.05rem',
            lineHeight: '2.6',
            color: '#1f2937',
            wordWrap: 'break-word',
          }}
        >
          {parts.map((part, index) => (
            <Fragment key={index}>
              <span className="whitespace-pre-wrap">{highlightVocabulary(part, handleWordClick)}</span>
              {index < numBlanks && (
                <span className="inline-flex items-baseline mx-0.5">
                  <span className="text-[10px] text-gray-400 font-bold mr-0.5">{index + 1}</span>
                  <input
                    ref={(el) => { inputRefs.current[index] = el; }}
                    type="text"
                    value={answers[index]}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={disabled}
                    placeholder="________"
                    className={`inline-block w-auto min-w-[5ch] max-w-[14ch] px-2 py-0.5 border-2 rounded-lg text-center font-semibold text-sm transition-all outline-none ${
                      disabled
                        ? 'bg-gray-100 border-gray-300 text-gray-500'
                        : answers[index].trim()
                          ? 'bg-amber-50 border-amber-400 text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'
                          : 'bg-gray-50 border-gray-300 border-dashed text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:bg-white'
                    }`}
                    style={{
                      width: answers[index].trim() ? `${Math.max(5, answers[index].length + 2)}ch` : '7ch',
                    }}
                  />
                </span>
              )}
            </Fragment>
          ))}
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            {answers.map((a, i) => (
              <div
                key={i}
                className={`w-2.5 h-2.5 rounded-full transition-colors ${a.trim() ? 'bg-green-500' : 'bg-gray-200'}`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 font-medium">{filledCount}/{numBlanks} filled</span>
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={() => onSubmit(answers)}
        disabled={disabled || !allFilled}
        className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all ${
          disabled || !allFilled
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl active:scale-[0.98]'
        }`}
      >
        {allFilled ? '✓ Submit Answers' : `Fill all blanks (${filledCount}/${numBlanks})`}
      </button>
    </div>
  );
}
