export type Lang = "python" | "html" | "javascript" | "csharp" | "cpp";

interface LangConfig {
  keywords: string[];
  /** Identifiers always painted as "builtin" (even without a call). */
  builtins: string[];
  lineComment?: string;
  blockComment?: [string, string];
  preprocessor?: boolean;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const CONFIG: Record<Exclude<Lang, "html">, LangConfig> = {
  python: {
    keywords: [
      "def", "return", "if", "elif", "else", "for", "while", "in", "not",
      "and", "or", "import", "from", "as", "class", "try", "except",
      "finally", "with", "pass", "break", "continue", "lambda", "global",
      "yield", "True", "False", "None", "del", "raise", "is", "assert",
    ],
    builtins: [],
    lineComment: "#",
  },
  javascript: {
    keywords: [
      "const", "let", "var", "function", "return", "if", "else", "for",
      "while", "do", "of", "in", "class", "new", "delete", "typeof",
      "instanceof", "async", "await", "try", "catch", "finally", "throw",
      "switch", "case", "default", "break", "continue", "null", "undefined",
      "true", "false", "this", "extends", "super",
    ],
    builtins: ["console", "document", "window"],
  },
  csharp: {
    keywords: [
      "using", "namespace", "class", "static", "void", "public", "private",
      "protected", "internal", "readonly", "struct", "interface", "enum",
      "new", "return", "if", "else", "for", "foreach", "while", "do",
      "switch", "case", "default", "break", "continue", "try", "catch",
      "finally", "throw", "true", "false", "null", "this", "base", "var",
      "int", "string", "bool", "double", "float", "decimal", "char",
      "byte", "object", "get", "set",
    ],
    // Uppercase names (Console, List, Math…) are painted by the type rule.
    builtins: [],
  },
  cpp: {
    keywords: [
      "using", "namespace", "int", "double", "char", "bool", "void", "float",
      "long", "short", "unsigned", "signed", "const", "static", "class",
      "struct", "public", "private", "protected", "virtual", "override",
      "final", "new", "delete", "return", "if", "else", "for", "while",
      "do", "switch", "case", "default", "break", "continue", "true",
      "false", "nullptr", "auto", "template", "typename", "string",
    ],
    builtins: ["cout", "cin", "endl", "std", "vector"],
    preprocessor: true,
  },
};

const span = (cls: string, text: string) =>
  `<span class="${cls}">${text}</span>`;

/**
 * Tiny, dependency-free highlighter. Single pass over escaped source with one
 * combined regex, so inserted markup is never re-scanned.
 */
export function highlight(code: string, lang: Lang): string {
  const escaped = escapeHtml(code);
  return lang === "html" ? highlightHtml(escaped) : highlightCStyle(escaped, lang);
}

function highlightHtml(escaped: string): string {
  const re = new RegExp(
    [
      "(&lt;!--[\\s\\S]*?--&gt;)", // 1 comment
      `("(?:[^"\\n]|\\\\.)*")`, // 2 string
      "(&lt;\\/?[a-zA-Z][\\w-]*)", // 3 tag open
      "([a-zA-Z-][\\w-]*)(?==)", // 4 attribute name
      "(&lt;|&gt;|\\/?&gt;)", // 5 bracket
    ].join("|"),
    "g",
  );
  const classes = ["tok-com", "tok-str", "tok-tag", "tok-attr", "tok-punc"];
  return escaped.replace(re, (...args: unknown[]) => {
    const list = args as [string, ...unknown[]];
    for (let i = 1; i < list.length - 2; i++) {
      if (list[i] !== undefined) return span(classes[i - 1], list[0]);
    }
    return list[0];
  });
}

function highlightCStyle(escaped: string, lang: Exclude<Lang, "html">): string {
  const cfg = CONFIG[lang];
  const parts: string[] = [];
  const classes: string[] = [];

  const add = (pattern: string, cls: string) => {
    parts.push(`(${pattern})`);
    classes.push(cls);
  };

  if (cfg.preprocessor) add(String.raw`^[ \t]*#[a-z]+`, "tok-kw");
  if (cfg.lineComment) add(`${escapeRe(cfg.lineComment)}[^\\n]*`, "tok-com");
  if (cfg.blockComment) {
    add(
      `${escapeRe(cfg.blockComment[0])}[\\s\\S]*?${escapeRe(cfg.blockComment[1])}`,
      "tok-com",
    );
  }
  add(String.raw`"(?:[^"\\\n]|\\.)*"`, "tok-str");
  add(String.raw`'(?:[^'\\\n]|\\.)*'`, "tok-str");
  add(String.raw`\b\d+(?:\.\d+)?\b`, "tok-num");
  if (cfg.keywords.length > 0) {
    add(`\\b(?:${cfg.keywords.join("|")})\\b`, "tok-kw");
  }
  if (cfg.builtins.length > 0) {
    add(`\\b(?:${cfg.builtins.join("|")})\\b`, "tok-fn");
  }
  // Uppercase identifiers look like types/classes.
  add(String.raw`\b[A-Z][\w$]*\b`, "tok-type");
  // Any identifier immediately followed by "(" is a function call.
  add(String.raw`\b[a-zA-Z_$][\w$]*(?=\s*\()`, "tok-fn");

  const re = new RegExp(parts.join("|"), "gm");
  return escaped.replace(re, (...args: unknown[]) => {
    const list = args as [string, ...unknown[]];
    for (let i = 1; i < list.length - 2; i++) {
      if (list[i] !== undefined) return span(classes[i - 1], list[0]);
    }
    return list[0];
  });
}