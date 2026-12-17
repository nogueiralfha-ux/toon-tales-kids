import React from 'react';
import { Star } from '@phosphor-icons/react';

const testimonials = [
  {
    author: 'Ana Carolina, mãe do Pedro (5)',
    label: 'AVALIAÇÃO DE FAMÍLIA',
    text: 'Meu filho não largava vídeos agitados, mesmo com conteúdo duvidoso. Quando coloquei o Toon Tales, ele pediu mais Davi no dia seguinte. Tela virou momento bom dentro de casa.',
  },
  {
    author: 'Pr. Ricardo Almeida, Escola Bíblica',
    label: 'AVALIAÇÃO DE EDUCADOR',
    text: 'Uso os áudios na minha classe de crianças de 4 a 7 anos. As crianças ficam atentas do começo ao fim, e os pais passaram a pedir os episódios para ouvir durante a semana.',
  },
  {
    author: 'Juliana e Marcos, pais da Sofia (6) e Lucas (4)',
    label: 'AVALIAÇÃO DE FAMÍLIA',
    text: 'Assinamos o plano familiar e em duas semanas já tínhamos impresso 8 livrinhos para colorir. Trouxe paz para a rotina antes de dormir.',
  },
  {
    author: 'Fernanda Costa, mãe do Miguel (7)',
    label: 'AVALIAÇÃO DE FAMÍLIA',
    text: 'Me preocupava com o excesso de estímulos nas telas. Agora o Miguel ouve as histórias enquanto desenha e já memorizou passagens inteiras.',
  },
  {
    author: 'Carlos Eduardo, pai da Helena (5)',
    label: 'FAMÍLIA FUNDADORA',
    text: 'Entramos no Plano Fundador logo no início. Ver a alegria da minha filha acompanhando o áudio e pintando os cadernos na mesa da sala vale cada centavo.',
  },
  {
    author: 'Dra. Patrícia Lima, pediatra e mãe do Tomás (6)',
    label: 'AVALIAÇÃO VERIFICADA',
    text: 'Sou exigente com o ritmo dos conteúdos para crianças. O Toon Tales tem narração calma, som equilibrado e valores bíblicos fáceis de conversar depois.',
  },
];

export const SocialProofSection: React.FC = () => {
  return (
    <section id="depoimentos" className="w-full py-16 sm:py-24 px-4 sm:px-8 scroll-mt-20 bg-[#FAF5EC]">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2A6F5B]">
            Histórias reais em família
          </p>
          <h2 className="font-editorial text-4xl sm:text-6xl font-medium text-[#1C1917] tracking-[-0.02em] leading-[1.06]">
            O que os pais dizem<span className="text-[#F2542D]">.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#57534E]">
            Relatos de pais, mães e professores da Escola Bíblica que usam as histórias em casa e em sala.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <article
              key={item.author}
              className="bg-[#FFFDF9] rounded-[24px] p-7 sm:p-8 border border-[#E4DAC8] shadow-[0_12px_36px_rgba(28,25,23,0.05)] flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-0.5 text-[#F2542D]">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-3.5 h-3.5" weight="fill" />
                    ))}
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#57534E]">
                    {item.label}
                  </span>
                </div>

                <p className="font-editorial text-[19px] sm:text-[20px] text-[#1C1917] leading-[1.52]">
                  &ldquo;{item.text}&rdquo;
                </p>
              </div>

              <p className="text-xs sm:text-[13px] font-bold text-[#F2542D]">
                {item.author}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
