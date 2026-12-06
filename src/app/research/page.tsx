import { PortfolioPage } from '@/components/PortfolioPage';
import { AcademicService } from '@/components/AcademicService';
import { ResearchSection } from '@/components/ResearchSection';

export const metadata = { title: 'Research | Nick Soto Conde', description: 'Scientific contribution, publications and robotics research.' };

export default function Page() {
  return <PortfolioPage category="research">
    <AcademicService />
    <ResearchSection />
  </PortfolioPage>;
}
