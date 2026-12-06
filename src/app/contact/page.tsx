import { redirect } from 'next/navigation';
import { sectionHref } from '@/lib/portfolio-routing';

export default function Page() {
  redirect(sectionHref('#contact'));
}
