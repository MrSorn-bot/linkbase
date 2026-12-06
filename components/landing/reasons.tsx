import { Link, Pencil, Zap, type LucideIcon } from 'lucide-react';

type Reason = {
  icon: LucideIcon;
  title: string;
  body: string;
};

const reasons: Reason[] = [
  {
    icon: Zap,
    title: 'Ready in a minute',
    body: 'Pick your handle, add your first link and your page is live.',
  },
  {
    icon: Pencil,
    title: 'Change it anytime',
    body: 'Add, edit or remove links from your dashboard. Your page updates straight away.',
  },
  {
    icon: Link,
    title: 'Free, with no link limit',
    body: 'The core plan costs nothing and lets you add as many links as you like.',
  },
];

export function Reasons() {
  return (
    <section
      aria-label="Why Linkbase"
      className="bg-white px-[clamp(20px,4vw,32px)] py-[clamp(48px,7vw,80px)]"
    >
      <div className="mx-auto grid max-w-[1120px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-8">
        {reasons.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex flex-col gap-3">
            <span className="grid size-12 place-items-center rounded-full bg-green-bright text-green-ink">
              <Icon size={22} aria-hidden="true" />
            </span>
            <h2 className="m-0 text-xl leading-[1.2] font-bold">{title}</h2>
            <p className="m-0 text-gray-600">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
