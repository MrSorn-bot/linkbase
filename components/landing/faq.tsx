import { Accordion, type AccordionItem } from '@/components/ui/accordion';

const faqs: AccordionItem[] = [
  {
    id: 'free',
    question: 'Is Linkbase free?',
    answer: 'Yes. The core plan is free, with no limit on links.',
  },
  {
    id: 'what-to-add',
    question: 'What can I add to my Linkbase?',
    answer:
      'Any http or https link: your videos, courses, newsletter, portfolio or social profiles.',
  },
  {
    id: 'change-username',
    question: 'Can I change my username later?',
    answer: 'Yes. You pick a handle when you sign up, and you can always change it later.',
  },
  {
    id: 'visitors-account',
    question: 'Do visitors need an account to see my page?',
    answer: 'No. Your public page at linkbase.to/yourname is open to everyone.',
  },
  {
    id: 'share',
    question: 'How do I share my Linkbase?',
    answer:
      'Copy your link and paste it into your bio on Instagram, TikTok, YouTube or anywhere else you show up.',
  },
  {
    id: 'edit-remove',
    question: 'Can I edit or remove links?',
    answer: 'Yes. Edit a link right in its row on your dashboard, or delete it after a quick confirm.',
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-6 bg-berry px-[clamp(20px,4vw,32px)] py-[clamp(56px,8vw,90px)] text-white"
    >
      <div className="mx-auto flex max-w-[760px] flex-col gap-8">
        <h2
          id="faq-title"
          className="m-0 text-center font-display text-[clamp(32px,5vw,48px)] leading-[1.05] font-black tracking-[-0.02em]"
        >
          Questions, answered
        </h2>
        <Accordion items={faqs} defaultOpenIndex={0} onDark />
      </div>
    </section>
  );
}
