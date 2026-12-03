import { spawn } from "child_process";
import { mkdtemp, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import type { Lang } from "@/lib/highlight";
import { runCSharp, type RunResult } from "@/lib/csharp-runner";

export type { RunResult };

const MAX_OUTPUT = 16 * 1024;
const RUN_TIMEOUT_MS = 3000;
const COMPILE_TIMEOUT_MS = 4500;

function runProcess(
  cmd: string,
  args: string[],
  cwd: string,
  stdin: string,
  timeoutMs: number,
): Promise<{ stdout: string; stderr: string; exitCode: number; timedOut: boolean }> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd,
      env: {
        NODE_ENV: "production",
        PATH: process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin",
        HOME: cwd,
        LANG: "C.UTF-8",
      },
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      if (stdout.length < MAX_OUTPUT) {
        stdout += chunk.toString("utf8").slice(0, MAX_OUTPUT - stdout.length);
      }
    });

    child.stderr.on("data", (chunk: Buffer) => {
      if (stderr.length < MAX_OUTPUT) {
        stderr += chunk.toString("utf8").slice(0, MAX_OUTPUT - stderr.length);
      }
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({
        stdout,
        stderr: err.message,
        exitCode: 1,
        timedOut,
      });
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({
        stdout,
        stderr: timedOut
          ? `${stderr ? stderr + "\n" : ""}Execution timed out after ${timeoutMs / 1000}s.`
          : stderr,
        exitCode: timedOut ? 124 : (code ?? 1),
        timedOut,
      });
    });

    if (stdin) {
      child.stdin.write(stdin);
    }
    child.stdin.end();
  });
}

export async function executeCode(
  lang: Lang,
  code: string,
  stdin = "",
): Promise<RunResult> {
  const start = Date.now();

  if (code.length > 25_000) {
    return {
      stdout: "",
      stderr: "Code exceeds 25KB limit.",
      exitCode: 1,
      timeMs: 0,
      command: lang,
    };
  }

  if (lang === "csharp") {
    return runCSharp(code, stdin);
  }

  if (lang === "html") {
    const tagCount = (code.match(/<[a-zA-Z][^>]*>/g) ?? []).length;
    return {
      stdout: `Rendered HTML document (${tagCount} tags, ${code.length} bytes) in live preview.`,
      stderr: "",
      exitCode: 0,
      timeMs: Math.max(1, Date.now() - start),
      command: "browser preview index.html",
    };
  }

  const workdir = await mkdtemp(join(tmpdir(), "learnix-"));
  try {
    if (lang === "python") {
      await writeFile(join(workdir, "main.py"), code, "utf8");
      const res = await runProcess(
        "python3",
        ["-I", "main.py"],
        workdir,
        stdin,
        RUN_TIMEOUT_MS,
      );
      return {
        stdout: res.stdout,
        stderr: res.stderr,
        exitCode: res.exitCode,
        timeMs: Date.now() - start,
        command: "python3 main.py",
      };
    }

    if (lang === "javascript") {
      // Provide a gentle stdin-backed prompt() helper if user calls prompt() in Node
      const needsPrompt = /\bprompt\s*\(/.test(code);
      const wrapped = needsPrompt
        ? `const __in = require("fs").readFileSync(0,"utf8").split(/\\r?\\n/); let __i = 0; globalThis.prompt = (q) => { if (q) process.stdout.write(String(q) + " "); return __in[__i++] ?? ""; };\n${code}`
        : code;
      await writeFile(join(workdir, "main.js"), wrapped, "utf8");
      const res = await runProcess(
        "node",
        ["--max-old-space-size=64", "main.js"],
        workdir,
        stdin,
        RUN_TIMEOUT_MS,
      );
      return {
        stdout: res.stdout,
        stderr: res.stderr,
        exitCode: res.exitCode,
        timeMs: Date.now() - start,
        command: "node main.js",
      };
    }

    if (lang === "cpp") {
      await writeFile(join(workdir, "main.cpp"), code, "utf8");
      const compile = await runProcess(
        "g++",
        ["-std=c++17", "-O1", "-Wall", "main.cpp", "-o", "main"],
        workdir,
        "",
        COMPILE_TIMEOUT_MS,
      );
      if (compile.exitCode !== 0) {
        return {
          stdout: compile.stdout,
          stderr: compile.stderr || "Compilation failed.",
          exitCode: compile.exitCode,
          timeMs: Date.now() - start,
          command: "g++ -std=c++17 main.cpp -o main && ./main",
        };
      }
      const run = await runProcess(
        join(workdir, "main"),
        [],
        workdir,
        stdin,
        RUN_TIMEOUT_MS,
      );
      return {
        stdout: run.stdout,
        stderr: compile.stderr ? `${compile.stderr}\n${run.stderr}`.trim() : run.stderr,
        exitCode: run.exitCode,
        timeMs: Date.now() - start,
        command: "g++ -std=c++17 main.cpp -o main && ./main",
      };
    }

    return {
      stdout: "",
      stderr: `Unsupported language: ${lang}`,
      exitCode: 1,
      timeMs: 0,
      command: lang,
    };
  } finally {
    await rm(workdir, { recursive: true, force: true }).catch(() => {});
  }
}
