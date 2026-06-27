export interface TriviaQuestion {
  question: string;
  answer: string;
}

// Now each letter maps to an ARRAY of questions
export type CategoryData = Record<string, TriviaQuestion[]>;


export const gameDatabase: Record<string, CategoryData> = {
  football: {
    "أ": [
      { question: "بطل كأس العالم 2022 في قطر؟", answer: "الأرجنتين" },
      { question: "نادي إنجليزي يلقب بـ 'المدفعجية'؟", answer: "أرسنال" },
      { question: "لاعب معتزل كان يلقب بـ 'الظاهرة'؟", answer: "أدريانو / أو رونالدو البرازيلي" }
    ],
    "ب": [
      { question: "نادي ألماني يلقب بالبافاري؟", answer: "بايرن ميونخ" },
      { question: "لاعب برتغالي انتقل من مانشستر سيتي إلى الهلال السعودي؟", answer: "بيرناردو سيلفا (أو روبن نيفيز - حسب التحديث)" }
    ],
    "ر": [
      { question: "الهداف التاريخي لدوري أبطال أوروبا؟", answer: "رونالدو (كريستيانو)" },
      { question: "نادي إسباني يلقب بـ 'الميرينغي'؟", answer: "ريال مدريد" }
    ]
  },
  quran: {
    "ب": [
      { question: "أطول سورة في القرآن الكريم؟", answer: "البقرة" },
      { question: "ما هي السورة التي بدأت بـ 'براءة من الله ورسوله'؟", answer: "براءة (التوبة)" }
    ],
  },
  series: {
    "ج": [
        {question: "من مسلسل صراع العروش من فاتل نيد ستارك", answer: "جوفري باراثيون"}
    ]
  }
};