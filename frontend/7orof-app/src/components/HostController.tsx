import { useState, useEffect } from 'react';

// ── TYPES ──
interface TriviaQuestion {
  id: number;
  category: string;
  letter: string;
  questionText: string;
  answer: string;
}

interface HostControllerProps {
  category: string;
}

const alphabet = ["أ", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن","ه","و","ي"];

export default function HostController({ category }: HostControllerProps) {
  const [expandedLetter, setExpandedLetter] = useState<string | null>(null);
  const [questionIndices, setQuestionIndices] = useState<Record<string, number>>({});
  
  // This will now hold our questions grouped by letter
  const [randomizedQuestions, setRandomizedQuestions] = useState<Record<string, TriviaQuestion[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    
    // ── FETCH FROM YOUR SPRING BOOT BACKEND ──
    fetch(`http://${window.location.hostname}:8080/api/questions/category/${category}`)
      .then(res => res.json())
      .then((data: TriviaQuestion[]) => {
        // Group the flat list from Java into { "أ": [...], "ب": [...] }
        const grouped: Record<string, TriviaQuestion[]> = {};
        
        data.forEach(q => {
          if (!grouped[q.letter]) grouped[q.letter] = [];
          grouped[q.letter].push(q);
        });

        // Shuffle each group
        Object.keys(grouped).forEach(letter => {
          grouped[letter] = grouped[letter].sort(() => Math.random() - 0.5);
        });

        setRandomizedQuestions(grouped);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch questions:", err);
        setLoading(false);
      });
  }, [category]);

  const handleNextQuestion = (letter: string, totalQuestions: number) => {
    setQuestionIndices(prev => ({
      ...prev,
      [letter]: ((prev[letter] || 0) + 1) % totalQuestions
    }));
  };

  if (loading) {
    return <div className="fixed inset-0 bg-[#04060b] flex items-center justify-center text-white font-bold">جاري تحميل الأسئلة...</div>;
  }

  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#04060b] text-white p-4" style={{ fontFamily: "'Cairo', sans-serif" }}>
      <div className="sticky top-0 z-50 bg-[#04060b] pb-4 pt-2 border-b border-white/10 mb-6 text-center">
        <h1 className="text-3xl font-black text-orange-500">لوحة التحكم</h1>
        <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">{category}</p>
      </div>

      <div className="flex flex-col gap-3 pb-20">
        {alphabet.map((letter) => {
          const isExpanded = expandedLetter === letter;
          const questions = randomizedQuestions[letter] || [];
          const currentIndex = questionIndices[letter] || 0;
          const currentTrivia = questions[currentIndex];

          return (
            <div key={letter} className={`rounded-2xl transition-all border ${isExpanded ? 'border-orange-500 bg-white/10' : 'border-white/10 bg-white/5'}`}>
              <button onClick={() => setExpandedLetter(isExpanded ? null : letter)} className="w-full flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <span className="text-3xl font-black">{letter}</span>
                  {questions.length > 1 && isExpanded && (
                    <span className="text-[10px] bg-orange-500/20 px-2 py-1 rounded-md text-orange-500 font-bold">
                      سؤال {currentIndex + 1} من {questions.length}
                    </span>
                  )}
                </div>
                <span className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
              </button>

              {isExpanded && (
                <div className="p-4 pt-0 border-t border-white/10 mt-2">
                  <div className="mb-4 mt-3">
                    <span className="text-xs font-bold text-gray-500 uppercase block mb-1">السؤال</span>
                    <p className="text-lg font-bold text-gray-200">
                      {currentTrivia ? currentTrivia.questionText : "لا توجد أسئلة متوفرة"}
                    </p>
                  </div>
                  
                  {currentTrivia && (
                    <div className="bg-[#0a0f1a] rounded-xl p-3 border border-green-500/30 mb-4">
                      <span className="text-xs font-bold text-green-500 uppercase block mb-1">الجواب</span>
                      <p className="text-xl font-black text-white">{currentTrivia.answer}</p>
                    </div>
                  )}

                  {questions.length > 1 && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleNextQuestion(letter, questions.length); }}
                      className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-orange-500 font-black"
                    >
                      🔄 سؤال عشوائي آخر
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}