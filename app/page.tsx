import { Faq } from '@/components/landing/faq';
import { FinalCta } from '@/components/landing/final-cta';
import { Hero } from '@/components/landing/hero';
import { Reasons } from '@/components/landing/reasons';
import { SiteFooter } from '@/components/landing/site-footer';

export default function HomePage() {
  return (
    <>
      <main id="top">
        <Hero />
        <Reasons />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
