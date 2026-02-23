import { useState, useCallback } from 'react';

interface OrderQuestionProps {
  words: string[];
  onSubmit: (sentence: string) => void;
  disabled: boolean;
  highlightVocabulary: (text: string, onClick: (vocab: any) => void) => React.ReactNode;
  handleWordClick: (vocab: any) => void;
}

export default function OrderQuestion({
  words,
  onSubmit,
  disabled,
  highlightVocabulary,
  handleWordClick,
}: OrderQuestionProps) {
  // Available pool (not yet placed)
  const [pool, setPool] = useState<{ id: number; word: string }[]>(
    () => words.map((w, i) => ({ id: i, word: w })).sort(() => Math.random() - 0.5)
  );
  // Sentence being built (ordered)
  const [sentence, setSentence] = useState<{ id: number; word: string }[]>([]);

  const addToSentence = useCallback(
    (item: { id: number; word: string }) => {
      if (disabled) return;
      setPool((prev) => prev.filter((p) => p.id !== item.id));
      setSentence((prev) => [...prev, item]);
    },
    [disabled],
  );

  const removeFromSentence = useCallback(
    (item: { id: number; word: string }) => {
      if (disabled) return;
      setSentence((prev) => prev.filter((p) => p.id !== item.id));
      setPool((prev) => [...prev, item]);
    },
    [disabled],
  );

  const handleReset = () => {
    setSentence([]);
    setPool(words.map((w, i) => ({ id: i, word: w })).sort(() => Math.random() - 0.5));
  };

  const handleSubmit = () => {
    onSubmit(sentence.map((s) => s.word).join(' '));
  };

  const allPlaced = pool.length === 0;

  return (
    <div>
      {/* Instructions */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-4 mb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-lg">🧩</span>
          <span className="font-bold text-purple-900 text-sm">Build the sentence</span>
        </div>
        <p className="text-xs text-purple-700 leading-relaxed">
          Tap words below to add them to your sentence. Tap words in your sentence to remove them.
        </p>
      </div>

      {/* Built Sentence Area */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Your Sentence</span>
          {sentence.length > 0 && !disabled && (
            <button
              onClick={handleReset}
              className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              ↺ Reset
            </button>
          )}
        </div>
        <div className={`min-h-[72px] p-3 rounded-xl border-2 transition-colors ${
          sentence.length > 0
            ? 'bg-white border-indigo-300'
            : 'bg-gray-50 border-gray-200 border-dashed'
        }`}>
          {sentence.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {sentence.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => removeFromSentence(item)}
                  disabled={disabled}
                  className={`group relative px-3.5 py-2 rounded-lg border-2 border-indigo-300 bg-indigo-50 text-indigo-900 font-semibold text-sm transition-all ${
                    disabled ? 'cursor-default' : 'hover:bg-red-50 hover:border-red-300 hover:text-red-700 cursor-pointer active:scale-95'
                  }`}
                >
                  <span className="text-[10px] text-indigo-400 absolute -top-1.5 -left-1.5 bg-white rounded-full w-4 h-4 flex items-center justify-center border border-indigo-200 font-bold">
                    {idx + 1}
                  </span>
                  {highlightVocabulary(item.word, handleWordClick)}
                  {!disabled && (
                    <span className="hidden group-hover:inline ml-1.5 text-red-400 text-xs">✕</span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-12 text-gray-400 text-sm">
              Tap words below to build your sentence...
            </div>
          )}
        </div>

        {/* Sentence Preview */}
        {sentence.length > 0 && (
          <div className="mt-2 px-2">
            <p className="text-sm text-gray-600 italic">
              "{sentence.map((s) => s.word).join(' ')}"
            </p>
          </div>
        )}
      </div>

      {/* Word Pool */}
      <div className="mb-6">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Available Words</span>
        <div className={`min-h-[56px] p-3 rounded-xl border-2 ${
          pool.length > 0 ? 'bg-amber-50/50 border-amber-200' : 'bg-green-50 border-green-200'
        }`}>
          {pool.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {pool.map((item) => (
                <button
                  key={item.id}
                  onClick={() => addToSentence(item)}
                  disabled={disabled}
                  className={`px-3.5 py-2 rounded-lg border-2 border-amber-300 bg-white text-gray-900 font-semibold text-sm transition-all ${
                    disabled ? 'cursor-default opacity-70' : 'hover:bg-amber-100 hover:border-amber-400 cursor-pointer shadow-sm hover:shadow active:scale-95'
                  }`}
                >
                  {highlightVocabulary(item.word, handleWordClick)}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-8 text-green-600 text-sm font-medium">
              ✓ All words placed!
            </div>
          )}
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={disabled || !allPlaced}
        className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all ${
          disabled || !allPlaced
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl active:scale-[0.98]'
        }`}
      >
        {allPlaced ? '✓ Submit Sentence' : `Place all words (${sentence.length}/${words.length})`}
      </button>
    </div>
  );
}
