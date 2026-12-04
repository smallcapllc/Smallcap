import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NewsletterForm from "@/components/NewsletterForm";
import { newsletterName, newsletterPath } from "@/lib/newsletter";
import { pageSocial } from "@/lib/site";

const description =
  "One practical email a week on outreach, discovery calls, and the operations that slow established small businesses down. From Tre Robinson, Small Cap Consulting.";

export const metadata = pageSocial(newsletterName, description, { path: newsletterPath });

const chapters = [
  { index: "01", label: "Outreach" },
  { index: "02", label: "Discovery calls" },
  { index: "03", label: "Operations" },
];

export default function NewsletterPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="relative flex-grow overflow-hidden px-6 pb-28 pt-36 md:pb-36 md:pt-44">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute left-1/2 top-0 h-[640px] w-[980px] -translate-x-1/2 rounded-full bg-primary/10 blur-[130px]" />
          <div className="absolute left-[7%] top-32 hidden h-[560px] w-px bg-gradient-to-b from-transparent via-primary/35 to-transparent lg:block" />
        </div>

        <div className="relative mx-auto max-w-6xl animate-fade">
          <p className="mb-8 max-w-3xl font-outfit text-lg font-semibold leading-snug text-primary sm:text-xl">
            {newsletterName}
          </p>
          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-16">
            <h1 className="font-outfit text-4xl font-bold leading-[0.92] tracking-tighter text-white sm:text-6xl lg:col-span-8 lg:text-7xl">
              The weekly playbook for owners who still{" "}
              <span className="text-gradient">run the business.</span>
            </h1>
            <p className="max-w-md text-base leading-relaxed text-text-dim sm:text-lg lg:col-span-4 lg:pb-1">
              One practical email a week on outreach, discovery calls, and the operations that slow established small
              businesses down. From Tre Robinson, Small Cap Consulting.
            </p>
          </div>

          <div className="mt-14 border-t border-primary/30 pt-10 lg:mt-20">
            <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6 lg:col-span-4 lg:grid-cols-1 lg:gap-5">
                {chapters.map((chapter) => (
                  <li
                    key={chapter.index}
                    className="text-[10px] font-bold uppercase tracking-[0.28em] text-text-dim"
                  >
                    <span className="mr-3 text-primary">{chapter.index}</span>
                    {chapter.label}
                  </li>
                ))}
              </ul>
              <div className="lg:col-span-8">
                <NewsletterForm />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
