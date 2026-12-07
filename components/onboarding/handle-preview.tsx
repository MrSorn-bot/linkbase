import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

type HandlePreviewProps = {
  /** The handle being typed or saved; empty shows the placeholder. */
  handle: string;
};

const PLACEHOLDER = 'yourname';
const slotBorders = ['border-gray-400', 'border-gray-300', 'border-gray-300'];

// ui.md → Welcome / onboarding: URL badge + phone preview with @handle and empty link slots.
export function HandlePreview({ handle }: HandlePreviewProps) {
  const shown = handle || PLACEHOLDER;

  return (
    <aside aria-label="Live preview of your page" className="flex flex-[0_1_280px] flex-col items-center gap-3.5">
      <Badge variant="white" className="overflow-hidden text-ellipsis">
        linkbase.to/{shown}
      </Badge>
      <div className="h-[460px] w-[248px] rounded-[40px] bg-ink p-2.5 shadow-float">
        <div className="flex h-full flex-col items-center gap-2.5 rounded-[32px] bg-gray-100 px-4 pt-9 pb-4">
          <Avatar name={shown} size="md" decorative />
          <div className="max-w-full truncate font-display text-[17px] font-extrabold tracking-[-0.02em]">
            @{shown}
          </div>
          <div className="mt-2.5 flex w-full flex-col gap-2.5">
            {slotBorders.map((border, index) => (
              <div key={index} className={`h-[42px] rounded-2xl border-[1.5px] border-dashed ${border}`} />
            ))}
          </div>
          <p className="m-0 mt-1 text-center text-xs text-gray-600">Your links will show here</p>
        </div>
      </div>
    </aside>
  );
}
