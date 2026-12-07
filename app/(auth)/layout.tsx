import { Wordmark } from '@/components/ui/wordmark';

// Minimal centered layout for the sign-in screens, without the dashboard shell (routing.md §4).
export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-dvh flex-col bg-gray-100">
      <header className="px-[clamp(20px,4vw,32px)] py-5">
        <Wordmark className="text-[26px] text-ink" />
      </header>
      <main className="flex flex-1 justify-center px-5 pt-[clamp(16px,6vh,64px)] pb-16">
        <div className="w-full max-w-[520px]">{children}</div>
      </main>
    </div>
  );
}
