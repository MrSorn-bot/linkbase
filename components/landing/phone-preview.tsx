const sampleLinks = ['Coding With Abbas | YouTube', 'Udemy Course', 'Newsletter', 'Portfolio'];

// Static product shot of a public profile. Decorative content inside is hidden behind one label.
export function PhonePreview() {
  return (
    <div
      role="img"
      aria-label="Preview of a Linkbase public profile with four links"
      className="mx-auto flex flex-[0_1_280px] justify-center"
    >
      <div className="h-[548px] w-[268px] rounded-[40px] bg-ink p-2.5 shadow-float">
        <div className="flex h-full flex-col items-center gap-2.5 rounded-[32px] bg-gray-100 px-4 pt-9 pb-4">
          <div className="grid size-[72px] place-items-center rounded-full bg-cobalt font-display text-[28px] font-extrabold text-white">
            G
          </div>
          <div className="font-display text-lg font-extrabold tracking-[-0.02em]">@gabbasdev</div>
          <div className="mb-2 text-center text-xs font-normal text-gray-600">
            Coding courses and videos
          </div>
          <div className="flex w-full flex-col gap-2.5">
            {sampleLinks.map((title) => (
              <div
                key={title}
                className="grid min-h-11 place-items-center rounded-2xl bg-white text-[13px] font-bold shadow-xs"
              >
                {title}
              </div>
            ))}
          </div>
          <div className="mt-auto font-display text-[13px] font-black text-gray-600">Linkbase</div>
        </div>
      </div>
    </div>
  );
}
