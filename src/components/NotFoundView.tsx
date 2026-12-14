import React from 'react';
import { Home, BookOpen } from 'lucide-react';
import { Button } from './ui/Button';

interface NotFoundViewProps {
  onGoHome: () => void;
  onGoCatalog: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({
  onGoHome,
  onGoCatalog,
}) => {
  return (
    <section className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface min-h-[60vh] flex items-center justify-center px-6 py-16 text-center">
      <img
        src="/characters/noah.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-15 blur-sm pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/70 pointer-events-none" />

      <div className="relative z-10 max-w-lg space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber">
          Erro 404
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold font-brand text-text leading-tight">
          Essa página saiu da história
        </h1>
        <p className="text-sm sm:text-base text-muted leading-relaxed">
          O endereço que você abriu não foi encontrado no catálogo do Toon Tales Kids.
          Volte para o início ou explore todas as temporadas disponíveis.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" size="md" onClick={onGoHome}>
            <Home className="w-4 h-4" />
            <span>Voltar para o início</span>
          </Button>
          <Button variant="secondary" size="md" onClick={onGoCatalog}>
            <BookOpen className="w-4 h-4" />
            <span>Ver catálogo</span>
          </Button>
        </div>
      </div>
    </section>
  );
};
