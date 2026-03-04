import Calculator from "@/components/Calculator";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Hero Header */}
      <header className="pt-12 pb-8 text-center px-4">
        <p className="text-(--text-subheading-xs) text-(--color-primary-base) uppercase tracking-[0.25em] mb-4">
          Toronto &middot; Ontario &middot; Canada
        </p>
        <h1 className="font-serif text-5xl sm:text-6xl font-normal text-(--color-text-strong-950) leading-tight mb-1">
          First-Time Home Buyer
        </h1>
        <h2 className="font-serif text-5xl sm:text-6xl italic font-normal text-(--color-primary-base) leading-tight mb-6">
          Cost Calculator
        </h2>
        <p className="text-(--text-paragraph-sm) text-(--color-text-sub-600) max-w-md mx-auto leading-relaxed">
          Estimate your true purchase cost, eligible rebates, and mortgage details
          <br />— updated for 2025–2026.
        </p>
        <div className="mt-6 mx-auto w-16 h-px bg-(--color-stroke-sub-300)" />
      </header>

      {/* Main content */}
      <div className="flex-1 mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        <Calculator />
      </div>

      {/* Footer */}
      <footer className="border-t border-(--color-stroke-soft-200) py-5 bg-white/40">
        <p className="text-center text-(--text-paragraph-xs) text-(--color-text-soft-400)">
          For educational purposes only. Consult a licensed mortgage professional before making financial decisions.
        </p>
      </footer>
    </main>
  );
}
