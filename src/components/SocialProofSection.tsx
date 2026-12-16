import React from 'react';
import { Star } from 'lucide-react';

const testimonials = [
  {
    author: 'Ana Carolina, mãe do Pedro (5)',
    label: 'AVALIAÇÃO DE FAMÍLIA',
    text: 'Meu filho não largava o YouTube Kids, mesmo com conteúdo duvidoso. Quando coloquei o Toon Tales, ele pediu mais Davi no dia seguinte. Pela primeira vez, tela virou aprendizado de verdade.',
  },
  {
    author: 'Pr. Ricardo Almeida, Escola Bíblica',
    label: 'AVALIAÇÃO DE EDUCADOR',
    text: 'Uso os áudios na minha classe de crianças de 4 a 7 anos. A qualidade impressiona — as crianças ficam atentas ouvindo. Os pais começaram a perguntar o que eu estava usando.',
  },
  {
    author: 'Juliana e Marcos, pais da Sofia (6) e Lucas (4)',
    label: 'AVALIAÇÃO DE FAMÍLIA',
    text: 'Assinamos o plano familiar e em duas semanas já tínhamos impresso 8 livrinhos para colorir. Vale cada centavo pela tranquilidade que temos na rotina de casa.',
  },
  {
    author: 'Fernanda Costa, mãe do Miguel (7)',
    label: 'AVALIAÇÃO DE FAMÍLIA',
    text: 'Me preocupava com o excesso de telas. Agora o Miguel ouve as histórias enquanto desenha e já memorizou passagens bíblicas inteiras.',
  },
  {
    author: 'Carlos Eduardo, pai da Helena (5)',
    label: 'FAMÍLIA FUNDADORA',
    text: 'Entramos no Plano Fundador logo no início. Ver a alegria da minha filha acompanhando as histórias no áudio e pintando os cadernos em família não tem preço.',
  },
  {
    author: 'Dra. Patrícia Lima, pediatra e mãe do Tomás (6)',
    label: 'AVALIAÇÃO VERIFICADA',
    text: 'Sou rigorosa com o estímulo infantil. O Toon Tales tem narrativa calma, trilha cinematográfica acolhedora e valores claros em cada episódio.',
  },
];

export const SocialProofSection: React.FC = () => {
  return (
    <section id="depoimentos" className="py-16 sm:py-24 px-4 sm:px-8 scroll-mt-20 bg-[#F5EFE4]">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#55534E]">
            Histórias reais em família
          </p>
          <h2 className="font-editorial text-4xl sm:text-6xl font-normal text-[#181818] tracking-[-0.02em] leading-[1.06]">
            O que os pais dizem<span className="text-[#F5141C]">.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#55534E]">
            Nota média 4,9 de 5 entre famílias, pais e professores da Escola Bíblica.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <article
              key={item.author}
              className="bg-[#FAF7F1] rounded-[24px] p-7 sm:p-8 border border-[#E8E0D2] shadow-[0_12px_36px_rgba(24,24,24,0.06)] flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-0.5 text-[#F5141C]">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#6A655D]">
                    {item.label}
                  </span>
                </div>

                <p className="font-editorial text-[19px] sm:text-[20px] text-[#181818] leading-[1.52]">
                  &ldquo;{item.text}&rdquo;
                </p>
              </div>

              <p className="text-xs sm:text-[13px] font-bold text-[#F5141C]">
                {item.author}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
