import Link from "next/link";
import { getPrefs } from "@/lib/prefs";
import { localePath, t } from "@/lib/i18n";

export default async function NotFound() {
  const { locale } = await getPrefs();
  const tr = t(locale);
  return (
    <div className="mx-auto grid max-w-5xl place-items-center px-4 py-28 text-center">
      <div>
        <p className="font-mono text-6xl font-bold text-indigo-500">404</p>
        <h1 className="lx-text-main mt-4 text-2xl font-bold">{tr.notFoundTitle}</h1>
        <p className="lx-text-muted mt-2 text-sm">{tr.notFoundDesc}</p>
        <Link
          href={localePath(locale, "/")}
          className="mt-6 inline-block rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
        >
          {tr.backArrow} {tr.notFoundBack}
        </Link>
      </div>
    </div>
  );
}
