export type {
  Level,
  Quiz,
  Section,
  LessonChallenge,
  Lesson,
  Course,
} from "@/data/types";

import type { Course, Lesson } from "@/data/types";
import type { Lang } from "@/lib/highlight";
import { pythonCourse } from "@/data/courses/python";
import { htmlCourse } from "@/data/courses/html";
import { javascriptCourse } from "@/data/courses/javascript";
import { csharpCourse } from "@/data/courses/csharp";
import { cppCourse } from "@/data/courses/cpp";

export const lessonKey = (course: string, lesson: string) =>
  `${course}/${lesson}`;

export const courses: Course[] = [
  pythonCourse,
  htmlCourse,
  javascriptCourse,
  csharpCourse,
  cppCourse,
];

export function getCourse(slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug);
}

export function getLesson(course: Course, slug: string): Lesson | undefined {
  return course.lessons.find((l) => l.slug === slug);
}

export const totalLessons = courses.reduce((n, c) => n + c.lessons.length, 0);

export const totalMinutes = courses.reduce(
  (n, c) => n + c.lessons.reduce((m, l) => m + l.minutes, 0),
  0,
);

export const PLAYGROUND_PRESETS: Record<
  Lang,
  { label: string; labelAr: string; code: string; stdin?: string }[]
> = {
  python: [
    {
      label: "Hello & Loops",
      labelAr: "مرحباً والحلقات",
      code: 'langs = ["Python", "HTML", "JavaScript", "C#", "C++"]\nfor i, lang in enumerate(langs, 1):\n    print(f"{i}. Learning {lang} on Learnix!")',
    },
    {
      label: "Interactive Input (stdin)",
      labelAr: "مدخلات تفاعلية (stdin)",
      code: 'name = input().strip() or "Coder"\nstreak = int(input().strip() or "5")\nprint(f"Welcome {name}! Streak: {streak} days 🔥")',
      stdin: "Ada\n12",
    },
    {
      label: "Fibonacci & Dicts",
      labelAr: "فيبوناتشي والقواميس",
      code: 'fib = [0, 1]\nfor _ in range(8):\n    fib.append(fib[-1] + fib[-2])\nprint("Fibonacci:", fib)\n\nfreq = {c: "learnix".count(c) for c in set("learnix")}\nprint("Freq:", freq)',
    },
  ],
  html: [
    {
      label: "Streak Card UI",
      labelAr: "بطاقة سلسلة التعلم",
      code: '<div style="font-family:sans-serif;padding:20px;border-radius:14px;background:linear-gradient(135deg,#1e1b4b,#312e81);color:#fff;max-width:340px">\n  <span style="background:#f59e0b;color:#000;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:bold">🔥 7-DAY STREAK</span>\n  <h2 style="margin:12px 0 6px">Learnix Live Preview</h2>\n  <p style="color:#c7d2fe;margin:0">Edit HTML & CSS on the left and watch it render instantly!</p>\n</div>',
    },
    {
      label: "Interactive Counter (HTML+JS)",
      labelAr: "عداد تفاعلي (HTML+JS)",
      code: '<div style="font-family:sans-serif;padding:16px;background:#0f172a;color:#f8fafc;border-radius:12px">\n  <h3 id="out">Clicks: 0</h3>\n  <button onclick="bump()" style="padding:8px 16px;border-radius:8px;border:0;background:#6366f1;color:#fff;cursor:pointer;font-weight:bold">+1 Combo</button>\n</div>\n<script>\n  let n = 0;\n  function bump() {\n    n++;\n    document.getElementById("out").textContent = "Clicks: " + n + " 🔥";\n  }\n</script>',
    },
  ],
  javascript: [
    {
      label: "Map / Filter / Reduce",
      labelAr: "معالجة المصفوفات",
      code: 'const scores = [45, 78, 92, 61, 99, 84];\nconst top = scores.filter((s) => s >= 80);\nconst avg = top.reduce((a, b) => a + b, 0) / top.length;\nconsole.log("Top scores:", top);\nconsole.log("Top average:", avg.toFixed(1));',
    },
    {
      label: "Two Sum O(n)",
      labelAr: "خوارزمية Two Sum",
      code: 'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\nconsole.log("Result:", twoSum([2, 7, 11, 15], 9));',
    },
  ],
  csharp: [
    {
      label: "Switch & Collections",
      labelAr: "switch والقوائم",
      code: 'using System;\nusing System.Collections.Generic;\n\nclass Program\n{\n    static void Main()\n    {\n        var langs = new List<string> { "C#", "Python", "C++" };\n        foreach (var l in langs)\n        {\n            Console.WriteLine($"Master {l} on Learnix!");\n        }\n        int score = 94;\n        string tier = score switch { >= 90 => "Gold", >= 75 => "Silver", _ => "Bronze" };\n        Console.WriteLine($"Rank: {tier}");\n    }\n}',
    },
    {
      label: "Classes & Try/Catch",
      labelAr: "الأصناف ومعالجة الأخطاء",
      code: 'using System;\n\nclass Coder\n{\n    public string Name { get; set; }\n    public int Xp { get; set; }\n    public Coder(string n, int x) { Name = n; Xp = x; }\n    public void Show() { Console.WriteLine($"{Name}: {Xp} XP"); }\n}\n\nclass Program\n{\n    static void Main()\n    {\n        var c = new Coder("Ada", 350);\n        c.Show();\n        try { Console.WriteLine(10 / 0); }\n        catch (DivideByZeroException e) { Console.WriteLine("Safe catch: " + e.Message); }\n    }\n}',
    },
  ],
  cpp: [
    {
      label: "STL Vector & Sort",
      labelAr: "المتجهات والترتيب",
      code: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {42, 7, 99, 18, 63};\n    sort(nums.begin(), nums.end());\n    cout << "Sorted: ";\n    for (int x : nums) cout << x << " ";\n    cout << "\\nMax: " << nums.back() << "\\n";\n    return 0;\n}',
    },
    {
      label: "Pointers & Smart Ptr",
      labelAr: "المؤشرات والذاكرة الآمنة",
      code: '#include <iostream>\n#include <memory>\nusing namespace std;\n\nint main() {\n    int streak = 7;\n    int *ptr = &streak;\n    *ptr += 3;\n    auto smart = make_unique<int>(2026);\n    cout << "Streak via ptr: " << streak << "\\n";\n    cout << "Unique ptr: " << *smart << "\\n";\n    return 0;\n}',
    },
  ],
};
