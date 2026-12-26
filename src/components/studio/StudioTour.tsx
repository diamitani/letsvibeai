import Link from 'next/link';

/** Real screenshot of Studio with a sample app open. */
export function StudioShot() {
  return (
    <img src="/images/studio-workspace.webp" width={1440} height={860} alt="LetsVibeAI Studio: a chat on the left asking for a reading log, and the finished app running on the right" className="mx-auto mt-12 h-auto w-full max-w-5xl rounded-2xl border border-line bg-white shadow-lift" />
  );
}

const steps = [
  { title: 'Describe it', body: 'Say who it is for and what it should do. You see the code being written, then the app itself.' },
  { title: 'Change it', body: 'Ask for changes, switch on expert skills like Phone first or Test and fix, or edit the code by hand. Every version is kept.' },
  { title: 'Understand it', body: 'Use Ask mode to find out how any part works, in plain English. The courses take you deeper.' },
  { title: 'Publish it', body: 'Get a link anyone can open, and a public page that collects everything you have made.' },
];

export function StudioTour() {
  return (
    <section className="border-t border-line bg-white py-16 sm:py-20">
      <div className="wrap">
        <h2 className="max-w-2xl text-display text-ink">From a sentence to something people can use</h2>
        <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-signal pt-4">
              <h3 className="text-lg font-bold tracking-tight">{i + 1}. {s.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 grid items-center gap-6 rounded-2xl bg-navy p-6 text-white sm:p-10 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Bring your team, class or community</h2>
            <p className="mt-2 max-w-2xl text-white/75">Give everyone a seat with more daily builds, run a hands-on workshop on your own ideas, and see how many people started an app and how many published one.</p>
          </div>
          <Link href="/contact?topic=Teams%20%26%20Programs" className="btn bg-white text-ink hover:bg-blue-50">Talk to us about seats</Link>
        </div>
      </div>
    </section>
  );
}
