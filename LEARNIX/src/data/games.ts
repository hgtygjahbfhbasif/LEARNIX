import type { Lang } from "@/lib/highlight";

export interface OutputChallenge {
  id: string;
  lang: Lang;
  code: string;
  question: string;
  questionAr: string;
  options: string[];
  answer: number;
  explain: string;
  explainAr: string;
}

export interface BugChallenge {
  id: string;
  lang: Lang;
  title: string;
  titleAr: string;
  lines: string[];
  bugLine: number; // 0-indexed
  fixes: string[];
  correctFix: number;
  explain: string;
  explainAr: string;
}

export interface ScrambleChallenge {
  id: string;
  lang: Lang;
  prompt: string;
  promptAr: string;
  tokens: string[]; // correct order
}

export const OUTPUT_CHALLENGES: OutputChallenge[] = [
  // Python
  {
    id: "py-o1",
    lang: "python",
    code: 'x = [10, 20, 30, 40]\nprint(x[-2])',
    question: "What does this print?",
    questionAr: "ماذا يطبع هذا الكود؟",
    options: ["20", "30", "40", "IndexError"],
    answer: 1,
    explain: "Negative index -1 is the last item (40), so -2 is 30.",
    explainAr: "الفهرس السالب -1 هو الأخير (40)، لذا -2 يساوي 30.",
  },
  {
    id: "py-o2",
    lang: "python",
    code: 's = "Learnix"\nprint(s[1:4])',
    question: "What is the output?",
    questionAr: "ما الناتج المطبوع؟",
    options: ["Lea", "ear", "earn", "arn"],
    answer: 1,
    explain: "Slicing [1:4] takes indices 1, 2, 3: 'e', 'a', 'r'.",
    explainAr: "التقطيع [1:4] يأخذ الفهارس 1 و 2 و 3 أي 'ear'.",
  },
  {
    id: "py-o3",
    lang: "python",
    code: 'print(9 // 2, 9 % 2)',
    question: "What prints to stdout?",
    questionAr: "ماذا يظهر في المخرجات؟",
    options: ["4.5 1", "4 1", "4 0", "5 1"],
    answer: 1,
    explain: "// is floor division (4) and % is remainder (1).",
    explainAr: "القسمة الصحيحة // تعطي 4 والباقي % يعطي 1.",
  },
  {
    id: "py-o4",
    lang: "python",
    code: 'nums = [1, 2, 3]\nprint([n * n for n in nums if n > 1])',
    question: "What list is printed?",
    questionAr: "ما القائمة المطبوعة؟",
    options: ["[1, 4, 9]", "[4, 9]", "[2, 3]", "[4]"],
    answer: 1,
    explain: "Only 2 and 3 satisfy n > 1; squaring gives [4, 9].",
    explainAr: "فقط 2 و 3 أكبر من 1، وتربيعهما يعطي [4, 9].",
  },
  // HTML
  {
    id: "html-o1",
    lang: "html",
    code: '<ol start="3">\n  <li>Py</li>\n  <li>JS</li>\n</ol>',
    question: "What number appears next to JS?",
    questionAr: "ما الرقم الذي يظهر بجانب JS؟",
    options: ["2", "3", "4", "Bullet dot"],
    answer: 2,
    explain: "start=\"3\" makes the first item 3, so the second item is 4.",
    explainAr: "تبدأ القائمة من 3 بفضل start=\"3\"، لذا يصبح العنصر الثاني رقم 4.",
  },
  {
    id: "html-o2",
    lang: "html",
    code: '<a href="#top" title="Up">Go</a>',
    question: "What happens when the user hovers over Go?",
    questionAr: "ماذا يحدث عند تمرير المؤشر فوق Go؟",
    options: [
      "Redirects immediately",
      'Shows tooltip "Up"',
      "Displays #top as text",
      "Throws error",
    ],
    answer: 1,
    explain: "The title attribute renders a native browser tooltip on hover.",
    explainAr: "تعرض الخاصية title تلميحاً للمستخدم عند التمرير بالماوس.",
  },
  {
    id: "html-o3",
    lang: "html",
    code: '<input type="checkbox" checked>',
    question: "How does this render initially?",
    questionAr: "كيف يظهر هذا العنصر عند تحميل الصفحة؟",
    options: [
      "Empty text box",
      "A pre-ticked checkbox",
      "A disabled radio button",
      "Hidden field",
    ],
    answer: 1,
    explain: "The boolean `checked` attribute ticks the checkbox by default.",
    explainAr: "الخاصية المنطقية checked تجعل مربع الاختيار محدداً مسبقاً.",
  },
  // JavaScript
  {
    id: "js-o1",
    lang: "javascript",
    code: 'console.log(0 ?? 99, 0 || 99);',
    question: "What does this log?",
    questionAr: "ماذا يطبع هذا السطر؟",
    options: ["99 99", "0 99", "0 0", "99 0"],
    answer: 1,
    explain: "?? keeps 0 (only falls back on null/undefined); || treats 0 as falsy and returns 99.",
    explainAr: "المعامل ?? يحتفظ بالصفر بينما || يعتبره false فيُرجع 99.",
  },
  {
    id: "js-o2",
    lang: "javascript",
    code: 'const a = [1, 2, 3];\nconst b = a.filter(x => x % 2 === 1);\nconsole.log(b.length);',
    question: "What is logged?",
    questionAr: "ما الرقم المطبوع؟",
    options: ["1", "2", "3", "0"],
    answer: 1,
    explain: "Odd items are 1 and 3, so b.length is 2.",
    explainAr: "الأعداد الفردية هي 1 و 3، لذا الطول يساوي 2.",
  },
  {
    id: "js-o3",
    lang: "javascript",
    code: 'console.log(typeof null, Array.isArray([]));',
    question: "What is the output?",
    questionAr: "ما المخرجات؟",
    options: [
      '"null" true',
      '"object" true',
      '"undefined" false',
      '"object" false',
    ],
    answer: 1,
    explain: "typeof null is notoriously 'object', and Array.isArray([]) returns true.",
    explainAr: "typeof null تعيد 'object' تاريخياً، وArray.isArray([]) تعيد true.",
  },
  {
    id: "js-o4",
    lang: "javascript",
    code: 'const { a = 5, b = 10 } = { a: 2 };\nconsole.log(a + b);',
    question: "What is logged?",
    questionAr: "ما المجموع المطبوع؟",
    options: ["15", "12", "7", "NaN"],
    answer: 1,
    explain: "a gets 2 from the object, b falls back to default 10 -> 2 + 10 = 12.",
    explainAr: "تأخذ a القيمة 2 من الكائن، وb القيمة الافتراضية 10، فالمجموع 12.",
  },
  // C#
  {
    id: "cs-o1",
    lang: "csharp",
    code: 'int x = 7;\nConsole.WriteLine(x / 2);',
    question: "What does C# print?",
    questionAr: "ماذا تطبع #C هنا؟",
    options: ["3.5", "3", "4", "3.0"],
    answer: 1,
    explain: "int / int performs integer division in C#, truncating 3.5 to 3.",
    explainAr: "قسمة عددين صحيحين في #C تحذف الكسور فتطبع 3.",
  },
  {
    id: "cs-o2",
    lang: "csharp",
    code: 'int s = 85;\nstring g = s switch { >= 90 => "A", >= 80 => "B", _ => "C" };\nConsole.WriteLine(g);',
    question: "What is printed?",
    questionAr: "ما الحرف المطبوع؟",
    options: ["A", "B", "C", "Error"],
    answer: 1,
    explain: "85 fails >= 90 and matches >= 80, returning \"B\".",
    explainAr: "الرقم 85 يطابق الشرط >= 80 فيرجع \"B\".",
  },
  {
    id: "cs-o3",
    lang: "csharp",
    code: 'var list = new List<string> { "Py", "C#" };\nlist.Add("C++");\nConsole.WriteLine(list.Count);',
    question: "What does this print?",
    questionAr: "ما الناتج المطبوع؟",
    options: ["2", "3", "4", "Compile error"],
    answer: 1,
    explain: "Starting with 2 items and calling Add adds 1 more -> Count is 3.",
    explainAr: "تبدأ القائمة بعنصرين ثم يضاف ثالث فتصبح Count مساوية 3.",
  },
  // C++
  {
    id: "cpp-o1",
    lang: "cpp",
    code: 'int a = 5;\nint &r = a;\nr += 4;\ncout << a;',
    question: "What does `cout << a;` output?",
    questionAr: "ماذا يطبع `cout << a;`؟",
    options: ["5", "9", "4", "Memory address"],
    answer: 1,
    explain: "r is a reference to a, so r += 4 modifies a directly to 9.",
    explainAr: "المتغير r مرجع مباشر لـ a، لذا زيادته بمقدار 4 تغيّر a إلى 9.",
  },
  {
    id: "cpp-o2",
    lang: "cpp",
    code: 'int x = 10;\nint *p = &x;\n*p = 25;\ncout << x;',
    question: "What is printed?",
    questionAr: "ما القيمة المطبوعة؟",
    options: ["10", "25", "&x", "Segmentation fault"],
    answer: 1,
    explain: "p holds x's address; *p = 25 writes 25 into x.",
    explainAr: "المؤشر p يحمل عنوان x، والكتابة عبر `*p = 25` تعدّل قيمة x إلى 25.",
  },
  {
    id: "cpp-o3",
    lang: "cpp",
    code: 'vector<int> v = {4, 1, 9};\ncout << v.size() << ":" << v.back();',
    question: "What is the output?",
    questionAr: "ما المخرجات؟",
    options: ["3:9", "3:4", "2:9", "3:1"],
    answer: 0,
    explain: "v.size() is 3 and v.back() returns the last element, 9.",
    explainAr: "طول المتجه 3 وآخر عنصر عبر v.back() هو 9.",
  },
];

export const BUG_CHALLENGES: BugChallenge[] = [
  {
    id: "py-b1",
    lang: "python",
    title: "Broken Python Greeting",
    titleAr: "دالة بايثون معطّلة",
    lines: [
      'def greet(name):',
      '    if name == "Ada"',
      '        return f"Welcome, {name}!"',
      '    return "Hi!"',
    ],
    bugLine: 1,
    fixes: [
      '    if name == "Ada":',
      '    if name = "Ada":',
      '    if (name == "Ada")',
    ],
    correctFix: 0,
    explain: "Python `if` headers must end with a colon `:`.",
    explainAr: "يجب إنهاء جملة `if` في بايثون بنقطتين رأسيتين `:`.",
  },
  {
    id: "py-b2",
    lang: "python",
    title: "String + Int Crash",
    titleAr: "خطأ دمج نص مع رقم",
    lines: [
      'streak = 5',
      'label = "Streak: "',
      'msg = label + streak',
      'print(msg)',
    ],
    bugLine: 2,
    fixes: [
      'msg = f"{label}{streak}"',
      'msg = label - streak',
      'msg = int(label) + streak',
    ],
    correctFix: 0,
    explain: "Python raises TypeError on str + int; use an f-string or str(streak).",
    explainAr: "بايثون ترفض جمع نص ورقم بـ `+`، استخدم f-string أو `str(streak)`.",
  },
  {
    id: "html-b1",
    lang: "html",
    title: "Broken Anchor Link",
    titleAr: "رابط HTML غير صحيح",
    lines: [
      '<nav>',
      '  <a src="https://learnix.dev">Home</a>',
      '  <a href="/games">Arcade</a>',
      '</nav>',
    ],
    bugLine: 1,
    fixes: [
      '  <a href="https://learnix.dev">Home</a>',
      '  <a link="https://learnix.dev">Home</a>',
      '  <a to="https://learnix.dev">Home</a>',
    ],
    correctFix: 0,
    explain: "Anchor links `<a>` use `href`, whereas `<img>` uses `src`.",
    explainAr: "يستخدم الوسم `<a>` الخاصية `href` وليس `src`.",
  },
  {
    id: "html-b2",
    lang: "html",
    title: "Broken Label Binding",
    titleAr: "ربط تسمية نموذج معطّل",
    lines: [
      '<form>',
      '  <label for="mail">Email</label>',
      '  <input id="email" type="email" required>',
      '</form>',
    ],
    bugLine: 2,
    fixes: [
      '  <input id="mail" type="email" required>',
      '  <input name="mail" type="email" required>',
      '  <input class="mail" type="email" required>',
    ],
    correctFix: 0,
    explain: "A label's `for` attribute must match the input's `id` (`mail`).",
    explainAr: "يجب تطابق `for` في التسمية مع `id` في الحقل (`mail`).",
  },
  {
    id: "js-b1",
    lang: "javascript",
    title: "Reassigning a Constant",
    titleAr: "تعديل ثابت const",
    lines: [
      'const score = 10;',
      'const bonus = 5;',
      'score += bonus;',
      'console.log(score);',
    ],
    bugLine: 0,
    fixes: [
      'let score = 10;',
      'var const score = 10;',
      'static score = 10;',
    ],
    correctFix: 0,
    explain: "`score` is reassigned on line 3, so declare it with `let` instead of `const`.",
    explainAr: "بما أن `score` تتغير قيمته لاحقاً، يجب تعريفه بـ `let` بدلاً من `const`.",
  },
  {
    id: "js-b2",
    lang: "javascript",
    title: "Broken Number Sort",
    titleAr: "ترتيب أرقام خاطئ",
    lines: [
      'const nums = [10, 2, 30, 5];',
      'const sorted = [...nums].sort();',
      'console.log(sorted[0]); // Expect 2!',
    ],
    bugLine: 1,
    fixes: [
      'const sorted = [...nums].sort((a, b) => a - b);',
      'const sorted = [...nums].sort((a, b) => a + b);',
      'const sorted = nums.reverse();',
    ],
    correctFix: 0,
    explain: "Default `.sort()` sorts strings ('10' before '2'); pass `(a, b) => a - b` for numeric sort.",
    explainAr: "الدالة `.sort()` ترتب أبجدياً افتراضياً؛ مرّر `(a, b) => a - b` للترتيب الرقمي.",
  },
  {
    id: "cs-b1",
    lang: "csharp",
    title: "Missing Interpolation Prefix",
    titleAr: "نسيان علامة تنسيق النص",
    lines: [
      'string name = "Ada";',
      'int xp = 90;',
      'Console.WriteLine("{name} has {xp} XP");',
    ],
    bugLine: 2,
    fixes: [
      'Console.WriteLine($"{name} has {xp} XP");',
      'Console.WriteLine(f"{name} has {xp} XP");',
      'Console.WriteLine("#{name} has #{xp} XP");',
    ],
    correctFix: 0,
    explain: "C# interpolated strings require the `$` prefix before the opening quote.",
    explainAr: "تتطلب النصوص المنسّقة في #C رمز `$` قبل علامة التنصيص.",
  },
  {
    id: "cs-b2",
    lang: "csharp",
    title: "Missing Semicolon",
    titleAr: "فاصلة منقوطة مفقودة",
    lines: [
      'int total = 0;',
      'for (int i = 1; i <= 5; i++)',
      '    total += i',
      'Console.WriteLine(total);',
    ],
    bugLine: 2,
    fixes: [
      '    total += i;',
      '    total += i:',
      '    total =+ i;',
    ],
    correctFix: 0,
    explain: "Every C# statement must end with a semicolon `;`.",
    explainAr: "يجب إنهاء كل جملة في #C بفاصلة منقوطة `;`.",
  },
  {
    id: "cpp-b1",
    lang: "cpp",
    title: "Copy Instead of Reference",
    titleAr: "تمرير نسخة بدل المرجع",
    lines: [
      'void addOne(int x) {',
      '    x += 1;',
      '}',
      'int main() { int n = 5; addOne(n); cout << n; }',
    ],
    bugLine: 0,
    fixes: [
      'void addOne(int &x) {',
      'void addOne(int *x) {',
      'int addOne(int x) {',
    ],
    correctFix: 0,
    explain: "Without `&`, `x` is a local copy; `int &x` modifies `n` directly.",
    explainAr: "بدون `&` يتم تعديل نسخة محلية فقط؛ إضافة `&` تعدّل المتغير الأصلي `n`.",
  },
  {
    id: "cpp-b2",
    lang: "cpp",
    title: "Missing iostream Header",
    titleAr: "نسيان تضمين iostream",
    lines: [
      '#include <vector>',
      'int main() {',
      '    std::cout << "Fast C++" << std::endl;',
      '    return 0;',
      '}',
    ],
    bugLine: 0,
    fixes: [
      '#include <iostream>',
      '#include <stdio>',
      '#import <iostream>',
    ],
    correctFix: 0,
    explain: "`std::cout` and `std::endl` are declared in `<iostream>`.",
    explainAr: "تُعرّف `std::cout` و `std::endl` داخل المكتبة `<iostream>`.",
  },
];

export const SCRAMBLE_CHALLENGES: ScrambleChallenge[] = [
  {
    id: "py-s1",
    lang: "python",
    prompt: "Build a list comprehension of squares from 0 to 4:",
    promptAr: "كوّن list comprehension لمربعات الأعداد من 0 إلى 4:",
    tokens: ["squares", "=", "[", "x * x", "for", "x", "in", "range(5)", "]"],
  },
  {
    id: "py-s2",
    lang: "python",
    prompt: "Define a function returning double of `n`:",
    promptAr: "عرّف دالة تعيد ضعف الرقم `n`:",
    tokens: ["def", "double(n):", "return", "n", "*", "2"],
  },
  {
    id: "html-s1",
    lang: "html",
    prompt: "Create an accessible image tag:",
    promptAr: "كوّن وسم صورة مع نص بديل alt:",
    tokens: ["<img", 'src="logo.svg"', 'alt="Learnix"', 'width="64"', ">"],
  },
  {
    id: "html-s2",
    lang: "html",
    prompt: "Create a required email input:",
    promptAr: "أنشئ حقل بريد إلكتروني إلزامي:",
    tokens: ["<input", 'id="mail"', 'type="email"', "required", ">"],
  },
  {
    id: "js-s1",
    lang: "javascript",
    prompt: "Filter numbers greater than 10:",
    promptAr: "صفِّ الأرقام الأكبر من 10:",
    tokens: ["const", "big", "=", "nums", ".filter(", "(n)", "=>", "n > 10", ");"],
  },
  {
    id: "js-s2",
    lang: "javascript",
    prompt: "Log a template greeting safely:",
    promptAr: "اطبع قيمة افتراضية آمنة باستخدام ??:",
    tokens: ["console.log(", "user?.name", "??", '"Guest"', ");"],
  },
  {
    id: "cs-s1",
    lang: "csharp",
    prompt: "Print an interpolated C# greeting:",
    promptAr: "اطبع ترحيباً منسّقاً في #C:",
    tokens: ["Console.WriteLine(", '$"Hi {name}"', ");"],
  },
  {
    id: "cs-s2",
    lang: "csharp",
    prompt: "Declare a List of integers in C#:",
    promptAr: "عرّف قائمة أعداد صحيحة List<int> في #C:",
    tokens: ["var", "nums", "=", "new", "List<int>", "{", "1,", "2,", "3", "};"],
  },
  {
    id: "cpp-s1",
    lang: "cpp",
    prompt: "Sort a vector `v` in C++:",
    promptAr: "رتّب المتجه `v` في ++C:",
    tokens: ["sort(", "v.begin(),", "v.end()", ");"],
  },
  {
    id: "cpp-s2",
    lang: "cpp",
    prompt: "Create a smart unique_ptr<int>:",
    promptAr: "أنشئ مؤشراً ذكياً unique_ptr<int>:",
    tokens: ["auto", "p", "=", "make_unique<int>(", "42", ");"],
  },
];
