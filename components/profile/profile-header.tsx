import { Avatar } from '@/components/ui/avatar';

type ProfileHeaderProps = {
  handle: string;
};

// ui.md → ProfileHeader. Bio and social links: not built (users have no such fields yet).
export function ProfileHeader({ handle }: ProfileHeaderProps) {
  return (
    <header className="flex flex-col items-center gap-4 pt-[clamp(8px,3vw,24px)] text-center">
      <Avatar name={handle} size="lg" />
      <h1 className="m-0 font-display text-2xl leading-[1.2] font-extrabold tracking-[-0.02em] break-all">
        @{handle}
      </h1>
    </header>
  );
}
