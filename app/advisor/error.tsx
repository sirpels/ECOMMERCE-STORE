"use client";

import Link from "next/link";
import { useTransition } from "react";

export default function AdvisorError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return <section className="py-12 sm:py-20" aria-labelledby="advisor-error-title">
    <p className="eyebrow text-muted">Fabric &amp; Style Advisor</p>
    <h1 id="advisor-error-title" className="display mt-4 text-[clamp(2.25rem,5vw,3.5rem)]">The advisor couldn&apos;t load</h1>
    <p role="alert" className="mt-4 max-w-xl text-base leading-7 text-muted">Please try loading it again. Recovering this page may restart your in-memory conversation.</p>
    <div className="mt-8 flex flex-wrap items-center gap-6">
      <button type="button" disabled={pending} onClick={() => startTransition(() => retry())} className="btn btn-dark">{pending ? "Loading advisor…" : "Try loading the advisor again"}</button>
      <Link href="/" className="link-line inline-flex min-h-11 items-center text-[0.6875rem] font-medium tracking-[0.2em] uppercase">Back to homepage</Link>
    </div>
  </section>;
}
