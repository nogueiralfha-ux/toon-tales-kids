import React from 'react';
import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Ana Carolina M.',
    role: 'Mãe do Pedro (5 anos) · São Paulo, SP',
    rating: 5,
    text: 'Meu filho não largava o YouTube Kids, mesmo com conteúdo duvidoso. Quando coloquei o Toon Tales, ele pediu mais Davi no dia seguinte. Pela primeira vez, tela virou aprendizado de verdade.',
    highlight: 'Tela virou aprendizado',
    avatar: 'AC',
  },
  {
    name: 'Pr. Ricardo Almeida',
    role: 'Pai de 3 filhos · Escola Bíblica Dominical',
    rating: 5,
    text: 'Uso os áudios na minha classe de crianças de 4 a 7 anos. A qualidade do áudio impressiona — as crianças ficam atentas ouvindo. Os pais começaram a perguntar o que eu estava usando.',
    highlight: 'Atenção total na classe',
    avatar: 'RA',
  },
  {
    name: 'Juliana e Marcos',
    role: 'Pais da Sofia (6) e Lucas (4) · Brasília, DF',
    rating: 5,
    text: 'Assinamos o plano familiar e em 2 semanas já tínhamos impresso 8 livrinhos para colorir. Vale cada centavo pela tranquilidade que temos na rotina de casa.',
    highlight: 'Rotina tranquila em família',
    avatar: 'JM',
  },
  {
    name: 'Fernanda Costa',
    role: 'Mãe do Miguel (7) · Curitiba, PR',
    rating: 5,
    text: 'Trabalho o dia todo e me preocupava com o tempo de tela. Agora o Miguel ouve as histórias enquanto desenha e já memorizou passagens inteiras.',
    highlight: 'Memorização natural',
    avatar: 'FC',
  },
  {
    name: 'Carlos Eduardo',
    role: 'Pai da Helena (5) · Rio de Janeiro, RJ',
    rating: 5,
    text: 'Entramos no plano Fundadores logo no início. Ver a alegria da minha filha acompanhando as histórias e os materiais impressos não tem preço.',
    highlight: 'Alegria em família',
    avatar: 'CE',
  },
  {
    name: 'Dra. Patrícia Lima',
    role: 'Pediatra e mãe do Tomás (6) · Belo Horizonte, MG',
    rating: 5,
    text: 'Sou rigorosa com conteúdo infantil. O Toon Tales tem narrativa calma, sem estímulos agressivos e com valores claros.',
    highlight: 'Narrativa calma e segura',
    avatar: 'PL',
  },
];

export const SocialProofSection: React.FC = () => {
  return (
    <section id="depoimentos" className="py-16 sm:py-20 px-4 sm:px-8 lg:px-14 scroll-mt-20">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber">
              Avaliação das famílias
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white font-brand tracking-tight">
              O que pais e educadores dizem
            </h2>
            <p className="text-sm text-muted">
              Relatos reais de quem substituiu telas agitadas por histórias bíblicas narradas.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm font-bold text-white shrink-0">
            <div className="flex items-center gap-0.5 text-amber">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <span>4,9 / 5</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((item) => (
            <article
              key={item.name}
              className="bg-surface rounded-[var(--radius-card)] p-6 ring-1 ring-white/[0.07] flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber">
                    {[...Array(item.rating)].map((_, j) => (
                      <Star key={j} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-coral">
                    {item.highlight}
                  </span>
                </div>

                <p className="text-sm text-white/85 leading-relaxed">
                  "{item.text}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
                <div className="w-9 h-9 rounded-full bg-raised ring-1 ring-white/15 flex items-center justify-center text-white font-bold text-xs shrink-0">
                  {item.avatar}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-white text-sm truncate">{item.name}</p>
                  <p className="text-xs text-muted truncate">{item.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
