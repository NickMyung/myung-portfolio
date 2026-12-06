import { PortfolioPage } from '@/components/PortfolioPage';
import { About } from '@/components/About';
import { ContactFooter } from '@/components/ContactFooter';

export const metadata = { title: 'Profile | Nick Soto Conde', description: 'Engineering background, education and contact details.' };

export default function Page() {
  return <PortfolioPage category="profile">
    <About />
    <ContactFooter embedded />
  </PortfolioPage>;
}
