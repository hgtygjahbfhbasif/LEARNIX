export type Locale = "en" | "ar";
export type Theme = "dark" | "light";

export interface RankInfo {
  level: number;
  title: string;
  titleAr: string;
  minXp: number;
  nextXp: number;
}

const RANKS: RankInfo[] = [
  { level: 1, title: "Hello World", titleAr: "مرحباً بالعالم", minXp: 0, nextXp: 100 },
  { level: 2, title: "Syntax Scout", titleAr: "مستكشف الصياغة", minXp: 100, nextXp: 250 },
  { level: 3, title: "Loop Runner", titleAr: "عدّاء الحلقات", minXp: 250, nextXp: 500 },
  { level: 4, title: "Bug Crusher", titleAr: "صائد الأخطاء", minXp: 500, nextXp: 900 },
  { level: 5, title: "Stack Builder", titleAr: "بنّاء المكدس", minXp: 900, nextXp: 1400 },
  { level: 6, title: "Algorithm Ace", titleAr: "بارع الخوارزميات", minXp: 1400, nextXp: 2100 },
  { level: 7, title: "Code Architect", titleAr: "مهندس الشيفرة", minXp: 2100, nextXp: 3000 },
  { level: 8, title: "Compiler Legend", titleAr: "أسطورة المترجم", minXp: 3000, nextXp: 5000 },
];

export function getRank(xp: number): RankInfo {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXp) return RANKS[i];
  }
  return RANKS[0];
}

/**
 * Internal links carry the language in the URL ("/ar/..."), so Arabic keeps
 * working even where cookies are blocked (e.g. inside a preview iframe).
 * English URLs stay unprefixed.
 */
export function localePath(locale: Locale, path: string): string {
  if (locale !== "ar") return path;
  if (path === "/" || path === "") return "/ar";
  if (path.startsWith("/#") || path.startsWith("/?")) return `/ar${path.slice(1)}`;
  return `/ar${path}`;
}

export const dict = {
  en: {
    brand: "Learnix",
    navCourses: "Courses",
    navTerminal: "Terminal",
    navGames: "Arcade",
    navSubtitle: "5 languages · 40 lessons",
    heroBadge: "5 languages · 40 interactive lessons · Live Terminal & Arcade",
    heroTitle1: "Learn to code.",
    heroTitle2: "Build, run & streak.",
    heroDesc:
      "Master Python, HTML, JavaScript, C# and C++ with deep bite-sized lessons, a real built-in code terminal, and addictive coding games that build your daily streak.",
    heroCtaStart: "Start with Python",
    heroCtaContinue: "Continue learning",
    heroCtaTerminal: "Open Terminal",
    heroCtaGames: "Play & Earn XP",
    welcomeBack: "Your Coding Streak & Stats",
    completedOf: "completed",
    lessonsWord: "lessons",
    dayStreak: "Day Streak",
    bestStreak: "Best",
    totalXp: "Total XP",
    dailyGoal: "Daily Goal",
    quizStreak: "Quiz Streak",
    terminalRuns: "Code Runs",
    last7Days: "Last 7 days",
    pickLanguage: "Pick your language",
    pickLanguageSub:
      "8 deep lessons per language with runnable terminal challenges & bilingual notes.",
    startCourse: "Start course",
    continueCourse: "Continue",
    reviewCourse: "Review",
    whyLearnix: "Built for speed & flow",
    whyBullets: [
      "Real code execution for Python, JS, C++, HTML & C#",
      "40 deep lessons with Pro Tips & coding challenges",
      "3 addictive coding arcade games with combo multipliers",
      "Full English & Arabic (RTL) + Dark & Light themes",
    ],
    allCourses: "All courses",
    courses: "Courses",
    lessonOf: "Lesson",
    of: "of",
    min: "min",
    completed: "Completed",
    markComplete: "Mark as complete",
    completedUndo: "Completed — tap to undo",
    backToCourse: "Back to",
    proTip: "Pro Tip",
    watchOut: "Watch Out",
    tryInTerminal: "Run in Terminal",
    lessonChallenge: "Hands-On Coding Challenge",
    loadStarter: "Reset starter",
    quizTitle: "Check your understanding",
    quizPassed: "Quiz passed",
    checkAnswer: "Check answer",
    checking: "Checking…",
    nextQuestion: "Next question",
    tryAgain: "Try again",
    correct: "Correct!",
    wrong: "Not quite.",
    previous: "Previous",
    next: "Next",
    courseFinished: "Course finished!",
    backAllCourses: "Back to all courses",
    terminalTitle: "Learnix Live Code Terminal",
    terminalSub:
      "Write real code, pass stdin input, and execute immediately — every clean run feeds your streak.",
    runCode: "Run Code",
    running: "Running…",
    resetCode: "Reset",
    clearOutput: "Clear",
    stdinLabel: "Program Input (stdin)",
    stdinPlaceholder: "Optional lines passed to input() / cin / ReadLine()…",
    outputLabel: "Terminal Output",
    previewLabel: "Live HTML Preview",
    exitCode: "Exit",
    readyPrompt: "Press Run Code (or Ctrl+Enter) to execute your program.",
    examplesLabel: "Load snippet",
    arcadeTitle: "Learnix Coding Arcade",
    arcadeSub:
      "Train your brain with fast-paced coding games. Build combo streaks, beat your high score, and extend your daily streak!",
    allLanguages: "All Languages",
    playNow: "Play Now",
    highScore: "High Score",
    bestCombo: "Best Combo",
    plays: "Plays",
    gameOutputRush: "Output Rush",
    gameOutputRushDesc:
      "60-second blitz! Predict what the code outputs before time runs out. Fast streaks trigger x5 Fever Mode!",
    gameBugHunter: "Bug Hunter",
    gameBugHunterDesc:
      "Inspect broken code, click the buggy line, and apply the right patch under pressure.",
    gameScramble: "Syntax Scramble",
    gameScrambleDesc:
      "Assemble scrambled syntax tokens into valid Python, HTML, JS, C# & C++ statements.",
    score: "Score",
    combo: "Combo",
    timeLeft: "Time",
    lives: "Lives",
    gameOver: "Round Complete!",
    playAgain: "Play Again",
    changeGame: "Back to Arcade",
    soundOn: "Sound On",
    soundOff: "Muted",
    achievementsTitle: "Achievements & Milestones",
    unlocked: "Unlocked",
    locked: "Locked",
    footerTag:
      "Learnix — fast coding lessons, live terminal execution, and streak-powered arcade.",
    arrow: "→",
    backArrow: "←",
    runLive: "▶ Run Live",
    hrs: "hrs",
    quizDone: "quiz ✓",
    noOutput: "(Program finished with no output)",
    keysHint: "Keys: 1 · 2 · 3 · 4",
    newHighScore: "🎉 NEW HIGH SCORE!",
    bugLabel: "Bug",
    puzzleLabel: "Puzzle",
    pts: "pts",
    badgeRush: "60s Blitz · x5 Fever",
    badgeBug: "Debug · 2-Step",
    badgeScramble: "Builder · Combo",
    notFoundTitle: "Page not found",
    notFoundDesc: "The page you're looking for doesn't exist — or never compiled.",
    notFoundBack: "Back to Learnix",
    switchLangTitle: "التبديل للعربية",
    switchLangLabel: "عربي",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    metaTitle: "Learnix — Code, Run & Streak",
    metaDesc:
      "Learn Python, HTML, JavaScript, C# and C++ with 40 deep lessons, a live code terminal, and addictive coding games in English & Arabic.",
    levels: {
      Beginner: "Beginner",
      Intermediate: "Intermediate",
      Advanced: "Advanced",
    },
  },
  ar: {
    brand: "ليرنكس",
    navCourses: "المسارات",
    navTerminal: "الطرفية",
    navGames: "الألعاب",
    navSubtitle: "5 لغات · 40 درساً",
    heroBadge: "5 لغات · 40 درساً تفاعلياً · طرفية برمجية وألعاب",
    heroTitle1: "تعلّم البرمجة.",
    heroTitle2: "طبّق، شغّل، وحافظ على سلسلتك.",
    heroDesc:
      "أتقن بايثون وHTML وجافاسكريبت و#C و++C عبر دروس عميقة ومكثفة، مع طرفية تنفيذ حقيقية وألعاب برمجية مشوّقة تنمّي سلسلتك اليومية.",
    heroCtaStart: "ابدأ ببايثون",
    heroCtaContinue: "واصل التعلّم",
    heroCtaTerminal: "افتح الطرفية",
    heroCtaGames: "العب واكسب XP",
    welcomeBack: "سلسلتك البرمجية وإحصائياتك",
    completedOf: "مكتمل",
    lessonsWord: "دروس",
    dayStreak: "سلسلة الأيام",
    bestStreak: "الأطول",
    totalXp: "مجموع XP",
    dailyGoal: "الهدف اليومي",
    quizStreak: "سلسلة الاختبار",
    terminalRuns: "مرات التشغيل",
    last7Days: "آخر 7 أيام",
    pickLanguage: "اختر لغتك البرمجية",
    pickLanguageSub:
      "8 دروس مفصّلة لكل لغة مع تحديات عملية داخل الطرفية وشرح ثنائي اللغة.",
    startCourse: "ابدأ المسار",
    continueCourse: "متابعة",
    reviewCourse: "مراجعة",
    whyLearnix: "مصمّم للسرعة والإتقان",
    whyBullets: [
      "تشغيل حقيقي لأكواد بايثون وجافاسكريبت و++C وHTML و#C",
      "40 درساً عميقاً مع نصائح احترافية وتحديات عملية",
      "3 ألعاب برمجية مشوّقة بمضاعفات نقاط وسلاسل",
      "دعم كامل للعربية والإنجليزية + الوضع الليلي والنهاري",
    ],
    allCourses: "كل المسارات",
    courses: "المسارات",
    lessonOf: "الدرس",
    of: "من",
    min: "د",
    completed: "مكتمل",
    markComplete: "تحديد كمكتمل",
    completedUndo: "مكتمل — اضغط للتراجع",
    backToCourse: "العودة إلى",
    proTip: "نصيحة احترافية",
    watchOut: "انتبه",
    tryInTerminal: "جرّب في الطرفية",
    lessonChallenge: "تحدّي تطبيقي في الطرفية",
    loadStarter: "إعادة الكود",
    quizTitle: "اختبر فهمك",
    quizPassed: "تم اجتياز الاختبار",
    checkAnswer: "تحقّق من الإجابة",
    checking: "جارٍ التحقّق…",
    nextQuestion: "السؤال التالي",
    tryAgain: "حاول مجدداً",
    correct: "إجابة صحيحة!",
    wrong: "ليست دقيقة.",
    previous: "السابق",
    next: "التالي",
    courseFinished: "أنهيت المسار!",
    backAllCourses: "العودة لكل المسارات",
    terminalTitle: "طرفية ليرنكس البرمجية المباشرة",
    terminalSub:
      "اكتب كوداً حقيقياً ومرّر المدخلات وشغّله فوراً — كل تشغيل ناجح يغذي سلسلتك اليومية.",
    runCode: "تشغيل الكود",
    running: "جارٍ التشغيل…",
    resetCode: "إعادة ضبط",
    clearOutput: "مسح",
    stdinLabel: "مدخلات البرنامج (stdin)",
    stdinPlaceholder: "أسطر اختيارية تُمرّر إلى input() أو cin أو ReadLine()…",
    outputLabel: "مخرجات الطرفية",
    previewLabel: "معاينة HTML مباشرة",
    exitCode: "الحالة",
    readyPrompt: "اضغط تشغيل الكود (أو Ctrl+Enter) لتنفيذ برنامجك.",
    examplesLabel: "أمثلة جاهزة",
    arcadeTitle: "صالة ألعاب ليرنكس البرمجية",
    arcadeSub:
      "درّب عقلك بألعاب برمجية سريعة وممتعة. ابنِ سلاسل مضاعفة، حطّم رقمك القياسي، ومدّد سلسلتك اليومية!",
    allLanguages: "كل اللغات",
    playNow: "العب الآن",
    highScore: "أعلى نتيجة",
    bestCombo: "أقوى كومبو",
    plays: "الجولات",
    gameOutputRush: "سباق المخرجات",
    gameOutputRushDesc:
      "تحدي 60 ثانية! توقّع مخرجات الكود قبل انتهاء الوقت. السلاسل السريعة تفعّل وضع الحمى x5!",
    gameBugHunter: "صائد الأخطاء",
    gameBugHunterDesc:
      "افحص كوداً معطّلاً، انقر على السطر الذي يحتوي الخطأ، واختر الإصلاح الصحيح بسرعة.",
    gameScramble: "ترتيب الصياغة",
    gameScrambleDesc:
      "رتّب قطع الكود المبعثرة لبناء أوامر صحيحة في بايثون وHTML وجافاسكريبت و#C و++C.",
    score: "النقاط",
    combo: "كومبو",
    timeLeft: "الوقت",
    lives: "المحاولات",
    gameOver: "انتهت الجولة!",
    playAgain: "العب مجدداً",
    changeGame: "العودة للألعاب",
    soundOn: "الصوت مفعّل",
    soundOff: "صامت",
    achievementsTitle: "الإنجازات والأوسمة",
    unlocked: "مفتوح",
    locked: "مغلق",
    footerTag:
      "ليرنكس — دروس برمجة سريعة، طرفية تشغيل حقيقية، وألعاب تحافظ على سلسلتك.",
    arrow: "←",
    backArrow: "→",
    runLive: "▶ شغّل مباشرة",
    hrs: "ساعة",
    quizDone: "الاختبار ✓",
    noOutput: "(انتهى البرنامج بدون مخرجات)",
    keysHint: "الاختصارات: 1 · 2 · 3 · 4",
    newHighScore: "🎉 رقم قياسي جديد!",
    bugLabel: "الخطأ",
    puzzleLabel: "اللغز",
    pts: "نقطة",
    badgeRush: "60 ثانية · حمى x5",
    badgeBug: "تصحيح · خطوتان",
    badgeScramble: "بناء · كومبو",
    notFoundTitle: "الصفحة غير موجودة",
    notFoundDesc: "الصفحة التي تبحث عنها غير موجودة، أو لم تُترجَم قط.",
    notFoundBack: "العودة إلى ليرنكس",
    switchLangTitle: "Switch to English",
    switchLangLabel: "EN",
    lightMode: "الوضع النهاري",
    darkMode: "الوضع الليلي",
    metaTitle: "ليرنكس — برمج، شغّل، وحافظ على سلسلتك",
    metaDesc:
      "تعلّم بايثون وHTML وجافاسكريبت و#C و++C عبر 40 درساً عميقاً وطرفية برمجية مباشرة وألعاب برمجية مشوّقة بالعربية والإنجليزية.",
    levels: {
      Beginner: "مبتدئ",
      Intermediate: "متوسط",
      Advanced: "متقدم",
    },
  },
} as const;

export function t(locale: Locale) {
  return dict[locale];
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  titleAr: string;
  desc: string;
  descAr: string;
  unlocked: boolean;
}

export function computeAchievements(stats: {
  xp: number;
  streakDays: number;
  longestStreak: number;
  terminalRuns: number;
  completedCount: number;
  passedQuizzesCount: number;
  bestQuizStreak: number;
  bestGameCombo: number;
  startedCoursesCount: number;
}): Achievement[] {
  return [
    {
      id: "first-run",
      icon: "💻",
      title: "Hello Terminal",
      titleAr: "أول تشغيل",
      desc: "Run code in the terminal",
      descAr: "شغّل كوداً في الطرفية",
      unlocked: stats.terminalRuns >= 1,
    },
    {
      id: "first-lesson",
      icon: "📘",
      title: "First Step",
      titleAr: "الخطوة الأولى",
      desc: "Complete your first lesson",
      descAr: "أكمل درسك الأول",
      unlocked: stats.completedCount >= 1,
    },
    {
      id: "streak-3",
      icon: "🔥",
      title: "On Fire",
      titleAr: "سلسلة مشتعلة",
      desc: "Reach a 3-day streak",
      descAr: "وصلت إلى سلسلة 3 أيام",
      unlocked: Math.max(stats.streakDays, stats.longestStreak) >= 3,
    },
    {
      id: "quiz-streak-5",
      icon: "⚡",
      title: "Sharp Mind",
      titleAr: "ذهن متّقد",
      desc: "Get 5 quiz answers right in a row",
      descAr: "5 إجابات اختبار صحيحة متتالية",
      unlocked: stats.bestQuizStreak >= 5,
    },
    {
      id: "polyglot",
      icon: "🌐",
      title: "Polyglot Coder",
      titleAr: "مبرمج متعدد اللغات",
      desc: "Complete lessons in 3+ languages",
      descAr: "أكمل دروساً في 3 لغات فأكثر",
      unlocked: stats.startedCoursesCount >= 3,
    },
    {
      id: "combo-king",
      icon: "🎮",
      title: "Combo Master",
      titleAr: "سيد الكومبو",
      desc: "Hit a 5x combo in any arcade game",
      descAr: "حقّق كومبو x5 في أي لعبة",
      unlocked: stats.bestGameCombo >= 5,
    },
    {
      id: "runner-10",
      icon: "🚀",
      title: "Lab Rat",
      titleAr: "خبير المختبر",
      desc: "Run code 10+ times in the terminal",
      descAr: "شغّل الأكواد 10 مرات في الطرفية",
      unlocked: stats.terminalRuns >= 10,
    },
    {
      id: "xp-500",
      icon: "🏆",
      title: "Learnix Legend",
      titleAr: "أسطورة ليرنكس",
      desc: "Earn 500+ total XP",
      descAr: "اجمع 500 نقطة XP فأكثر",
      unlocked: stats.xp >= 500,
    },
  ];
}
