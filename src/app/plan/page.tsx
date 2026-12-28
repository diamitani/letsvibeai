import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { PlanForm } from './ui';

export const metadata = pageMeta({
  title: 'Plan your app',
  description: 'Answer five plain questions and get a build brief you can give to an app builder or to Claude. Free.',
  path: '/plan',
});

export default function PlanPage() {
  return (
    <main className="wrap py-10 sm:py-14">
      <h1 className="text-display">Plan it before you build it</h1>
      <p className="mt-3 max-w-xl text-lg leading-7 text-muted">
        Five questions from POP, the project planner. Your answers become a brief that any app builder can follow. Short answers are fine.{' '}
        <Link href="/courses/pop" className="font-semibold text-[#1D4ED8] hover:underline">Take the short POP course</Link>
      </p>
      <PlanForm />
    </main>
  );
}
