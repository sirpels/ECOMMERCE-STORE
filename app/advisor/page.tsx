import type { Metadata } from "next";
import AdvisorChat from "./advisor-chat";
import { PageHeader } from "../components/collection-page";
import { shouldCrashAdvisorRoute } from "../../lib/ai/dev-scenarios";

export const metadata: Metadata = { title: "Fabric & Style Advisor" };

/** What the Advisor does and does not do, as implemented (see README §6). */
const notes = [
  { title: "Catalogue matches", body: "Product cards come from the store's demonstration catalogue data, with links to each piece." },
  { title: "General guidance", body: "Other suggestions are labelled as general fabric guidance or fashion inspiration — not store stock." },
  { title: "Confirm with the store", body: "Prices, availability and material composition are not verified here. Confirm them with the store on WhatsApp." },
  { title: "Not saved", body: "Conversations are kept in this page only. Please avoid sharing personal details." },
] as const;

export default function AdvisorPage() {
  if (shouldCrashAdvisorRoute()) throw new Error("Local Advisor render test");
  return (
    <div className="full-bleed">
      <section aria-labelledby="advisor-title" className="pb-[var(--space-section)]">
        <PageHeader
          titleId="advisor-title"
          eyebrow="Ask before you choose the cloth"
          title="Fabric & Style Advisor"
          intro="Ask about fabrics, outfits, occasions, and sewing considerations. AI advice can be mistaken; confirm prices and availability with the store."
        />
        <div className="shell grid gap-12 pt-8 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-16">
          <AdvisorChat />
          <aside aria-labelledby="advisor-notes-title" className="lg:pt-6">
            <h2 id="advisor-notes-title" className="eyebrow text-muted">How the Advisor works</h2>
            <dl className="mt-4 border-t border-border">
              {notes.map((note) => (
                <div key={note.title} className="border-b border-border py-4">
                  <dt className="display text-xl">{note.title}</dt>
                  <dd className="mt-1 text-sm leading-6 text-muted">{note.body}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>
    </div>
  );
}
