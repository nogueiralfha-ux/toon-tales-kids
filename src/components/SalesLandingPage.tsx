import React, { useState, lazy, Suspense } from 'react';
import { BIBLE_SEASONS, ALL_EPISODES, Episode, getEpisodeById } from '../data/catalog';
import { CHARACTERS_DATA } from '../data/charactersData';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { FoundersPlan } from './FoundersPlan';
import { SocialProofSection } from './SocialProofSection';
import { SupportedCurrency } from '../config/checkoutConfig';
import {
  Play,
  ArrowRight,
  Video,
  Headphones,
  BookOpen,
  Palette,
  FlaskConical,
  ShieldCheck,
  Crown,
  ChevronDown,
  MessageCircle,
  X,
  Layers,
  ExternalLink,
  Smartphone,
  Tv,
  Tablet,
  Globe,
} from 'lucide-react';

const CheckoutLeadModal = lazy(() =>
  import('./CheckoutLeadModal').then((m) => ({ default: m.CheckoutLeadModal }))
);
const AmbassadorModal = lazy(() =>
  import('./AmbassadorModal').then((m) => ({ default: m.AmbassadorModal }))
);

interface SalesLandingPageProps {
  onEnterPlatform?: () => void;
}

export type PlanType =
  | 'pessoal_mensal'
  | 'pessoal_anual'
  | 'familiar_mensal'
  | 'familiar_anual'
  | 'vitalicio';
export type LangType = 'pt' | 'en' | 'es';
type ShowcaseTab = 'audio' | 'seasons' | 'books' | 'labkids';

const SAMPLE_EPISODE_IDS = ['t2e5', 't1e1', 't3e1'];
const STAGE_CHARACTER_IDS = ['davi', 'jesus', 'daniel', 'ester'];

const LANDING_FAQS = [
  {
    q: 'Qual a diferença entre o Site e o App Toon Tales Kids?',
    a: 'Esta página apresenta a plataforma, permite ouvir gratuitamente a prévia em 3 idiomas e escolher o seu plano. Já o App Toon Tales Kids (/app) é o ambiente de streaming fechado para sua família assistir, ouvir, ler e pintar sem anúncios.',
  },
  {
    q: 'O que vem dentro da plataforma assim que eu assino?',
    a: 'Você recebe acesso imediato ao streaming com as Temporadas 1 a 5 (conforme o plano escolhido), filmes em vídeo HD, livros ilustrados em PDF, cadernos para colorir, estúdio de pintura online, roteiros interativos, quizzes bíblicos e modo hora de dormir.',
  },
  {
    q: 'Como funciona o Módulo Trilíngue (Português, Inglês e Espanhol)?',
    a: 'Os episódios possuem faixas de áudio narradas em Português, Inglês e Espanhol, além de livros digitais nos 3 idiomas. Os planos Pessoal e Familiar incluem todo o catálogo em Português; o Plano Fundador Pioneiro libera o módulo trilíngue completo e a Temporada 5.',
  },
  {
    q: 'Os livros para colorir e atividades são para imprimir em casa?',
    a: 'Sim. Todos os livros ilustrados e cadernos de atividades em PDF ficam disponíveis dentro do App para baixar e imprimir quantas vezes quiser, além do Estúdio de Pintura online direto na tela.',
  },
  {
    q: 'Em quais dispositivos funciona e como é a garantia?',
    a: 'Funciona no celular, tablet, computador e Smart TV, sem anúncios ou compras dentro do app. Nos planos mensais você cancela quando quiser, e toda assinatura tem pagamento processado com garantia pela Hotmart.',
  },
];

export const SalesLandingPage: React.FC<SalesLandingPageProps> = ({ onEnterPlatform }) => {
  const [selectedHeroCharId, setSelectedHeroCharId] = useState<string>('davi');
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab>('audio');
  const [sampleEpId, setSampleEpId] = useState<string>('t2e5');
  const [sampleLang, setSampleLang] = useState<LangType>('pt');
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('vitalicio');
  const [selectedCurrency] = useState<SupportedCurrency>('BRL');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isAmbassadorOpen, setIsAmbassadorOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const stageCharacters = CHARACTERS_DATA.filter((c) => STAGE_CHARACTER_IDS.includes(c.id));
  const activeStageChar =
    stageCharacters.find((c) => c.id === selectedHeroCharId) || stageCharacters[0];

  const sampleEpisode: Episode =
    getEpisodeById(sampleEpId) || ALL_EPISODES.find((ep) => ep.id === 't2e5') || ALL_EPISODES[0];
  const sampleAudioUrl =
    sampleEpisode.audioUrls?.[sampleLang] || sampleEpisode.fullAudioUrl || '';

  const handleCheckout = (plan: PlanType) => {
    setSelectedPlan(plan);
    setIsCheckoutOpen(true);
  };

  const scrollToPlans = () => {
    const el = document.getElementById('planos');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToDemo = () => {
    const el = document.getElementById('ouca');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#041E36] text-[#181818] select-none overflow-x-hidden">
      {/* 1. HERO FULL-BLEED ILUSTRADO ESTILO MARBLE (WORDMARK EDGE-TO-EDGE + H1 SERIF CENTRALIZADO) */}
      <section
        aria-label="Apresentação Toon Tales Kids"
        className="relative w-full min-h-[92vh] sm:min-h-[96vh] flex flex-col justify-between overflow-hidden bg-[#004A98]"
      >
        {/* Fundo ilustrado + tratamento azul-oceano */}
        <div className="absolute inset-0 z-0">
          <ToonTalesArtwork
            type="hero"
            theme="david"
            priority
            sizes="100vw"
            alt="Ilustração cinematográfica de Davi em cenário natural do Toon Tales Kids"
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-[#00458C]/30 mix-blend-multiply pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#022A57]/80 via-[#022A57]/35 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#041E36] via-[#041E36]/80 to-transparent pointer-events-none" />
        </div>

        {/* Monumental Edge-to-Edge Wordmark no topo do Hero (como MARBLE) */}
        <div className="relative z-10 pt-16 sm:pt-14 px-2 sm:px-6 max-w-[1440px] w-full mx-auto">
          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="font-brand font-black uppercase text-white tracking-[-0.045em] leading-[0.86] text-[15vw] sm:text-[13.5vw] xl:text-[184px] text-center drop-shadow-[0_12px_36px_rgba(2,24,52,0.42)] whitespace-nowrap"
            >
              TOON TALES
            </div>

            <span className="mt-2 mb-6 sm:mb-0 sm:mt-0 sm:absolute sm:right-4 sm:-bottom-5 inline-flex items-center px-3.5 py-1 rounded-full bg-[#F5141C] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-[0_6px_18px_rgba(245,20,28,0.45)]">
              3 idiomas · 6–12 anos
            </span>
          </div>
        </div>

        {/* Conteúdo central inferior acima da dobra */}
        <div className="relative z-10 px-4 sm:px-8 pb-14 sm:pb-20 pt-20 sm:pt-24 max-w-4xl mx-auto text-center space-y-6">
          <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-normal text-white leading-[1.12] tracking-[-0.015em] drop-shadow-[0_4px_20px_rgba(4,30,54,0.65)]">
            Histórias da Bíblia que seus filhos pedem para ouvir de novo.
          </h1>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={scrollToPlans}
              className="inline-flex items-center justify-center gap-2.5 h-13 px-9 rounded-full bg-[#F5141C] hover:bg-[#d90f17] text-white font-bold text-base shadow-[0_14px_34px_rgba(245,20,28,0.42)] transition-colors cursor-pointer"
            >
              <span>Começar aventura</span>
            </button>

            <button
              type="button"
              onClick={() => setIsVideoOpen(true)}
              className="inline-flex items-center justify-center gap-2 h-13 px-6 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <Video className="w-4 h-4 text-[#F5B749]" />
              <span>Assistir trailer</span>
            </button>
          </div>

          {/* Linha sutil de idade e dispositivos */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-white/80 font-medium pt-1">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>6 a 12 anos</span>
              <span className="text-white/35" aria-hidden="true">|</span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-white/65" /> Celular
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Tablet className="w-3.5 h-3.5 text-white/65" /> Tablet
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Tv className="w-3.5 h-3.5 text-white/65" /> Smart TV
              </span>
            </div>
            {onEnterPlatform && (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-white/35" aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={onEnterPlatform}
                  className="text-white hover:text-[#F5B749] underline underline-offset-4 font-semibold cursor-pointer"
                >
                  Já assino · Abrir o App (/app)
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. FAIXA DE CONTRASTE AZUL PROFUNDO */}
      <section className="bg-[#041E36] text-white py-20 sm:py-28 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="font-editorial text-4xl sm:text-6xl font-normal leading-[1.08] tracking-[-0.015em]">
            Menos telas agitadas. Mais fé no dia a dia<span className="text-[#F5141C]">.</span>
          </h2>

          <p className="text-base sm:text-xl text-white/80 leading-relaxed max-w-2xl mx-auto">
            Cinco temporadas narradas com trilha sonora acolhedora, filmes em vídeo HD e livros em PDF para ler e colorir em família.
          </p>

          {/* Prova institucional limpa e sóbria */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-6 border-y border-white/12 py-7 text-center">
            <div>
              <p className="font-brand text-2xl sm:text-3xl font-black text-white">{BIBLE_SEASONS.length}</p>
              <p className="text-xs text-white/65 mt-0.5">Temporadas bíblicas</p>
            </div>
            <div>
              <p className="font-brand text-2xl sm:text-3xl font-black text-white">{ALL_EPISODES.length}</p>
              <p className="text-xs text-white/65 mt-0.5">Episódios em áudio e HD</p>
            </div>
            <div>
              <p className="font-brand text-2xl sm:text-3xl font-black text-[#F5B749]">PT · EN · ES</p>
              <p className="text-xs text-white/65 mt-0.5">Narração em 3 idiomas</p>
            </div>
            <div>
              <p className="font-brand text-2xl sm:text-3xl font-black text-white">0%</p>
              <p className="text-xs text-white/65 mt-0.5">Anúncios ou algoritmos</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={scrollToPlans}
              className="inline-flex items-center justify-center h-12 px-8 rounded-full bg-[#F5141C] hover:bg-[#d90f17] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Ver planos para sua família
            </button>
            <button
              type="button"
              onClick={scrollToDemo}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-white/25 hover:bg-white/10 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <Headphones className="w-4 h-4 text-[#F5B749]" />
              <span>Ouvir prévia gratuita</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. FOLHA EDITORIAL CREME ARREDONDADA SUBINDO SOBRE O AZUL ("Bem-vindo ao Toon Tales.") */}
      <div className="bg-[#F5EFE4] text-[#181818] rounded-t-[36px] sm:rounded-t-[52px] pt-20 sm:pt-28">
        <section className="px-4 sm:px-8 pb-16 sm:pb-24 max-w-[1160px] mx-auto space-y-20">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="font-editorial text-5xl sm:text-7xl font-normal tracking-[-0.025em] leading-[1.02] text-[#181818]">
              Bem-vindo ao
              <br />
              Toon Tales<span className="text-[#F5141C]">.</span>
            </h2>
            <p className="text-base sm:text-lg text-[#55534E]">
              Quatro passos simples que transformam o quarto, o carro e a mesa da família.
            </p>
          </div>

          {/* 01 — Você escolhe o personagem e a história */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="font-brand text-xs font-extrabold text-[#F5141C] tracking-widest">
                01
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#181818] leading-tight">
                Você escolhe a história e o momento
              </h3>
              <p className="text-sm sm:text-base text-[#55534E] leading-relaxed">
                De Davi e Golias à coragem de Daniel e Ester. Clique em um personagem ao lado para ver a mensagem bíblica trabalhada com seu filho.
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {stageCharacters.map((char) => {
                  const active = char.id === activeStageChar?.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => setSelectedHeroCharId(char.id)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5141C] text-white'
                          : 'bg-[#FAF7F1] border border-[#E6DEC9] text-[#181818] hover:border-[#F5141C]/50'
                      }`}
                    >
                      {char.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              {activeStageChar && (
                <div className="bg-[#FAF7F1] rounded-[24px] p-5 sm:p-6 border border-[#E6DEC9] shadow-[0_14px_40px_rgba(24,24,24,0.06)] grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-5 aspect-[4/5] rounded-2xl overflow-hidden bg-[#041E36]">
                    <ToonTalesArtwork
                      type="character"
                      name={activeStageChar.id}
                      alt={`${activeStageChar.name} — ${activeStageChar.title}`}
                      className="w-full h-full rounded-none"
                    />
                  </div>
                  <div className="sm:col-span-7 space-y-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5141C]">
                      {activeStageChar.verseRef}
                    </span>
                    <h4 className="font-editorial text-2xl sm:text-3xl text-[#181818]">
                      {activeStageChar.name}
                    </h4>
                    <p className="text-xs font-semibold text-[#55534E]">
                      {activeStageChar.title}
                    </p>
                    <p className="text-sm text-[#35332F] leading-relaxed">
                      {activeStageChar.shortBio}
                    </p>
                    <blockquote className="pt-2 border-t border-[#E6DEC9] font-editorial italic text-base text-[#181818]">
                      &ldquo;{activeStageChar.keyVerse}&rdquo;
                    </blockquote>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 02 — Seu filho ouve, assiste e imprime para colorir */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#FAF7F1] rounded-[22px] p-3 border border-[#E6DEC9] shadow-[0_12px_32px_rgba(24,24,24,0.06)]">
                  <img
                    src="/activities/david_bw.jpg"
                    alt="Página de atividades bíblicas de Davi para imprimir e colorir"
                    loading="lazy"
                    className="w-full h-56 object-cover rounded-2xl"
                  />
                  <p className="text-xs font-bold text-[#181818] px-2 pt-3 pb-1">
                    Caderno A4 para imprimir em casa
                  </p>
                </div>
                <div className="bg-[#FAF7F1] rounded-[22px] p-3 border border-[#E6DEC9] shadow-[0_12px_32px_rgba(24,24,24,0.06)]">
                  <img
                    src="/activities-kit-mockup.jpg"
                    alt="Kit 100 Atividades Bíblicas ilustradas e livros PDF"
                    loading="lazy"
                    className="w-full h-56 object-cover rounded-2xl"
                  />
                  <p className="text-xs font-bold text-[#181818] px-2 pt-3 pb-1">
                    Livros ilustrados + Estúdio de Pintura
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-3">
              <span className="font-brand text-xs font-extrabold text-[#F5141C] tracking-widest">
                02
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#181818] leading-tight">
                Seu filho ouve, explora e cria longe dos anúncios
              </h3>
              <p className="text-sm sm:text-base text-[#55534E] leading-relaxed">
                Cada episódio une narração cinematográfica em áudio (funciona até com a tela apagada), vídeos em HD, livros coloridos em PDF e atividades A4 para pintar fora da tela.
              </p>
            </div>
          </div>

          {/* 03 — Cartão Resumo para os Pais (inspiração exata "Ask her tonight" do Marble) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="font-brand text-xs font-extrabold text-[#F5141C] tracking-widest">
                03
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#181818] leading-tight">
                A história vira conversa no jantar e na hora de dormir
              </h3>
              <p className="text-sm sm:text-base text-[#55534E] leading-relaxed">
                Em vez de só deixar a criança na tela, cada episódio traz o versículo-chave, um quiz divertido e uma lição moral clara para vocês conversarem juntos.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-[#FAF7F1] rounded-[24px] p-6 sm:p-8 border border-[#E6DEC9] shadow-[0_14px_40px_rgba(24,24,24,0.06)] space-y-5">
                <div className="flex items-center justify-between border-b border-[#E6DEC9] pb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F5141C]">
                      Guia rápido dos pais · Episódio concluído
                    </p>
                    <p className="font-editorial text-2xl text-[#181818] mt-0.5">
                      Davi e Golias (Temporada 2)
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#F5EFE4] text-xs font-bold text-[#181818] border border-[#E6DEC9]">
                    1 Samuel 17
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white border border-[#E6DEC9] space-y-1.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#F5141C]">
                      Pergunte hoje à noite
                    </p>
                    <p className="font-editorial text-lg text-[#181818] leading-snug">
                      &ldquo;Por que Davi confiou mais em cinco pedrinhas com Deus do que na armadura pesada do rei?&rdquo;
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-[#E6DEC9] space-y-1.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#55534E]">
                      Leiam e pintem juntos
                    </p>
                    <p className="text-sm font-bold text-[#181818]">
                      Livro Ilustrado + Quiz de 1 Samuel 17
                    </p>
                    <p className="text-xs text-[#55534E] leading-relaxed">
                      PDF colorido disponível para baixar e caderno P&B para imprimir em casa.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 04 — Segurança parental, 3 idiomas e LabKids */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="bg-[#FAF7F1] rounded-[24px] p-6 sm:p-8 border border-[#E6DEC9] shadow-[0_14px_40px_rgba(24,24,24,0.06)] grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <ShieldCheck className="w-5 h-5 text-[#F5141C]" />
                  <p className="font-bold text-sm text-[#181818]">Área dos Pais com PIN</p>
                  <p className="text-xs text-[#55534E] leading-relaxed">
                    Controle de perfis individuais, progresso por episódio e tempo de uso.
                  </p>
                </div>
                <div className="space-y-2">
                  <Globe className="w-5 h-5 text-[#F5141C]" />
                  <p className="font-bold text-sm text-[#181818]">Modo Dormir & 3 Idiomas</p>
                  <p className="text-xs text-[#55534E] leading-relaxed">
                    Timer de desligamento e imersão natural em Português, Inglês e Espanhol.
                  </p>
                </div>
                <div className="space-y-2">
                  <FlaskConical className="w-5 h-5 text-[#F5141C]" />
                  <p className="font-bold text-sm text-[#181818]">Bônus LabKids Ciências</p>
                  <p className="text-xs text-[#55534E] leading-relaxed">
                    30 aulas animadas sobre natureza, universo e corpo humano no Plano Fundador.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-3">
              <span className="font-brand text-xs font-extrabold text-[#F5141C] tracking-widest">
                04
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#181818] leading-tight">
                Você no controle, sem surpresas no celular
              </h3>
              <p className="text-sm sm:text-base text-[#55534E] leading-relaxed">
                O App toontaleskids (/app) roda em ambiente fechado estilo streaming: sem recomendações estranhas, sem propagandas e com Área dos Pais protegida por senha.
              </p>
            </div>
          </div>
        </section>

        {/* DIVISÓRIA ONDULADA VERMELHA CURVED MARBLE */}
        <div className="relative py-6 overflow-hidden border-y border-[#E6DEC9]/70 bg-[#FAF7F1]">
          <svg
            viewBox="0 0 1440 70"
            className="w-full h-14 text-[#F5141C]"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              id="marbleCuriosityCurve"
              d="M0,38 Q220,10 440,38 T880,38 T1320,38"
              fill="none"
              stroke="rgba(245,20,28,0.18)"
              strokeWidth="1.5"
            />
            <text fill="#F5141C" fontSize="13" fontWeight="700" letterSpacing="2">
              <textPath href="#marbleCuriosityCurve" startOffset="4%">
                COMO DAVI VENCEU O GIGANTE?  ·  QUANTOS ANIMAIS ENTRARAM NA ARCA?  ·  POR QUE O MAR VERMELHO SE ABRIU?
              </textPath>
            </text>
          </svg>
        </div>

        {/* 4. DEMO INTERATIVA REAL ("As crianças ouvem. A Palavra fica.") */}
        <section
          id="ouca"
          className="py-20 sm:py-28 px-4 sm:px-8 scroll-mt-20"
        >
          <div id="por-dentro" className="max-w-[1160px] mx-auto space-y-12 scroll-mt-20">
            <div className="text-center max-w-2xl mx-auto space-y-5">
              <h2 className="font-editorial text-5xl sm:text-7xl font-normal tracking-[-0.025em] leading-[1.02] text-[#181818]">
                Ouça uma prévia real antes de assinar<span className="text-[#F5141C]">.</span>
              </h2>
              <p className="text-base text-[#55534E] leading-relaxed">
                Aperte o play abaixo, troque o idioma do áudio entre Português, Inglês e Espanhol e veja as temporadas dentro do App.
              </p>
              <div>
                <span className="inline-flex items-center px-4 py-1 rounded-full bg-[#F5141C] text-white text-xs font-extrabold uppercase tracking-wider">
                  Demo real
                </span>
              </div>
            </div>

            {/* Palco escuro estilo tablet do App */}
            <div className="rounded-[28px] bg-[#0B0D10] text-white border border-white/10 shadow-[0_28px_72px_rgba(11,13,16,0.22)] overflow-hidden">
              <div className="px-5 sm:px-8 py-4 border-b border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#12151C]">
                <div className="flex items-center gap-3 text-xs text-white/55 font-mono">
                  <span className="inline-flex gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  </span>
                  <span className="truncate">toon-tales-kids.vercel.app/app</span>
                </div>

                <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Demonstração do aplicativo">
                  {[
                    { id: 'audio' as ShowcaseTab, label: 'Prévia Trilíngue', icon: Headphones },
                    { id: 'seasons' as ShowcaseTab, label: '5 Temporadas', icon: Layers },
                    { id: 'books' as ShowcaseTab, label: 'Livros & Colorir', icon: Palette },
                    { id: 'labkids' as ShowcaseTab, label: 'LabKids Ciências', icon: FlaskConical },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = showcaseTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setShowcaseTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F5141C] text-white'
                            : 'bg-white/[0.07] text-white/75 hover:bg-white/[0.14] hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-6 sm:p-8 lg:p-10">
                {showcaseTab === 'audio' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                    <div className="lg:col-span-4 flex items-center gap-4">
                      <div className="w-24 h-32 sm:w-28 sm:h-40 rounded-xl overflow-hidden shrink-0 ring-1 ring-white/15 bg-[#161822]">
                        <ToonTalesArtwork
                          type="episode"
                          name={sampleEpisode.characterId || ''}
                          theme={sampleEpisode.cardImageTheme}
                          alt={sampleEpisode.title}
                          className="w-full h-full rounded-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5B749]">
                          Temporada {sampleEpisode.seasonNumber} · Ep. {sampleEpisode.episodeNumber}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black text-white font-brand leading-tight">
                          {sampleEpisode.title}
                        </h3>
                        <p className="text-xs text-white/65">
                          {sampleEpisode.biblicalRef}
                        </p>
                        <p className="text-xs text-white/75 leading-relaxed line-clamp-3">
                          {sampleEpisode.description}
                        </p>
                      </div>
                    </div>

                    <div className="lg:col-span-8 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-2">
                          {SAMPLE_EPISODE_IDS.map((epId) => {
                            const ep = getEpisodeById(epId);
                            if (!ep) return null;
                            const isSelected = ep.id === sampleEpisode.id;
                            return (
                              <button
                                key={ep.id}
                                type="button"
                                onClick={() => setSampleEpId(ep.id)}
                                className={`px-3.5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-white text-[#0B0D10]'
                                    : 'bg-white/[0.08] text-white/80 hover:bg-white/[0.15]'
                                }`}
                              >
                                {ep.title}
                              </button>
                            );
                          })}
                        </div>

                        <div className="inline-flex rounded-full bg-[#191B26] p-1 ring-1 ring-white/10">
                          {(['pt', 'en', 'es'] as LangType[]).map((lang) => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => setSampleLang(lang)}
                              className={`px-3.5 py-1 rounded-full text-xs font-extrabold uppercase transition-colors cursor-pointer ${
                                sampleLang === lang
                                  ? 'bg-[#F5141C] text-white'
                                  : 'text-white/65 hover:text-white'
                              }`}
                            >
                              {lang}
                            </button>
                          ))}
                        </div>
                      </div>

                      {sampleAudioUrl ? (
                        <audio
                          key={`${sampleEpisode.id}-${sampleLang}`}
                          controls
                          preload="none"
                          src={sampleAudioUrl}
                          aria-label={`Prévia em áudio de ${sampleEpisode.title} em ${sampleLang.toUpperCase()}`}
                          className="w-full h-11 rounded-lg"
                        />
                      ) : (
                        <p className="text-xs text-white/60">
                          Faixa disponível dentro da plataforma para assinantes.
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-xs text-white/55">
                          Aperte o play e troque entre <strong>PT</strong>, <strong>EN</strong> e <strong>ES</strong> para testar a dublagem real do App.
                        </p>
                        {onEnterPlatform && (
                          <button
                            type="button"
                            onClick={onEnterPlatform}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5B749] hover:text-white transition-colors cursor-pointer"
                          >
                            <span>Abrir streaming completo (/app)</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {showcaseTab === 'seasons' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {BIBLE_SEASONS.map((season) => {
                      const coverEp = season.episodes[0];
                      return (
                        <article
                          key={season.id}
                          className="rounded-2xl bg-[#141720] border border-white/10 overflow-hidden flex flex-col justify-between"
                        >
                          <div className="aspect-[16/10] bg-[#1C1E2B] overflow-hidden">
                            <ToonTalesArtwork
                              type="episode"
                              name={coverEp?.characterId || ''}
                              theme={coverEp?.cardImageTheme || 'creation'}
                              alt={season.title}
                              className="w-full h-full rounded-none"
                            />
                          </div>
                          <div className="p-4 space-y-1.5 flex-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5B749]">
                              Temporada {season.seasonNumber} · {season.totalEpisodes} ep.
                            </span>
                            <h3 className="font-bold text-sm text-white font-brand line-clamp-1">
                              {season.title.replace(`TEMPORADA ${season.seasonNumber} — `, '')}
                            </h3>
                            <p className="text-xs text-white/65 line-clamp-2 leading-relaxed">
                              {season.subtitle}
                            </p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {showcaseTab === 'books' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                    <div className="space-y-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F5B749]">
                        Material em papel A4
                      </span>
                      <h3 className="text-2xl font-black text-white font-brand">
                        Livros Ilustrados + Cadernos para Colorir
                      </h3>
                      <p className="text-sm text-white/75 leading-relaxed">
                        Cada história traz livro ilustrado colorido em PDF, páginas preto e brancas para imprimir em casa e o Estúdio de Pintura online dentro do App.
                      </p>
                    </div>

                    <div className="rounded-2xl overflow-hidden bg-white p-2">
                      <img
                        src="/activities/david_bw.jpg"
                        alt="Página para imprimir e colorir de Davi em preto e branco"
                        loading="lazy"
                        className="w-full h-52 object-cover rounded-xl"
                      />
                      <p className="text-[11px] font-bold text-[#181818] text-center pt-2 pb-1">
                        PDF para Imprimir e Colorir
                      </p>
                    </div>

                    <div className="rounded-2xl overflow-hidden bg-[#141720] border border-white/10 p-2">
                      <img
                        src="/activities-kit-mockup.jpg"
                        alt="Kit 100 Atividades Bíblicas em PDF"
                        loading="lazy"
                        className="w-full h-52 object-cover rounded-xl"
                      />
                      <p className="text-[11px] font-bold text-white/85 text-center pt-2 pb-1">
                        Kit 100 Atividades Bíblicas A4
                      </p>
                    </div>
                  </div>
                )}

                {showcaseTab === 'labkids' && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-5 rounded-2xl overflow-hidden border border-white/10">
                      <img
                        src="/labkids/covers/A%20Ci%C3%AAncia%20do%20Som%20Explorando%20Como%20Ouvimos.jpg"
                        alt="Capa de episódio do Canal LabKids Ciências"
                        loading="lazy"
                        className="w-full h-64 object-cover"
                      />
                    </div>
                    <div className="md:col-span-7 space-y-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5B749]">
                        <FlaskConical className="w-4 h-4" />
                        <span>Bônus Incluso no Fundador Pioneiro</span>
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-black text-white font-brand">
                        Canal LabKids Ciências — 30 Aulas Animadas
                      </h3>
                      <p className="text-sm text-white/75 leading-relaxed">
                        Além das histórias bíblicas, seus filhos exploram natureza, espaço, som e ciência sob uma visão saudável — disponível em Português e Inglês.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. AVALIAÇÕES REAIS ESTILO MARBLE */}
        <SocialProofSection />

        {/* 6. PLANOS & PREÇOS REAIS */}
        <FoundersPlan onCheckout={handleCheckout} />

        {/* 7. NOSSOS PRINCÍPIOS ("Our principles.") + GARANTIA + EMBAIXADORES + FAQ */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 border-t border-[#E6DEC9]">
          <div className="max-w-[1160px] mx-auto space-y-16">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <h2 className="font-editorial text-4xl sm:text-6xl font-normal text-[#181818] tracking-[-0.02em]">
                Nossos princípios<span className="text-[#F5141C]">.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#55534E]">
                O compromisso por trás de cada história produzida no Toon Tales Kids.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: 'Segurança em primeiro lugar',
                  desc: 'Ambiente fechado sem anúncios, sem links externos e com controle parental por PIN. Seus filhos nunca esbarram em vídeos aleatórios.',
                },
                {
                  title: 'Fidelidade às Escrituras',
                  desc: 'Histórias adaptadas de Gênesis a Atos dos Apóstolos e Heróis da Fé com referências bíblicas explícitas e lições morais claras.',
                },
                {
                  title: 'Ritmo calmo, zero estímulo viciante',
                  desc: 'Áudio cinematográfico acolhedor pensado para o carro, hora de dormir e momentos em família — sem cortes frenéticos.',
                },
                {
                  title: 'Feito para unir pais e filhos',
                  desc: 'Cada episódio abre espaço para conversa, leitura compartilhada em PDF e pintura em casa fora das telas.',
                },
              ].map((pillar, i) => (
                <article
                  key={pillar.title}
                  className="bg-[#FAF7F1] rounded-[22px] p-7 border border-[#E6DEC9] space-y-2"
                >
                  <span className="font-brand text-xs font-extrabold text-[#F5141C]">
                    0{i + 1}
                  </span>
                  <h3 className="font-editorial text-2xl text-[#181818]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#55534E] leading-relaxed">
                    {pillar.desc}
                  </p>
                </article>
              ))}
            </div>

            {/* Banner Embaixadores */}
            <div className="bg-[#0B0D10] text-white rounded-[24px] p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5B749]">
                  <Crown className="w-4 h-4" />
                  <span>Programa de Embaixadores</span>
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl text-white">
                  Indique o Toon Tales Kids e ganhe comissão na Hotmart
                </h3>
                <p className="text-xs sm:text-sm text-white/75">
                  Parceiros oficiais recebem de 40% a 50% por indicação para famílias, igrejas e escolas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAmbassadorOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#F5EFE4] text-[#0B0D10] font-bold text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
              >
                <Crown className="w-4 h-4 text-[#F5141C]" />
                <span>Conhecer programa</span>
              </button>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="py-16 sm:py-20 px-4 sm:px-8 scroll-mt-20 border-t border-[#E6DEC9]"
        >
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="text-center space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#55534E]">
                Perguntas Frequentes
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-normal text-[#181818]">
                Dúvidas antes de assinar<span className="text-[#F5141C]">.</span>
              </h2>
            </div>

            <div className="space-y-3">
              {LANDING_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="bg-[#FAF7F1] rounded-2xl border border-[#E6DEC9] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#EFE7D8] transition-colors cursor-pointer"
                    >
                      <span className="font-bold text-sm sm:text-base text-[#181818]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#55534E] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#181818]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-2 text-xs sm:text-sm text-[#45433E] leading-relaxed border-t border-[#E6DEC9] bg-white">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CHAMADA FINAL ESTILO MARBLE ("Pronto para começar essa aventura?") */}
        <section className="py-20 sm:py-28 px-4 sm:px-8 border-t border-[#E6DEC9] text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="font-editorial text-4xl sm:text-6xl font-normal text-[#181818] leading-[1.06]">
              Pronto para começar
              <br />
              essa aventura<span className="text-[#F5141C]">?</span>
            </h2>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={scrollToPlans}
                className="inline-flex items-center justify-center h-13 px-9 rounded-full bg-[#F5141C] hover:bg-[#d90f17] text-white font-bold text-base shadow-[0_14px_34px_rgba(245,20,28,0.28)] transition-colors cursor-pointer"
              >
                Assinar Toon Tales Kids
              </button>
              {onEnterPlatform && (
                <button
                  type="button"
                  onClick={onEnterPlatform}
                  className="inline-flex items-center justify-center gap-2 h-13 px-7 rounded-full border border-[#181818]/20 bg-white hover:bg-[#181818] hover:text-white text-[#181818] font-bold text-sm transition-colors cursor-pointer"
                >
                  <span>Entrar no App (/app)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <p className="text-xs text-[#55534E] leading-relaxed max-w-md mx-auto">
              Zero anúncios, apenas os pais gerenciam a conta e a assinatura. Planos a partir de R$ 39,90/mês com garantia pela Hotmart.
            </p>
          </div>
        </section>
      </div>

      {/* 8. RODAPÉ OBSIDIAN MARBLE */}
      <footer className="bg-[#0B0D10] text-white/65 border-t border-white/10 py-12 px-4 sm:px-8 text-xs">
        <div className="max-w-[1280px] mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-lg">
            <p className="font-black text-white font-brand text-lg uppercase tracking-[-0.03em]">
              TOON TALES <span className="text-[#F5141C]">KIDS</span>
            </p>
            <p className="leading-relaxed">
              Este site não é afiliado ao Facebook ou a qualquer entidade da Meta. Pagamento e entrega processados com segurança via Hotmart.
            </p>
            <p>
              Suporte:{' '}
              <a href="mailto:alssolucoesltda@gmail.com" className="text-[#F5B749] hover:underline">
                alssolucoesltda@gmail.com
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="/app" className="text-white/80 hover:text-white font-semibold">
              App Streaming
            </a>
            <a href="/catalogo" className="text-white/80 hover:text-white font-semibold">
              Catálogo
            </a>
            <a href="/temporadas" className="text-white/80 hover:text-white font-semibold">
              Temporadas
            </a>
            <a href="/personagens" className="text-white/80 hover:text-white font-semibold">
              Personagens
            </a>
            <a href="/labkids-vendas" className="text-white/80 hover:text-white font-semibold">
              LabKids
            </a>
            <a
              href="https://wa.me/5516997327255?text=Ol%C3%A1!%20Gostaria%20de%20tirar%20d%C3%BAvidas%20sobre%20o%20Toon%20Tales%20Kids!"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#F5B749]" />
              <span>Falar no WhatsApp</span>
            </a>
          </div>
        </div>
      </footer>

      {/* MODAL TRAILER */}
      {isVideoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trailer oficial Toon Tales Kids"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#041E36]/90 backdrop-blur-sm"
        >
          <div onClick={() => setIsVideoOpen(false)} className="fixed inset-0" />
          <div className="relative z-10 w-full max-w-4xl rounded-2xl overflow-hidden bg-[#0B0D10] ring-1 ring-white/15 shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.08]">
              <h3 className="text-sm sm:text-base font-bold text-white font-brand">
                Trailer Oficial · Toon Tales Kids
              </h3>
              <button
                type="button"
                onClick={() => setIsVideoOpen(false)}
                aria-label="Fechar trailer"
                className="w-8 h-8 rounded-full hover:bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <video
                src="/trailer.mp4"
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* MODAIS CHECKOUT E EMBAIXADORES (LAZY) */}
      <Suspense fallback={null}>
        {isCheckoutOpen && (
          <CheckoutLeadModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            planId={selectedPlan}
            currency={selectedCurrency}
            onSuccessAccess={() => {
              setIsCheckoutOpen(false);
              if (onEnterPlatform) onEnterPlatform();
            }}
          />
        )}
        {isAmbassadorOpen && (
          <AmbassadorModal
            isOpen={isAmbassadorOpen}
            onClose={() => setIsAmbassadorOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
};
