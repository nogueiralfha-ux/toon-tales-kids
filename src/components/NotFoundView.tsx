import React from 'react';
import { HouseLine } from '@phosphor-icons/react';
import { StorybookOpenIcon } from './icons/BrandIcons';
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
    <section className="relative overflow-hidden min-h-[72vh] flex items-center justify-center px-6 py-20 text-center">
      <img
        src="/characters/noah.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-[50%_20%] opacity-20 blur-sm pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#081813] via-[#081813]/75 to-[#081813]/80 pointer-events-none" />

      <div className="relative z-10 max-w-lg space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber">
          Erro 404
        </p>
        <h1 className="text-3xl sm:text-5xl font-black font-brand text-white tracking-tight leading-tight">
          Essa página saiu da história
        </h1>
        <p className="text-sm sm:text-base text-muted leading-relaxed">
          O endereço solicitado não foi encontrado no catálogo do Toon Tales Kids.
          Volte para o início ou explore todas as temporadas disponíveis.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Button variant="cinema" size="md" onClick={onGoHome}>
            <HouseLine className="w-4 h-4" weight="duotone" />
            <span>Voltar para o início</span>
          </Button>
          <Button variant="secondary" size="md" onClick={onGoCatalog}>
            <StorybookOpenIcon className="w-4 h-4" />
            <span>Ver catálogo</span>
          </Button>
        </div>
      </div>
    </section>
  );
};
