import { useState, useRef, useEffect, Fragment } from 'react';

interface ClozeQuestionProps {
  passage: string; // Text with {blank} markers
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
  handleWordClick
}: ClozeQuestionProps) {
  // Parse passage to find blanks
  const parts = passage.split(/\{blank\d*\}/);
  const numBlanks = parts.length - 1;

  // State for each blank's answer
  const [answers, setAnswers] = useState<string[]>(Array(numBlanks).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0] && !disabled) {
      inputRefs.current[0].focus();
    }
  }, [disabled]);

  const handleInputChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleKeyPress = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Move to next input or submit if last
      if (index < numBlanks - 1) {
        inputRefs.current[index + 1]?.focus();
      } else {
        handleSubmit();
      }
    }
  };

  const handleSubmit = () => {
    // Only submit if all blanks are filled
    if (answers.every(ans => ans.trim())) {
      onSubmit(answers);
    }
  };

  const allFilled = answers.every(ans => ans.trim());

  return (
    <div>
      <div className="bg-orange-50 border border-orange-300 rounded-lg p-4 mb-6">
        <p className="text-sm text-orange-800">
          <strong>📄 Cloze Passage:</strong> Fill in the blanks directly in the text below. 
          Press Enter to move to the next blank.
        </p>
      </div>

      {/* Passage with TRULY inline inputs - using inline CSS for proper flow */}
      <div className="mb-6 p-4 sm:p-6 bg-white rounded-lg border-2 border-gray-300">
        <p style={{ 
          fontSize: '1.1rem', 
          lineHeight: '2.2',
          color: '#1f2937',
          wordWrap: 'break-word'
        }}>
          {parts.map((part, index) => (
            <Fragment key={index}>
              {/* Text part - render inline */}
              {highlightVocabulary(part, handleWordClick)}
              
              {/* Input for blank (if not the last part) - truly inline */}
              {index < parts.length - 1 && (
                <input
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  value={answers[index]}
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  onKeyPress={(e) => handleKeyPress(index, e)}
                  disabled={disabled}
                  placeholder={`(${index + 1})`}
                  style={{
                    display: 'inline',
                    width: answers[index].trim() ? `${Math.max(60, answers[index].length * 10 + 20)}px` : '60px',
                    minWidth: '60px',
                    maxWidth: '150px',
                    padding: '2px 6px',
                    margin: '0 4px',
                    border: answers[index].trim() ? '2px solid #f59e0b' : '2px dashed #9ca3af',
                    borderRadius: '4px',
                    backgroundColor: answers[index].trim() ? '#fef3c7' : '#f9fafb',
                    textAlign: 'center',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#1f2937',
                    outline: 'none',
                    verticalAlign: 'baseline',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#6366f1';
                    e.target.style.boxShadow = '0 0 0 2px rgba(99, 102, 241, 0.3)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = answers[index].trim() ? '#f59e0b' : '#9ca3af';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              )}
            </Fragment>
          ))}
        </p>
      </div>

      {/* Progress indicator */}
      <div className="mb-4 flex items-center justify-between px-2">
        <div className="text-sm text-gray-600">
          <span className="font-semibold">{answers.filter(a => a.trim()).length}</span> of <span className="font-semibold">{numBlanks}</span> blanks filled
        </div>
        <div className="flex gap-1">
          {answers.map((answer, idx) => (
            <div
              key={idx}
              className={`w-3 h-3 rounded-full border transition-all ${
                answer.trim() 
                  ? 'bg-green-500 border-green-600' 
                  : 'bg-gray-200 border-gray-300'
              }`}
              title={`Blank ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={disabled || !allFilled}
        className={`w-full py-4 rounded-lg font-semibold text-lg transition-all ${
          disabled || !allFilled
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl'
        }`}
      >
        {allFilled ? 'Submit Answers' : `Fill all ${numBlanks} blanks to submit`}
      </button>
    </div>
  );
}
