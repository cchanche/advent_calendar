export default function App() {
  return (
    <main className="flex min-h-screen supports-[min-height:100dvh]:min-h-dvh items-center justify-center px-5 py-12 text-[#183c32]">
      <div className="w-full max-w-xl">
        <p className="text-xs font-bold tracking-[0.2em] uppercase">A little December ritual</p>
        <div className="mt-6 rounded-3xl bg-[#183c32] px-7 py-12 text-[#f7f4eb] sm:px-12 sm:py-16">
          <span aria-hidden="true" className="text-4xl text-[#e2bd72]">
            ✦
          </span>
          <h1 className="mt-8 font-serif text-5xl leading-tight sm:text-6xl">Advent calendar</h1>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-[#e8eadf]">
            A song and a thought for each day of December.
          </p>
          <p className="mt-8 text-sm font-semibold tracking-wide text-[#e2bd72]">Coming soon</p>
        </div>
        <details className="mt-8 border-b border-[#aab9ae] pb-5">
          <summary className="cursor-pointer rounded font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183c32]">
            Add to your iPhone Home Screen
          </summary>
          <p className="mt-4 leading-relaxed">
            Open this page in Safari, tap Share, then choose Add to Home Screen.
          </p>
        </details>
      </div>
    </main>
  );
}
