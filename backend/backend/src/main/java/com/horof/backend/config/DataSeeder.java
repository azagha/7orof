package com.horof.backend.config;

import com.horof.backend.model.Question;
import com.horof.backend.repository.QuestionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class DataSeeder implements CommandLineRunner {

    private final QuestionRepository repository;

    public DataSeeder(QuestionRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) throws Exception {
        List<Question> initialQuestions = List.of(

            // ══ FOOTBALL (كرة القدم) ══
            new Question("football", "أ", "نادي إنجليزي لندني يلقب بـ 'المدفعجية'؟", "أرسنال"),
            new Question("football", "أ", "بطل كأس العالم 2022 في قطر؟", "الأرجنتين"),
            new Question("football", "ب", "نادي ألماني كبير يلقب بـ 'البافاري' وحقق السداسية التاريخية؟", "بايرن ميونخ"),
            new Question("football", "ب", "أي لاعب يُلقّب بـ 'فنومينون' وفاز بكأس العالم 3 مرات مع البرازيل؟", "بيليه"),
            new Question("football", "ر", "الهداف التاريخي لدوري أبطال أوروبا؟", "رونالدو (كريستيانو)"),
            new Question("football", "ر", "نادي إسباني يلقب بـ 'الميرينغي'؟", "ريال مدريد"),
            new Question("football", "م", "في أي مدينة أُقيم كأس العالم 2022؟", "الدوحة"),
            new Question("football", "م", "لاعب يُعدّ الأفضل في التاريخ وفاز بأكثر من 8 كرات ذهبية؟", "ميسي"),
            new Question("football", "ن", "كم هدفاً سجّل كريستيانو رونالدو مع المنتخب البرتغالي حتى 2024؟", "130+ هدفاً"),
            new Question("football", "ف", "أي نادٍ يلعب في ملعب أنفيلد؟", "ليفربول"),
            new Question("football", "ب", "هداف كأس العالم على مدى التاريخ؟", "رونالدو البرازيلي (15 هدفاً)"),
            new Question("football", "ك", "النادي الإيطالي الأكثر فوزاً بدوري أبطال أوروبا تاريخياً بعد ريال مدريد؟", "ميلان"),

            // ══ QURAN (القرآن الكريم) ══
            new Question("quran", "ب", "أطول سورة في القرآن الكريم؟", "البقرة"),
            new Question("quran", "ب", "ما هي السورة التي بدأت بـ 'براءة من الله ورسوله'؟", "براءة (التوبة)"),
            new Question("quran", "ي", "كم عدد آيات سورة يس؟", "83 آية"),
            new Question("quran", "ف", "ما هي الآية التي تُسمّى 'سيدة الآيات'؟", "آية الكرسي"),
            new Question("quran", "ك", "ما هي آخر سورة نزلت من القرآن الكريم؟", "النصر"),
            new Question("quran", "أ", "ما هو اسم الملك الذي نزّل القرآن على النبي صلى الله عليه وسلم؟", "جبريل"),
            new Question("quran", "م", "في أي شهر بدأ نزول القرآن الكريم؟", "رمضان"),
            new Question("quran", "س", "كم عدد سور القرآن الكريم؟", "114 سورة"),
            new Question("quran", "ج", "ما هي السورة التي سُميّت بـ 'قلب القرآن'؟", "يس"),
            new Question("quran", "ر", "ما اسم السورة التي تُعادل قراءتها ثلث القرآن؟", "الإخلاص"),

            // ══ GENERAL KNOWLEDGE (معلومات عامة) ══
            new Question("general", "م", "عاصمة جمهورية مصر العربية؟", "القاهرة"),
            new Question("general", "أ", "ما هو أكبر محيط في العالم؟", "المحيط الهادئ"),
            new Question("general", "ع", "من هو أول إنسان وطأت قدماه سطح القمر؟", "نيل أرمسترونج"),
            new Question("general", "ت", "كم عدد قارات العالم؟", "7 قارات"),
            new Question("general", "م", "ما هي أكبر دولة في العالم من حيث المساحة؟", "روسيا"),
            new Question("general", "ل", "ما هي اللغة الأكثر تحدثاً في العالم؟", "الإنجليزية"),
            new Question("general", "ن", "ما هو النهر الأطول في العالم؟", "النيل"),
            new Question("general", "ب", "كم عدد أضلاع المثلث؟", "ثلاثة"),
            new Question("general", "ج", "ما هو الجهاز المسؤول عن ضخ الدم في جسم الإنسان؟", "القلب"),
            new Question("general", "ح", "ما هو الجبل الأعلى في العالم؟", "إيفرست"),

            // ══ HISTORY (تاريخ) ══
            new Question("history", "أ", "من هو أول خليفة في الإسلام؟", "أبو بكر الصديق"),
            new Question("history", "ب", "متى سقطت دولة الاتحاد السوفيتي؟", "1991م"),
            new Question("history", "م", "من اخترع المطبعة؟", "يوهانس غوتنبرغ"),
            new Question("history", "ح", "في أي عام اندلعت الحرب العالمية الأولى؟", "1914م"),
            new Question("history", "ن", "من هو الفاتح العثماني لمدينة القسطنطينية؟", "محمد الثاني (الفاتح)"),
            new Question("history", "ص", "ما هو اسم الصحيفة التي أبرمها النبي ﷺ في المدينة المنورة؟", "وثيقة المدينة"),
            new Question("history", "ف", "من هو أول رئيس للولايات المتحدة الأمريكية؟", "جورج واشنطن"),
            new Question("history", "ق", "في أي القرون بنيت الأهرامات المصرية؟", "القرن السادس والعشرون قبل الميلاد"),
            new Question("history", "ع", "ما هي الدولة التي أطلقت أول قمر صناعي في الفضاء؟", "الاتحاد السوفيتي"),
            new Question("history", "س", "من أسّس مدينة القاهرة؟", "جوهر الصقلي"),

            // ══ MOVIES (أفلام) ══
            new Question("movies", "ت", "أي فيلم حصل على أكبر عدد من جوائز أوسكار في التاريخ؟", "تيتانيك / بن هور / عودة الملك"),
            new Question("movies", "أ", "من يُصوّت الشخصية الرئيسية في فيلم 'أسد الملك' Simba؟", "متغيّر حسب الإصدار"),
            new Question("movies", "ج", "ما هو اسم شركة الإنتاج وراء أفلام Marvel؟", "Marvel Studios"),
            new Question("movies", "ب", "في فيلم 'The Dark Knight'، من قدّم دور الجوكر؟", "هيث ليدجر"),
            new Question("movies", "ح", "ما هو أعلى فيلم إيرادات في التاريخ؟", "أفاتار"),
            new Question("movies", "م", "ما هو اسم الفيلم الذي ظهر فيه شخصية 'جاك سبارو'؟", "قراصنة الكاريبي"),
            new Question("movies", "س", "في أي سلسلة أفلام تظهر شخصية 'ميدالايون' من قِبل عائلة ستارك؟", "صراع العروش (مسلسل)"),
            new Question("movies", "ل", "من أخرج فيلم 'العراب' (The Godfather)؟", "فرانسيس فورد كوبولا"),
            new Question("movies", "ف", "ما هو الفيلم الذي تدور أحداثه على متن سفينة تيتانيك؟", "تيتانيك"),
            new Question("movies", "ش", "ما اسم الشخصية التي يؤدي دورها ليوناردو ديكابريو في 'Inception'؟", "دوم كوب"),

            // ══ SCIENCE (علوم) ══
            new Question("science", "ذ", "ما هو الرمز الكيميائي للذهب؟", "Au"),
            new Question("science", "أ", "ما هي أسرع خلية حيوانية في الحركة؟", "الحيوان المنوي"),
            new Question("science", "م", "ما هو عدد المجرّات المقدّر في الكون؟", "تريليونات"),
            new Question("science", "ض", "كم تساوي سرعة الضوء تقريباً؟", "300,000 كم/ثانية"),
            new Question("science", "ج", "ما هو الجزء الأصغر في الذرة؟", "الكوارك"),
            new Question("science", "ك", "كم تبلغ درجة حرارة الشمس على سطحها؟", "5500 درجة مئوية"),
            new Question("science", "ح", "ما هو الغاز الأكثر وفرة في الغلاف الجوي للأرض؟", "النيتروجين"),
            new Question("science", "م", "من صاغ نظرية النسبية؟", "ألبرت أينشتاين"),
            new Question("science", "ب", "ما هي أصغر وحدة للحياة؟", "الخلية"),
            new Question("science", "ن", "ما اسم العالِم الذي اكتشف قانون الجاذبية؟", "إسحاق نيوتن"),

            // ══ GEOGRAPHY (جغرافيا) ══
            new Question("geography", "م", "ما هي أكبر دولة عربية من حيث المساحة؟", "الجزائر"),
            new Question("geography", "ب", "ما هو أطول جبل في جزيرة العرب؟", "جبل النبي شعيب (اليمن)"),
            new Question("geography", "ع", "ما هي عاصمة المملكة العربية السعودية؟", "الرياض"),
            new Question("geography", "ن", "أين يقع نهر الأمازون؟", "أمريكا الجنوبية"),
            new Question("geography", "ب", "ما هو أعمق بحيرة في العالم؟", "بحيرة بايكال"),
            new Question("geography", "أ", "ما هي أكبر قارة في العالم؟", "آسيا"),
            new Question("geography", "ص", "ما هو أكبر صحراء في العالم؟", "الصحراء الكبرى (أفريقيا)"),
            new Question("geography", "ق", "كم عدد دول القارة الأفريقية؟", "54 دولة"),
            new Question("geography", "ت", "ما عاصمة تركيا؟", "أنقرة"),
            new Question("geography", "م", "أين يقع برج إيفل؟", "باريس، فرنسا"),

            // ══ SPORTS (رياضة) ══
            new Question("sports", "م", "من هو الرياضي الأكثر حصولاً على ميداليات ذهبية أولمبية في التاريخ؟", "مايكل فيلبس"),
            new Question("sports", "ت", "كم طول ملعب التنس الكامل؟", "23.77 متر"),
            new Question("sports", "ب", "كم عدد لاعبي فريق كرة السلة في الملعب؟", "5 لاعبين"),
            new Question("sports", "أ", "في أي عام أُقيمت أول دورة أولمبية حديثة؟", "1896م"),
            new Question("sports", "ج", "ما هي لعبة المضرب الأكثر شعبية في اليابان؟", "البيسبول / طاولة بينغ-بونغ"),
            new Question("sports", "س", "كم عدد لاعبي فريق كرة القدم في الملعب؟", "11 لاعباً"),
            new Question("sports", "ر", "من هو صاحب أكبر عدد ألقاب في بطولة ويمبلدون للتنس رجالاً؟", "نوفاك ديوكوفيتش"),
            new Question("sports", "ف", "كم عدد حلقات المنافسة في رياضة الجودو؟", "7 حلقات للحزام"),
            new Question("sports", "ك", "ما هي الدولة التي اخترعت رياضة الكريكيت؟", "إنجلترا"),
            new Question("sports", "ح", "كم تبلغ مدة مباراة كرة القدم الرسمية؟", "90 دقيقة")
        );

        List<Question> newQuestions = initialQuestions.stream()
            .filter(q -> !repository.existsByQuestionText(q.getQuestionText()))
            .collect(Collectors.toList());

        if (!newQuestions.isEmpty()) {
            repository.saveAll(newQuestions);
            System.out.println("🚀 Seeded " + newQuestions.size() + " new questions across all categories!");
        } else {
            System.out.println("✅ All seed questions already exist. No new records added.");
        }
    }
}