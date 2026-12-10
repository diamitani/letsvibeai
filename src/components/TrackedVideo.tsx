'use client';

import { track } from '@/lib/analytics';

export function TrackedVideo({
  id,
  title,
  src,
  poster,
  section,
}: {
  id: string;
  title: string;
  src: string;
  poster?: string;
  section: string;
}) {
  return (
    <video
      className="aspect-video w-full bg-navy-900"
      controls
      playsInline
      preload="none"
      poster={poster}
      title={title}
      onPlay={() => track('video_play', { video_id: id, title, section })}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
