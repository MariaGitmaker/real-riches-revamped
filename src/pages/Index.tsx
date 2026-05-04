import scene from "@/assets/scene-menu.jpg";

const Index = () => {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12 text-center">
      <div
        className="absolute inset-0 -z-10 opacity-40"
        style={{ backgroundImage: `url(${scene})`, backgroundSize: "cover", backgroundPosition: "center" }}
        aria-hidden
      />
      <div className="absolute inset-0 -z-10 bg-grad-hero" aria-hidden />

      <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight text-gradient-primary animate-fade-in">
        Riqueza Real
      </h1>
      <p className="mt-4 text-muted-foreground max-w-md animate-fade-in">
        Simulador de vida financeira premium. Construa seu patrimônio do zero ao topo.
      </p>

      <div className="mt-10 surface-card p-6 max-w-md w-full animate-slide-up">
        <p className="text-sm text-muted-foreground">
          A nova versão está sendo construída. A fundação (design system, base de dados na nuvem, motor do jogo e
          catálogo completo de carreiras, investimentos, negócios, imóveis, loja, vida e cartões de crédito) já está
          pronta. Telas, login e avatar entram na próxima atualização.
        </p>
      </div>
    </main>
  );
};

export default Index;
