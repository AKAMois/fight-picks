interface LoginScreenProps {
  onLogin: () => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-block h-3 w-3 rounded-full bg-accent" />
          <span className="text-lg font-bold tracking-widest uppercase">Fight Picks</span>
        </div>
      </header>
      <section className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-xl w-full text-center space-y-8">
          <p className="text-accent font-semibold tracking-[0.3em] uppercase text-sm">Pronòstics MMA</p>
          <h1 className="text-4xl sm:text-6xl font-black uppercase leading-tight tracking-tight">
            Fes els teus <span className="text-accent">picks</span>
          </h1>
          <p className="text-muted text-base sm:text-lg max-w-md mx-auto">
            Registra els teus pronòstics de combats, desa els resultats reals i segueix les teves estadístiques d&apos;encert.
          </p>
          <button
            onClick={onLogin}
            className="inline-flex items-center justify-center rounded bg-accent hover:bg-accent-dark text-white font-bold uppercase tracking-wide px-8 py-3 transition-colors"
          >
            Inicia sessió amb Google
          </button>
          <p className="text-xs text-muted">Només text. Sense marques registrades.</p>
        </div>
      </section>
    </main>
  );
}
