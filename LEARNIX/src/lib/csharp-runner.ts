export interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  timeMs: number;
  command: string;
}

type TokenType =
  | "num"
  | "str"
  | "interp"
  | "char"
  | "id"
  | "op"
  | "punc"
  | "eof";

interface Token {
  type: TokenType;
  value: string;
  line: number;
}

class RuntimeErr extends Error {
  line: number;
  constructor(message: string, line = 1) {
    super(message);
    this.line = line;
  }
}

class ReturnSignal {
  constructor(public value: unknown) {}
}
class BreakSignal {}
class ContinueSignal {}
class ThrownSignal {
  constructor(public err: { type: string; Message: string }) {}
}

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;
  const n = src.length;

  while (i < n) {
    const ch = src[i];
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      while (i < n && src[i] !== "\n") i++;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] === "\n") line++;
        i++;
      }
      i += 2;
      continue;
    }
    // Interpolated string $"..."
    if (ch === "$" && src[i + 1] === '"') {
      i += 2;
      let val = "";
      let depth = 0;
      while (i < n) {
        const c = src[i];
        if (c === "\\" && i + 1 < n && depth === 0) {
          const nxt = src[i + 1];
          val += nxt === "n" ? "\n" : nxt === "t" ? "\t" : nxt;
          i += 2;
          continue;
        }
        if (c === "{") depth++;
        else if (c === "}" && depth > 0) depth--;
        else if (c === '"' && depth === 0) {
          i++;
          break;
        }
        if (c === "\n") line++;
        val += c;
        i++;
      }
      tokens.push({ type: "interp", value: val, line });
      continue;
    }
    // Regular string "..."
    if (ch === '"') {
      i++;
      let val = "";
      while (i < n && src[i] !== '"') {
        if (src[i] === "\\" && i + 1 < n) {
          const nxt = src[i + 1];
          val += nxt === "n" ? "\n" : nxt === "t" ? "\t" : nxt;
          i += 2;
          continue;
        }
        if (src[i] === "\n") line++;
        val += src[i];
        i++;
      }
      i++;
      tokens.push({ type: "str", value: val, line });
      continue;
    }
    // Char literal 'A'
    if (ch === "'") {
      i++;
      let val = "";
      if (src[i] === "\\" && i + 1 < n) {
        val = src[i + 1] === "n" ? "\n" : src[i + 1];
        i += 2;
      } else if (i < n) {
        val = src[i++];
      }
      if (src[i] === "'") i++;
      tokens.push({ type: "char", value: val, line });
      continue;
    }
    // Number
    if (/[0-9]/.test(ch)) {
      let num = "";
      while (i < n && /[0-9.]/.test(src[i])) {
        num += src[i++];
      }
      if (i < n && /[fdm]/i.test(src[i])) i++;
      tokens.push({ type: "num", value: num, line });
      continue;
    }
    // Identifier / keyword
    if (/[a-zA-Z_]/.test(ch)) {
      let id = "";
      while (i < n && /[a-zA-Z0-9_]/.test(src[i])) id += src[i++];
      tokens.push({ type: "id", value: id, line });
      continue;
    }
    // Multi-char operators
    const two = src.slice(i, i + 2);
    if (
      [
        "==",
        "!=",
        "<=",
        ">=",
        "&&",
        "||",
        "++",
        "--",
        "+=",
        "-=",
        "*=",
        "/=",
        "=>",
        "??",
      ].includes(two)
    ) {
      tokens.push({ type: "op", value: two, line });
      i += 2;
      continue;
    }
    if ("+-*/%<>=!&|^?".includes(ch)) {
      tokens.push({ type: "op", value: ch, line });
      i++;
      continue;
    }
    if ("(){}[];:,. ".includes(ch)) {
      tokens.push({ type: "punc", value: ch, line });
      i++;
      continue;
    }
    throw new RuntimeErr(`error CS1056: Unexpected character '${ch}'`, line);
  }
  tokens.push({ type: "eof", value: "", line });
  return tokens;
}

const PRIMITIVE_TYPES = new Set([
  "int",
  "double",
  "float",
  "decimal",
  "string",
  "bool",
  "char",
  "var",
  "object",
  "void",
]);

interface MethodDef {
  name: string;
  params: { name: string; defaultVal?: Expr }[];
  body: Stmt[];
  isStatic: boolean;
}

interface ClassDef {
  name: string;
  fields: { name: string; init?: Expr }[];
  constructors: { params: { name: string; defaultVal?: Expr }[]; body: Stmt[] }[];
  methods: Map<string, MethodDef>;
}

type Expr =
  | { kind: "lit"; value: unknown; line: number }
  | { kind: "interp"; raw: string; line: number }
  | { kind: "var"; name: string; line: number }
  | { kind: "arrayLit"; items: Expr[]; line: number }
  | { kind: "newObj"; typeName: string; args: Expr[]; initItems?: Expr[]; line: number }
  | { kind: "newArr"; size: Expr; line: number }
  | { kind: "unary"; op: string; expr: Expr; prefix?: boolean; line: number }
  | { kind: "bin"; op: string; left: Expr; right: Expr; line: number }
  | { kind: "ternary"; cond: Expr; a: Expr; b: Expr; line: number }
  | { kind: "assign"; target: Expr; op: string; value: Expr; line: number }
  | { kind: "member"; obj: Expr; prop: string; line: number }
  | { kind: "index"; obj: Expr; idx: Expr; line: number }
  | { kind: "call"; callee: Expr; args: Expr[]; line: number }
  | { kind: "switchExpr"; subject: Expr; arms: { op?: string; val?: Expr; isDefault?: boolean; result: Expr }[]; line: number }
  | { kind: "tuple"; items: Expr[]; line: number };

type Stmt =
  | { kind: "block"; body: Stmt[]; line: number }
  | { kind: "varDecl"; name: string; init?: Expr; line: number }
  | { kind: "multiDecl"; names: string[]; init: Expr; line: number }
  | { kind: "expr"; expr: Expr; line: number }
  | { kind: "if"; cond: Expr; then: Stmt; elseBranch?: Stmt; line: number }
  | { kind: "while"; cond: Expr; body: Stmt; line: number }
  | { kind: "doWhile"; body: Stmt; cond: Expr; line: number }
  | { kind: "for"; init?: Stmt; cond?: Expr; step?: Expr; body: Stmt; line: number }
  | { kind: "foreach"; varName: string; varNames?: string[]; iter: Expr; body: Stmt; line: number }
  | { kind: "switch"; subject: Expr; cases: { val?: Expr; isDefault?: boolean; body: Stmt[] }[]; line: number }
  | { kind: "return"; expr?: Expr; line: number }
  | { kind: "break"; line: number }
  | { kind: "continue"; line: number }
  | { kind: "try"; body: Stmt; catchVar?: string; catchBody?: Stmt; finallyBody?: Stmt; line: number }
  | { kind: "throw"; expr: Expr; line: number };

class Parser {
  private pos = 0;
  classes = new Map<string, ClassDef>();
  topMethods = new Map<string, MethodDef>();
  topStmts: Stmt[] = [];

  constructor(private tokens: Token[]) {}

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? this.tokens[this.tokens.length - 1];
  }
  private next(): Token {
    const t = this.peek();
    if (t.type !== "eof") this.pos++;
    return t;
  }
  private match(type: TokenType, value?: string): boolean {
    const t = this.peek();
    if (t.type !== type) return false;
    if (value !== undefined && t.value !== value) return false;
    this.pos++;
    return true;
  }
  private expect(type: TokenType, value?: string): Token {
    const t = this.peek();
    if (t.type !== type || (value !== undefined && t.value !== value)) {
      throw new RuntimeErr(
        `error CS1002: Expected '${value ?? type}' near '${t.value}'`,
        t.line,
      );
    }
    return this.next();
  }

  private skipTypeArgs(): string {
    if (!this.match("op", "<")) return "";
    let depth = 1;
    let txt = "<";
    while (depth > 0 && this.peek().type !== "eof") {
      const t = this.next();
      if (t.value === "<") depth++;
      else if (t.value === ">") depth--;
      txt += t.value;
    }
    return txt;
  }

  private isTypeStart(idx = 0): boolean {
    const t = this.peek(idx);
    if (t.type !== "id") return false;
    if (PRIMITIVE_TYPES.has(t.value)) return true;
    if (this.classes.has(t.value)) return true;
    if (t.value === "List" || t.value === "Dictionary" || t.value === "Exception") return true;
    // Heuristic: capitalized type followed by identifier or < or []
    if (/^[A-Z]/.test(t.value)) {
      const n = this.peek(idx + 1);
      if (n.type === "id") return true;
      if (n.value === "<" || n.value === "[") return true;
    }
    return false;
  }

  private parseTypeName(): string {
    const base = this.expect("id").value;
    const generic = this.skipTypeArgs();
    let arr = "";
    if (this.peek().value === "[" && this.peek(1).value === "]") {
      this.next();
      this.next();
      arr = "[]";
    }
    return base + generic + arr;
  }

  parseProgram() {
    while (this.peek().type !== "eof") {
      if (this.peek().type === "id" && this.peek().value === "using") {
        while (this.peek().type !== "eof" && !this.match("punc", ";")) {
          this.next();
        }
        continue;
      }
      if (this.peek().type === "id" && this.peek().value === "namespace") {
        this.next();
        while (
          this.peek().type !== "eof" &&
          this.peek().value !== "{" &&
          this.peek().value !== ";"
        ) {
          this.next();
        }
        if (this.match("punc", ";")) continue;
        this.expect("punc", "{");
        while (this.peek().type !== "eof" && !this.match("punc", "}")) {
          this.parseTopLevelItem();
        }
        continue;
      }
      this.parseTopLevelItem();
    }
  }

  private parseTopLevelItem() {
    const modSet = new Set(["public", "private", "protected", "internal", "static", "readonly"]);
    let save = this.pos;
    let isStatic = false;
    while (this.peek().type === "id" && modSet.has(this.peek().value)) {
      if (this.peek().value === "static") isStatic = true;
      this.next();
    }
    if (this.peek().type === "id" && this.peek().value === "class") {
      this.parseClass();
      return;
    }
    // Check if it looks like a static/top-level method: Type Name(
    if (this.isTypeStart()) {
      const afterModifiers = this.pos;
      this.parseTypeName();
      if (this.peek().type === "id" && this.peek(1).value === "(") {
        const name = this.next().value;
        const params = this.parseParams();
        const body = this.parseBlockStmts();
        this.topMethods.set(name, { name, params, body, isStatic: true });
        return;
      }
      this.pos = afterModifiers;
    }
    this.pos = save;
    if (isStatic) {
      while (this.peek().type === "id" && modSet.has(this.peek().value)) this.next();
    }
    this.topStmts.push(this.parseStmt());
  }

  private parseClass() {
    this.expect("id", "class");
    const name = this.expect("id").value;
    const def: ClassDef = {
      name,
      fields: [],
      constructors: [],
      methods: new Map(),
    };
    this.classes.set(name, def);
    this.expect("punc", "{");
    const modSet = new Set(["public", "private", "protected", "internal", "static", "readonly"]);
    while (this.peek().type !== "eof" && !this.match("punc", "}")) {
      let isStatic = false;
      while (this.peek().type === "id" && modSet.has(this.peek().value)) {
        if (this.peek().value === "static") isStatic = true;
        this.next();
      }
      // Constructor: ClassName(...)
      if (this.peek().type === "id" && this.peek().value === name && this.peek(1).value === "(") {
        this.next();
        const params = this.parseParams();
        const body = this.parseBlockStmts();
        def.constructors.push({ params, body });
        continue;
      }
      // Field or property or method
      this.parseTypeName();
      const memberName = this.expect("id").value;
      if (this.peek().value === "(") {
        const params = this.parseParams();
        const body = this.parseBlockStmts();
        def.methods.set(memberName, { name: memberName, params, body, isStatic });
      } else if (this.match("punc", "{")) {
        // Property { get; set; }
        while (this.peek().type !== "eof" && !this.match("punc", "}")) this.next();
        let init: Expr | undefined;
        if (this.match("op", "=")) {
          init = this.parseExpr();
          this.match("punc", ";");
        }
        def.fields.push({ name: memberName, init });
      } else {
        let init: Expr | undefined;
        if (this.match("op", "=")) init = this.parseExpr();
        this.expect("punc", ";");
        def.fields.push({ name: memberName, init });
      }
    }
  }

  private parseParams(): { name: string; defaultVal?: Expr }[] {
    this.expect("punc", "(");
    const params: { name: string; defaultVal?: Expr }[] = [];
    while (this.peek().value !== ")" && this.peek().type !== "eof") {
      this.parseTypeName();
      const name = this.expect("id").value;
      let defaultVal: Expr | undefined;
      if (this.match("op", "=")) defaultVal = this.parseExpr();
      params.push({ name, defaultVal });
      if (!this.match("punc", ",")) break;
    }
    this.expect("punc", ")");
    return params;
  }

  private parseBlockStmts(): Stmt[] {
    this.expect("punc", "{");
    const body: Stmt[] = [];
    while (this.peek().type !== "eof" && !this.match("punc", "}")) {
      body.push(this.parseStmt());
    }
    return body;
  }

  private parseStmt(): Stmt {
    const t = this.peek();
    if (t.value === "{") {
      return { kind: "block", body: this.parseBlockStmts(), line: t.line };
    }
    if (t.type === "id" && t.value === "if") {
      this.next();
      this.expect("punc", "(");
      const cond = this.parseExpr();
      this.expect("punc", ")");
      const then = this.parseStmt();
      let elseBranch: Stmt | undefined;
      if (this.match("id", "else")) elseBranch = this.parseStmt();
      return { kind: "if", cond, then, elseBranch, line: t.line };
    }
    if (t.type === "id" && t.value === "while") {
      this.next();
      this.expect("punc", "(");
      const cond = this.parseExpr();
      this.expect("punc", ")");
      const body = this.parseStmt();
      return { kind: "while", cond, body, line: t.line };
    }
    if (t.type === "id" && t.value === "do") {
      this.next();
      const body = this.parseStmt();
      this.expect("id", "while");
      this.expect("punc", "(");
      const cond = this.parseExpr();
      this.expect("punc", ")");
      this.expect("punc", ";");
      return { kind: "doWhile", body, cond, line: t.line };
    }
    if (t.type === "id" && t.value === "for") {
      this.next();
      this.expect("punc", "(");
      let init: Stmt | undefined;
      if (!this.match("punc", ";")) {
        init = this.parseForInit();
        this.expect("punc", ";");
      }
      let cond: Expr | undefined;
      if (!this.match("punc", ";")) {
        cond = this.parseExpr();
        this.expect("punc", ";");
      }
      let step: Expr | undefined;
      if (this.peek().value !== ")") step = this.parseExpr();
      this.expect("punc", ")");
      const body = this.parseStmt();
      return { kind: "for", init, cond, step, body, line: t.line };
    }
    if (t.type === "id" && t.value === "foreach") {
      this.next();
      this.expect("punc", "(");
      this.parseTypeName();
      let varName = "";
      let varNames: string[] | undefined;
      if (this.match("punc", "(")) {
        varNames = [];
        while (this.peek().value !== ")") {
          varNames.push(this.expect("id").value);
          this.match("punc", ",");
        }
        this.expect("punc", ")");
        varName = varNames[0] ?? "_";
      } else {
        varName = this.expect("id").value;
      }
      this.expect("id", "in");
      const iter = this.parseExpr();
      this.expect("punc", ")");
      const body = this.parseStmt();
      return { kind: "foreach", varName, varNames, iter, body, line: t.line };
    }
    if (t.type === "id" && t.value === "switch") {
      this.next();
      this.expect("punc", "(");
      const subject = this.parseExpr();
      this.expect("punc", ")");
      this.expect("punc", "{");
      const cases: { val?: Expr; isDefault?: boolean; body: Stmt[] }[] = [];
      while (this.peek().type !== "eof" && !this.match("punc", "}")) {
        if (this.match("id", "case")) {
          const val = this.parseExpr();
          this.expect("punc", ":");
          const body: Stmt[] = [];
          while (
            this.peek().type !== "eof" &&
            !(this.peek().type === "id" && (this.peek().value === "case" || this.peek().value === "default")) &&
            this.peek().value !== "}"
          ) {
            body.push(this.parseStmt());
          }
          cases.push({ val, body });
        } else if (this.match("id", "default")) {
          this.expect("punc", ":");
          const body: Stmt[] = [];
          while (
            this.peek().type !== "eof" &&
            !(this.peek().type === "id" && (this.peek().value === "case" || this.peek().value === "default")) &&
            this.peek().value !== "}"
          ) {
            body.push(this.parseStmt());
          }
          cases.push({ isDefault: true, body });
        } else {
          this.next();
        }
      }
      return { kind: "switch", subject, cases, line: t.line };
    }
    if (t.type === "id" && t.value === "return") {
      this.next();
      let expr: Expr | undefined;
      if (this.peek().value !== ";") expr = this.parseExpr();
      this.expect("punc", ";");
      return { kind: "return", expr, line: t.line };
    }
    if (t.type === "id" && t.value === "break") {
      this.next();
      this.expect("punc", ";");
      return { kind: "break", line: t.line };
    }
    if (t.type === "id" && t.value === "continue") {
      this.next();
      this.expect("punc", ";");
      return { kind: "continue", line: t.line };
    }
    if (t.type === "id" && t.value === "try") {
      this.next();
      const body: Stmt = { kind: "block", body: this.parseBlockStmts(), line: t.line };
      let catchVar: string | undefined;
      let catchBody: Stmt | undefined;
      let finallyBody: Stmt | undefined;
      if (this.match("id", "catch")) {
        if (this.match("punc", "(")) {
          this.parseTypeName();
          if (this.peek().type === "id") catchVar = this.next().value;
          this.expect("punc", ")");
        }
        catchBody = { kind: "block", body: this.parseBlockStmts(), line: this.peek().line };
      }
      if (this.match("id", "finally")) {
        finallyBody = { kind: "block", body: this.parseBlockStmts(), line: this.peek().line };
      }
      return { kind: "try", body, catchVar, catchBody, finallyBody, line: t.line };
    }
    if (t.type === "id" && t.value === "throw") {
      this.next();
      const expr = this.parseExpr();
      this.expect("punc", ";");
      return { kind: "throw", expr, line: t.line };
    }
    // Variable declaration
    if (this.isVarDeclStart()) {
      const decl = this.parseVarDecl();
      this.expect("punc", ";");
      return decl;
    }
    const expr = this.parseExpr();
    this.expect("punc", ";");
    return { kind: "expr", expr, line: t.line };
  }

  private parseForInit(): Stmt {
    if (this.isVarDeclStart()) return this.parseVarDecl();
    const expr = this.parseExpr();
    return { kind: "expr", expr, line: expr.line };
  }

  private isVarDeclStart(): boolean {
    const save = this.pos;
    try {
      if (this.peek().type === "id" && this.peek().value === "const") this.next();
      if (!this.isTypeStart()) return false;
      this.parseTypeName();
      return this.peek().type === "id";
    } catch {
      return false;
    } finally {
      this.pos = save;
    }
  }

  private parseVarDecl(): Stmt {
    const line = this.peek().line;
    if (this.peek().type === "id" && this.peek().value === "const") this.next();
    this.parseTypeName();
    const name = this.expect("id").value;
    let init: Expr | undefined;
    if (this.match("op", "=")) {
      init = this.parseExpr();
    }
    return { kind: "varDecl", name, init, line };
  }

  private parseExpr(): Expr {
    return this.parseAssign();
  }

  private parseAssign(): Expr {
    let expr = this.parseTernary();
    if (
      this.peek().type === "op" &&
      ["=", "+=", "-=", "*=", "/="].includes(this.peek().value)
    ) {
      const op = this.next().value;
      const val = this.parseAssign();
      return { kind: "assign", target: expr, op, value: val, line: expr.line };
    }
    return expr;
  }

  private parseTernary(): Expr {
    let expr = this.parseSwitchExpr();
    if (this.match("op", "?")) {
      const a = this.parseExpr();
      this.expect("punc", ":");
      const b = this.parseTernary();
      return { kind: "ternary", cond: expr, a, b, line: expr.line };
    }
    return expr;
  }

  private parseSwitchExpr(): Expr {
    let expr = this.parseOr();
    if (this.peek().type === "id" && this.peek().value === "switch") {
      this.next();
      this.expect("punc", "{");
      const arms: { op?: string; val?: Expr; isDefault?: boolean; result: Expr }[] = [];
      while (this.peek().type !== "eof" && !this.match("punc", "}")) {
        if (this.peek().type === "id" && this.peek().value === "_") {
          this.next();
          this.expect("op", "=>");
          const result = this.parseExpr();
          arms.push({ isDefault: true, result });
        } else {
          let op: string | undefined;
          if (this.peek().type === "op" && [">=", "<=", ">", "<"].includes(this.peek().value)) {
            op = this.next().value;
          }
          const val = this.parseOr();
          this.expect("op", "=>");
          const result = this.parseExpr();
          arms.push({ op, val, result });
        }
        if (!this.match("punc", ",")) {
          if (this.peek().value === "}") {
            this.next();
            break;
          }
        }
      }
      return { kind: "switchExpr", subject: expr, arms, line: expr.line };
    }
    return expr;
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.match("op", "||") || this.match("op", "??")) {
      const op = this.tokens[this.pos - 1].value;
      left = { kind: "bin", op, left, right: this.parseAnd(), line: left.line };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseEq();
    while (this.match("op", "&&")) {
      left = { kind: "bin", op: "&&", left, right: this.parseEq(), line: left.line };
    }
    return left;
  }

  private parseEq(): Expr {
    let left = this.parseRel();
    while (this.peek().type === "op" && ["==", "!="].includes(this.peek().value)) {
      const op = this.next().value;
      left = { kind: "bin", op, left, right: this.parseRel(), line: left.line };
    }
    return left;
  }

  private parseRel(): Expr {
    let left = this.parseAdd();
    while (this.peek().type === "op" && ["<", "<=", ">", ">="].includes(this.peek().value)) {
      const op = this.next().value;
      left = { kind: "bin", op, left, right: this.parseAdd(), line: left.line };
    }
    return left;
  }

  private parseAdd(): Expr {
    let left = this.parseMul();
    while (this.peek().type === "op" && ["+", "-"].includes(this.peek().value)) {
      const op = this.next().value;
      left = { kind: "bin", op, left, right: this.parseMul(), line: left.line };
    }
    return left;
  }

  private parseMul(): Expr {
    let left = this.parseUnary();
    while (this.peek().type === "op" && ["*", "/", "%"].includes(this.peek().value)) {
      const op = this.next().value;
      left = { kind: "bin", op, left, right: this.parseUnary(), line: left.line };
    }
    return left;
  }

  private parseUnary(): Expr {
    if (this.peek().type === "op" && ["!", "-", "+", "++", "--"].includes(this.peek().value)) {
      const t = this.next();
      return { kind: "unary", op: t.value, expr: this.parseUnary(), prefix: true, line: t.line };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match("punc", ".")) {
        const prop = this.expect("id").value;
        expr = { kind: "member", obj: expr, prop, line: expr.line };
      } else if (this.match("punc", "(")) {
        const args: Expr[] = [];
        while (this.peek().value !== ")" && this.peek().type !== "eof") {
          args.push(this.parseExpr());
          if (!this.match("punc", ",")) break;
        }
        this.expect("punc", ")");
        expr = { kind: "call", callee: expr, args, line: expr.line };
      } else if (this.match("punc", "[")) {
        const idx = this.parseExpr();
        this.expect("punc", "]");
        expr = { kind: "index", obj: expr, idx, line: expr.line };
      } else if (this.peek().type === "op" && ["++", "--"].includes(this.peek().value)) {
        const op = this.next().value;
        expr = { kind: "unary", op, expr, prefix: false, line: expr.line };
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === "num") {
      this.next();
      return { kind: "lit", value: Number(t.value), line: t.line };
    }
    if (t.type === "str" || t.type === "char") {
      this.next();
      return { kind: "lit", value: t.value, line: t.line };
    }
    if (t.type === "interp") {
      this.next();
      return { kind: "interp", raw: t.value, line: t.line };
    }
    if (t.type === "id" && t.value === "true") {
      this.next();
      return { kind: "lit", value: true, line: t.line };
    }
    if (t.type === "id" && t.value === "false") {
      this.next();
      return { kind: "lit", value: false, line: t.line };
    }
    if (t.type === "id" && t.value === "null") {
      this.next();
      return { kind: "lit", value: null, line: t.line };
    }
    if (t.type === "id" && t.value === "new") {
      this.next();
      if (this.match("punc", "[")) {
        this.expect("punc", "]");
        this.expect("punc", "{");
        const items: Expr[] = [];
        while (this.peek().value !== "}" && this.peek().type !== "eof") {
          items.push(this.parseExpr());
          if (!this.match("punc", ",")) break;
        }
        this.expect("punc", "}");
        return { kind: "arrayLit", items, line: t.line };
      }
      const typeName = this.expect("id").value + this.skipTypeArgs();
      if (this.match("punc", "[")) {
        if (this.match("punc", "]")) {
          this.expect("punc", "{");
          const items: Expr[] = [];
          while (this.peek().value !== "}" && this.peek().type !== "eof") {
            items.push(this.parseExpr());
            if (!this.match("punc", ",")) break;
          }
          this.expect("punc", "}");
          return { kind: "arrayLit", items, line: t.line };
        }
        const size = this.parseExpr();
        this.expect("punc", "]");
        return { kind: "newArr", size, line: t.line };
      }
      const args: Expr[] = [];
      if (this.match("punc", "(")) {
        while (this.peek().value !== ")" && this.peek().type !== "eof") {
          args.push(this.parseExpr());
          if (!this.match("punc", ",")) break;
        }
        this.expect("punc", ")");
      }
      let initItems: Expr[] | undefined;
      if (this.match("punc", "{")) {
        initItems = [];
        while (this.peek().value !== "}" && this.peek().type !== "eof") {
          initItems.push(this.parseExpr());
          if (!this.match("punc", ",")) break;
        }
        this.expect("punc", "}");
      }
      return { kind: "newObj", typeName, args, initItems, line: t.line };
    }
    if (t.type === "punc" && t.value === "{") {
      this.next();
      const items: Expr[] = [];
      while (this.peek().value !== "}" && this.peek().type !== "eof") {
        items.push(this.parseExpr());
        if (!this.match("punc", ",")) break;
      }
      this.expect("punc", "}");
      return { kind: "arrayLit", items, line: t.line };
    }
    if (t.type === "punc" && t.value === "(") {
      this.next();
      const first = this.parseExpr();
      if (this.match("punc", ",")) {
        const items = [first];
        while (this.peek().value !== ")" && this.peek().type !== "eof") {
          items.push(this.parseExpr());
          if (!this.match("punc", ",")) break;
        }
        this.expect("punc", ")");
        return { kind: "tuple", items, line: t.line };
      }
      this.expect("punc", ")");
      return first;
    }
    if (t.type === "id") {
      this.next();
      return { kind: "var", name: t.value, line: t.line };
    }
    throw new RuntimeErr(
      `error CS1525: Invalid expression term '${t.value}'`,
      t.line,
    );
  }
}

type Env = Map<string, unknown>;

interface ObjInstance {
  __class: string;
  props: Record<string, unknown>;
}

interface DictWrapper {
  __dict: true;
  map: Map<unknown, unknown>;
}

function isDict(v: unknown): v is DictWrapper {
  return typeof v === "object" && v !== null && "__dict" in v;
}
function isObj(v: unknown): v is ObjInstance {
  return typeof v === "object" && v !== null && "__class" in v;
}

function formatVal(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (Array.isArray(v)) return `[${v.map(formatVal).join(", ")}]`;
  return String(v);
}

export function runCSharp(code: string, stdin = ""): RunResult {
  const start = Date.now();
  const stdoutLines: string[] = [];
  let currentLine = "";
  const stdinLines = stdin.split(/\r?\n/);
  let stdinIdx = 0;
  let steps = 0;
  const MAX_STEPS = 12000;

  const tick = (line: number) => {
    if (++steps > MAX_STEPS) {
      throw new RuntimeErr("Execution limit exceeded (possible infinite loop)", line);
    }
  };

  try {
    const tokens = tokenize(code);
    const parser = new Parser(tokens);
    parser.parseProgram();

    const globalEnv: Env = new Map();

    const lookup = (scopes: Env[], name: string): { scope: Env; found: boolean } => {
      for (let i = scopes.length - 1; i >= 0; i--) {
        if (scopes[i].has(name)) return { scope: scopes[i], found: true };
      }
      return { scope: globalEnv, found: false };
    };

    const callMethod = (
      method: MethodDef,
      args: unknown[],
      scopes: Env[],
      thisObj?: ObjInstance,
    ): unknown => {
      const fnScope: Env = new Map();
      if (thisObj) fnScope.set("this", thisObj);
      for (let i = 0; i < method.params.length; i++) {
        const p = method.params[i];
        const val =
          i < args.length
            ? args[i]
            : p.defaultVal
              ? evalExpr(p.defaultVal, scopes)
              : undefined;
        fnScope.set(p.name, val);
      }
      try {
        execStmts(method.body, [globalEnv, fnScope], thisObj);
      } catch (sig) {
        if (sig instanceof ReturnSignal) return sig.value;
        throw sig;
      }
      return undefined;
    };

    const evalInterpolated = (raw: string, scopes: Env[], line: number, thisObj?: ObjInstance): string => {
      let out = "";
      let i = 0;
      while (i < raw.length) {
        if (raw[i] === "{") {
          if (raw[i + 1] === "{") {
            out += "{";
            i += 2;
            continue;
          }
          i++;
          let depth = 1;
          let exprSrc = "";
          while (i < raw.length && depth > 0) {
            if (raw[i] === "{") depth++;
            else if (raw[i] === "}") {
              depth--;
              if (depth === 0) break;
            }
            exprSrc += raw[i++];
          }
          i++;
          const subTokens = tokenize(exprSrc);
          const subParser = new Parser(subTokens);
          const subExpr = (subParser as unknown as { parseExpr: () => Expr }).parseExpr();
          out += formatVal(evalExpr(subExpr, scopes, thisObj));
        } else {
          out += raw[i++];
        }
      }
      return out;
    };

    const evalExpr = (expr: Expr, scopes: Env[], thisObj?: ObjInstance): unknown => {
      tick(expr.line);
      switch (expr.kind) {
        case "lit":
          return expr.value;
        case "interp":
          return evalInterpolated(expr.raw, scopes, expr.line, thisObj);
        case "var": {
          const hit = lookup(scopes, expr.name);
          if (hit.found) return hit.scope.get(expr.name);
          if (thisObj && expr.name in thisObj.props) return thisObj.props[expr.name];
          if (["Console", "Math", "Convert", "int", "double", "string"].includes(expr.name)) {
            return { __builtinType: expr.name };
          }
          throw new RuntimeErr(
            `error CS0103: The name '${expr.name}' does not exist in the current context`,
            expr.line,
          );
        }
        case "arrayLit":
          return expr.items.map((it) => evalExpr(it, scopes, thisObj));
        case "tuple":
          return expr.items.map((it) => evalExpr(it, scopes, thisObj));
        case "newArr": {
          const len = Number(evalExpr(expr.size, scopes, thisObj));
          return new Array(Math.max(0, Math.min(len, 1000))).fill(0);
        }
        case "newObj": {
          const base = expr.typeName.split("<")[0];
          if (base === "List") {
            return expr.initItems
              ? expr.initItems.map((it) => evalExpr(it, scopes, thisObj))
              : [];
          }
          if (base === "Dictionary") {
            return { __dict: true, map: new Map() } as DictWrapper;
          }
          if (base === "Exception" || base === "DivideByZeroException") {
            const msg = expr.args[0] ? String(evalExpr(expr.args[0], scopes, thisObj)) : "Exception thrown";
            return { type: base, Message: msg };
          }
          const cls = parser.classes.get(base);
          if (!cls) {
            throw new RuntimeErr(`error CS0246: The type '${base}' could not be found`, expr.line);
          }
          const inst: ObjInstance = { __class: cls.name, props: {} };
          for (const f of cls.fields) {
            inst.props[f.name] = f.init ? evalExpr(f.init, scopes, inst) : undefined;
          }
          const argVals = expr.args.map((a) => evalExpr(a, scopes, thisObj));
          const ctor = cls.constructors.find((c) => c.params.length === argVals.length) ?? cls.constructors[0];
          if (ctor) {
            const fnScope: Env = new Map();
            ctor.params.forEach((p, idx) => {
              fnScope.set(p.name, idx < argVals.length ? argVals[idx] : undefined);
            });
            execStmts(ctor.body, [globalEnv, fnScope], inst);
          }
          return inst;
        }
        case "unary": {
          if (expr.op === "!") return !evalExpr(expr.expr, scopes, thisObj);
          if (expr.op === "-") return -Number(evalExpr(expr.expr, scopes, thisObj));
          if (expr.op === "+") return +Number(evalExpr(expr.expr, scopes, thisObj));
          if (expr.op === "++" || expr.op === "--") {
            const delta = expr.op === "++" ? 1 : -1;
            const oldVal = Number(evalExpr(expr.expr, scopes, thisObj));
            const nextVal = oldVal + delta;
            assignTarget(expr.expr, nextVal, scopes, thisObj);
            return expr.prefix ? nextVal : oldVal;
          }
          return undefined;
        }
        case "bin": {
          if (expr.op === "&&") {
            return Boolean(evalExpr(expr.left, scopes, thisObj)) && Boolean(evalExpr(expr.right, scopes, thisObj));
          }
          if (expr.op === "||") {
            return Boolean(evalExpr(expr.left, scopes, thisObj)) || Boolean(evalExpr(expr.right, scopes, thisObj));
          }
          const l = evalExpr(expr.left, scopes, thisObj);
          const r = evalExpr(expr.right, scopes, thisObj);
          switch (expr.op) {
            case "+":
              return typeof l === "string" || typeof r === "string"
                ? formatVal(l) + formatVal(r)
                : Number(l) + Number(r);
            case "-":
              return Number(l) - Number(r);
            case "*":
              return Number(l) * Number(r);
            case "/":
              if (Number(r) === 0) {
                throw new ThrownSignal({
                  type: "DivideByZeroException",
                  Message: "Attempted to divide by zero.",
                });
              }
              return typeof l === "number" && Number.isInteger(l) && Number.isInteger(Number(r))
                ? Math.trunc(l / Number(r))
                : Number(l) / Number(r);
            case "%":
              return Number(l) % Number(r);
            case "==":
              return l === r;
            case "!=":
              return l !== r;
            case "<":
              return Number(l) < Number(r);
            case "<=":
              return Number(l) <= Number(r);
            case ">":
              return Number(l) > Number(r);
            case ">=":
              return Number(l) >= Number(r);
            case "??":
              return l ?? r;
          }
          return undefined;
        }
        case "ternary":
          return evalExpr(expr.cond, scopes, thisObj)
            ? evalExpr(expr.a, scopes, thisObj)
            : evalExpr(expr.b, scopes, thisObj);
        case "switchExpr": {
          const subj = evalExpr(expr.subject, scopes, thisObj);
          for (const arm of expr.arms) {
            if (arm.isDefault) return evalExpr(arm.result, scopes, thisObj);
            const target = evalExpr(arm.val!, scopes, thisObj);
            let ok = false;
            if (!arm.op) ok = subj === target;
            else if (arm.op === ">=") ok = Number(subj) >= Number(target);
            else if (arm.op === "<=") ok = Number(subj) <= Number(target);
            else if (arm.op === ">") ok = Number(subj) > Number(target);
            else if (arm.op === "<") ok = Number(subj) < Number(target);
            if (ok) return evalExpr(arm.result, scopes, thisObj);
          }
          return undefined;
        }
        case "assign": {
          const rhs = evalExpr(expr.value, scopes, thisObj);
          if (expr.op === "=") {
            assignTarget(expr.target, rhs, scopes, thisObj);
            return rhs;
          }
          const cur = evalExpr(expr.target, scopes, thisObj);
          const next =
            expr.op === "+="
              ? typeof cur === "string"
                ? cur + formatVal(rhs)
                : Number(cur) + Number(rhs)
              : expr.op === "-="
                ? Number(cur) - Number(rhs)
                : expr.op === "*="
                  ? Number(cur) * Number(rhs)
                  : Number(cur) / Number(rhs);
          assignTarget(expr.target, next, scopes, thisObj);
          return next;
        }
        case "member": {
          const obj = evalExpr(expr.obj, scopes, thisObj);
          if (Array.isArray(obj)) {
            if (expr.prop === "Length" || expr.prop === "Count") return obj.length;
            return { __boundTarget: obj, prop: expr.prop };
          }
          if (typeof obj === "string") {
            if (expr.prop === "Length") return obj.length;
            return { __boundTarget: obj, prop: expr.prop };
          }
          if (isDict(obj)) {
            if (expr.prop === "Count") return obj.map.size;
            return { __boundTarget: obj, prop: expr.prop };
          }
          if (isObj(obj)) {
            const cls = parser.classes.get(obj.__class);
            if (cls?.methods.has(expr.prop)) {
              return { __boundObj: obj, method: cls.methods.get(expr.prop)! };
            }
            return obj.props[expr.prop];
          }
          if (typeof obj === "object" && obj !== null && expr.prop in obj) {
            return (obj as Record<string, unknown>)[expr.prop];
          }
          return { __boundTarget: obj, prop: expr.prop };
        }
        case "index": {
          const obj = evalExpr(expr.obj, scopes, thisObj);
          const idx = evalExpr(expr.idx, scopes, thisObj);
          if (Array.isArray(obj)) return obj[Number(idx)];
          if (typeof obj === "string") return obj[Number(idx)];
          if (isDict(obj)) return obj.map.get(idx);
          throw new RuntimeErr("Cannot index into value", expr.line);
        }
        case "call": {
          const args = expr.args.map((a) => evalExpr(a, scopes, thisObj));
          if (expr.callee.kind === "var") {
            const fn = parser.topMethods.get(expr.callee.name);
            if (fn) return callMethod(fn, args, scopes);
            if (thisObj) {
              const cls = parser.classes.get(thisObj.__class);
              const cm = cls?.methods.get(expr.callee.name);
              if (cm) return callMethod(cm, args, scopes, thisObj);
            }
            for (const cls of parser.classes.values()) {
              const sm = cls.methods.get(expr.callee.name);
              if (sm && sm.isStatic) return callMethod(sm, args, scopes);
            }
          }
          if (expr.callee.kind === "member") {
            const target = evalExpr(expr.callee.obj, scopes, thisObj);
            const m = expr.callee.prop;
            if (
              typeof target === "object" &&
              target !== null &&
              "__builtinType" in target
            ) {
              const bt = (target as { __builtinType: string }).__builtinType;
              if (bt === "Console") {
                if (m === "WriteLine") {
                  stdoutLines.push(currentLine + (args.length ? formatVal(args[0]) : ""));
                  currentLine = "";
                  return undefined;
                }
                if (m === "Write") {
                  currentLine += args.length ? formatVal(args[0]) : "";
                  return undefined;
                }
                if (m === "ReadLine") {
                  return stdinLines[stdinIdx++] ?? "";
                }
              }
              if (bt === "Math") {
                const a = Number(args[0] ?? 0);
                const b = Number(args[1] ?? 0);
                if (m === "Sqrt") return Math.sqrt(a);
                if (m === "Pow") return Math.pow(a, b);
                if (m === "Abs") return Math.abs(a);
                if (m === "Max") return Math.max(a, b);
                if (m === "Min") return Math.min(a, b);
                if (m === "Round") return Math.round(a);
              }
              if (bt === "int" && m === "Parse") return parseInt(String(args[0]), 10);
              if (bt === "double" && m === "Parse") return parseFloat(String(args[0]));
            }
            if (Array.isArray(target)) {
              if (m === "Add") { target.push(args[0]); return undefined; }
              if (m === "Remove") {
                const idx = target.indexOf(args[0]);
                if (idx !== -1) target.splice(idx, 1);
                return undefined;
              }
              if (m === "Contains") return target.includes(args[0]);
              if (m === "Clear") { target.length = 0; return undefined; }
            }
            if (typeof target === "string") {
              if (m === "ToUpper") return target.toUpperCase();
              if (m === "ToLower") return target.toLowerCase();
              if (m === "Trim") return target.trim();
              if (m === "Contains") return target.includes(String(args[0] ?? ""));
            }
            if (isDict(target)) {
              if (m === "ContainsKey") return target.map.has(args[0]);
              if (m === "Add") { target.map.set(args[0], args[1]); return undefined; }
            }
            if (isObj(target)) {
              const cls = parser.classes.get(target.__class);
              const cm = cls?.methods.get(m);
              if (cm) return callMethod(cm, args, scopes, target);
            }
          }
          throw new RuntimeErr("Cannot invoke target", expr.line);
        }
      }
    };

    const assignTarget = (target: Expr, val: unknown, scopes: Env[], thisObj?: ObjInstance) => {
      if (target.kind === "var") {
        const hit = lookup(scopes, target.name);
        if (hit.found) {
          hit.scope.set(target.name, val);
          return;
        }
        if (thisObj && target.name in thisObj.props) {
          thisObj.props[target.name] = val;
          return;
        }
        throw new RuntimeErr(`error CS0103: '${target.name}' is not declared`, target.line);
      }
      if (target.kind === "member") {
        const obj = evalExpr(target.obj, scopes, thisObj);
        if (isObj(obj)) {
          obj.props[target.prop] = val;
          return;
        }
      }
      if (target.kind === "index") {
        const obj = evalExpr(target.obj, scopes, thisObj);
        const idx = evalExpr(target.idx, scopes, thisObj);
        if (Array.isArray(obj)) {
          obj[Number(idx)] = val;
          return;
        }
        if (isDict(obj)) {
          obj.map.set(idx, val);
          return;
        }
      }
    };

    const execStmts = (stmts: Stmt[], scopes: Env[], thisObj?: ObjInstance) => {
      for (const s of stmts) execStmt(s, scopes, thisObj);
    };

    const execStmt = (stmt: Stmt, scopes: Env[], thisObj?: ObjInstance) => {
      tick(stmt.line);
      switch (stmt.kind) {
        case "block": {
          const inner: Env = new Map();
          execStmts(stmt.body, [...scopes, inner], thisObj);
          return;
        }
        case "varDecl": {
          const val = stmt.init ? evalExpr(stmt.init, scopes, thisObj) : undefined;
          scopes[scopes.length - 1].set(stmt.name, val);
          return;
        }
        case "multiDecl":
          return;
        case "expr":
          evalExpr(stmt.expr, scopes, thisObj);
          return;
        case "if":
          if (evalExpr(stmt.cond, scopes, thisObj)) {
            execStmt(stmt.then, scopes, thisObj);
          } else if (stmt.elseBranch) {
            execStmt(stmt.elseBranch, scopes, thisObj);
          }
          return;
        case "while": {
          while (evalExpr(stmt.cond, scopes, thisObj)) {
            try {
              execStmt(stmt.body, scopes, thisObj);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          return;
        }
        case "doWhile": {
          do {
            try {
              execStmt(stmt.body, scopes, thisObj);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          } while (evalExpr(stmt.cond, scopes, thisObj));
          return;
        }
        case "for": {
          const loopScope: Env = new Map();
          const nextScopes = [...scopes, loopScope];
          if (stmt.init) execStmt(stmt.init, nextScopes, thisObj);
          while (!stmt.cond || evalExpr(stmt.cond, nextScopes, thisObj)) {
            try {
              execStmt(stmt.body, nextScopes, thisObj);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) {
                if (stmt.step) evalExpr(stmt.step, nextScopes, thisObj);
                continue;
              }
              throw sig;
            }
            if (stmt.step) evalExpr(stmt.step, nextScopes, thisObj);
          }
          return;
        }
        case "foreach": {
          const col = evalExpr(stmt.iter, scopes, thisObj);
          const items: unknown[] = Array.isArray(col)
            ? col
            : typeof col === "string"
              ? col.split("")
              : isDict(col)
                ? Array.from(col.map.entries())
                : [];
          for (const item of items) {
            const loopScope: Env = new Map();
            if (stmt.varNames && Array.isArray(item)) {
              stmt.varNames.forEach((n, idx) => loopScope.set(n, item[idx]));
            } else {
              loopScope.set(stmt.varName, item);
            }
            try {
              execStmt(stmt.body, [...scopes, loopScope], thisObj);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          return;
        }
        case "switch": {
          const subj = evalExpr(stmt.subject, scopes, thisObj);
          let matched = false;
          for (const c of stmt.cases) {
            if (!matched && !c.isDefault) {
              if (evalExpr(c.val!, scopes, thisObj) === subj) matched = true;
            }
            if (matched || c.isDefault) {
              try {
                execStmts(c.body, scopes, thisObj);
              } catch (sig) {
                if (sig instanceof BreakSignal) break;
                throw sig;
              }
              break;
            }
          }
          return;
        }
        case "return":
          throw new ReturnSignal(
            stmt.expr ? evalExpr(stmt.expr, scopes, thisObj) : undefined,
          );
        case "break":
          throw new BreakSignal();
        case "continue":
          throw new ContinueSignal();
        case "throw": {
          const val = evalExpr(stmt.expr, scopes, thisObj);
          if (typeof val === "object" && val !== null && "Message" in val) {
            throw new ThrownSignal(val as { type: string; Message: string });
          }
          throw new ThrownSignal({ type: "Exception", Message: formatVal(val) });
        }
        case "try": {
          try {
            execStmt(stmt.body, scopes, thisObj);
          } catch (sig) {
            if (sig instanceof ThrownSignal && stmt.catchBody) {
              const catchScope: Env = new Map();
              if (stmt.catchVar) catchScope.set(stmt.catchVar, sig.err);
              execStmt(stmt.catchBody, [...scopes, catchScope], thisObj);
            } else if (sig instanceof RuntimeErr && stmt.catchBody) {
              const catchScope: Env = new Map();
              if (stmt.catchVar) {
                catchScope.set(stmt.catchVar, { type: "Exception", Message: sig.message });
              }
              execStmt(stmt.catchBody, [...scopes, catchScope], thisObj);
            } else if (!(sig instanceof ThrownSignal)) {
              throw sig;
            }
          } finally {
            if (stmt.finallyBody) execStmt(stmt.finallyBody, scopes, thisObj);
          }
          return;
        }
      }
    };

    // Execute Main() if a class has static Main, else top-level statements & topMethods
    let mainMethod: MethodDef | undefined = parser.topMethods.get("Main");
    if (!mainMethod) {
      for (const cls of parser.classes.values()) {
        if (cls.methods.has("Main")) {
          mainMethod = cls.methods.get("Main");
          break;
        }
      }
    }

    if (parser.topStmts.length > 0) {
      execStmts(parser.topStmts, [globalEnv]);
    }
    if (mainMethod) {
      callMethod(mainMethod, [], [globalEnv]);
    }
    if (currentLine.length > 0) stdoutLines.push(currentLine);

    return {
      stdout: stdoutLines.join("\n"),
      stderr: "",
      exitCode: 0,
      timeMs: Date.now() - start,
      command: "dotnet run",
    };
  } catch (err) {
    if (currentLine.length > 0) stdoutLines.push(currentLine);
    let msg = "Runtime error";
    if (err instanceof ThrownSignal) {
      msg = `Unhandled exception. System.${err.err.type}: ${err.err.Message}`;
    } else if (err instanceof RuntimeErr) {
      msg = `Program.cs(${err.line},1): ${err.message}`;
    } else if (err instanceof Error) {
      msg = err.message;
    }
    return {
      stdout: stdoutLines.join("\n"),
      stderr: msg,
      exitCode: 1,
      timeMs: Date.now() - start,
      command: "dotnet run",
    };
  }
}
