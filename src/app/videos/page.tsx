import library from '../../../content/video-library.json';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Videos',
  description: 'Every LetsVibeAI video in one place: the AI Daily news videos, course lessons and featured talks.',
  path: '/videos',
});

type Item = {
  id: string;
  category: string;
  title: string;
  date: string | null;
  seconds: number;
  src: string;
  poster: string;
};

const sections: { key: string; label: string; blurb: string }[] = [
  { key: 'daily-build', label: 'LiveBuildAI Daily', blurb: 'The daily LiveBuildAI issue as a short video.' },
  { key: 'featured', label: 'Featured', blurb: 'Talks and explainers.' },
  { key: 'ai-daily', label: 'AI Daily', blurb: 'The daily AI news video, newest first.' },
  { key: 'courses', label: 'Course videos', blurb: 'Tutorial videos from the GitHub and free-website courses.' },
];

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
}

export default function VideosPage() {
  const items = library as Item[];
  return (
    <div className="wrap py-16 sm:py-20">
      <p className="eyebrow text-signal">Watch</p>
      <h1 className="mt-3 text-display">Videos</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Every LetsVibeAI video in one place. New AI Daily videos are added as they are published.
      </p>
      {sections.map((sec) => {
        const list = items
          .filter((i) => i.category === sec.key)
          .sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.title.localeCompare(b.title));
        if (!list.length) return null;
        return (
          <section key={sec.key} className="mt-14" id={sec.key}>
            <h2 className="text-2xl font-bold tracking-tight text-ink">{sec.label}</h2>
            <p className="mt-1 text-sm text-muted">{sec.blurb}</p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((v) => (
                <figure key={v.id} className="card overflow-hidden">
                  <video
                    className="aspect-video w-full bg-navy-900"
                    controls
                    playsInline
                    preload="none"
                    poster={v.poster}
                    title={v.title}
                  >
                    <source src={v.src} type="video/mp4" />
                  </video>
                  <figcaption className="p-4">
                    <p className="font-semibold text-ink">{v.title}</p>
                    <p className="mt-1 font-mono text-[11px] text-muted">{fmt(v.seconds)}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
