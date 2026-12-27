import React, { useState, lazy, Suspense } from 'react';
import { BIBLE_SEASONS, ALL_EPISODES, Episode, getEpisodeById } from '../data/catalog';
import { CHARACTERS_DATA } from '../data/charactersData';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { FoundersPlan } from './FoundersPlan';
import { SocialProofSection } from './SocialProofSection';
import { SupportedCurrency } from '../config/checkoutConfig';
import { trackViewContent } from '../services/metaTracking';
import {
  ArrowRight,
  FilmStrip,
  CaretDown,
  WhatsappLogo,
  X,
  Stack,
  ArrowSquareOut,
  DeviceMobile,
  Television,
  DeviceTablet,
} from '@phosphor-icons/react';
import {
  EditorialAudioWaveIcon,
  ColoringPaletteEmblem,
  LabKidsBeakerEmblem,
  ParentalShieldEmblem,
  FounderCrownEmblem,
  TrilingualGlobeEmblem,
} from './icons/BrandIcons';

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
    a: 'Esta página apresenta o projeto, libera uma prévia gratuita do áudio em 3 idiomas e permite escolher seu plano. Já o App Toon Tales Kids (/app) é o ambiente de streaming fechado para sua família assistir, ouvir, ler e pintar sem anúncios.',
  },
  {
    q: 'O que vem dentro da plataforma assim que eu assino?',
    a: 'Você recebe acesso imediato às Temporadas 1 a 5 (conforme o plano), filmes em vídeo HD, livros ilustrados em PDF, cadernos para colorir, Estúdio de Pintura online, roteiros interativos, quizzes bíblicos e Modo Hora de Dormir.',
  },
  {
    q: 'Como funciona o Módulo Trilíngue (Português, Inglês e Espanhol)?',
    a: 'Os episódios contam com narração em Português, Inglês e Espanhol e livros digitais nos 3 idiomas. Os planos Pessoal e Familiar liberam todo o catálogo em Português; o Plano Fundador Pioneiro inclui o módulo trilíngue completo e a Temporada 5.',
  },
  {
    q: 'Os livros para colorir e atividades são para imprimir em casa?',
    a: 'Sim. Todos os livros ilustrados e cadernos de atividades A4 ficam disponíveis em PDF dentro do App para baixar e imprimir quantas vezes quiser, além do Estúdio de Pintura online na tela.',
  },
  {
    q: 'Como funciona o pagamento pelo Asaas e a garantia de 7 dias?',
    a: 'Você preenche seus dados, escolhe PIX instantâneo ou Cartão de Crédito (parcelado em até 12x no plano Fundador) e conclui direto na fatura criptografada do Asaas. Os planos mensais podem ser cancelados a qualquer momento e você tem 7 dias de garantia.',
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
    trackViewContent({
      contentName: `Plano ${plan}`,
      contentCategory: 'Checkout Modal',
      contentId: plan,
      dedupeKey: `checkout_open_${plan}`,
    });
  };

  const scrollToPlans = () => {
    trackViewContent({
      contentName: 'Seção de Planos Toon Tales Kids',
      contentCategory: 'Pricing',
      contentId: 'planos',
      dedupeKey: 'section_planos',
    });
    const el = document.getElementById('planos');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToDemo = () => {
    const el = document.getElementById('ouca');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full min-h-screen bg-[#0E2921] text-[#1C1917] select-none overflow-x-hidden">
      {/* 1. HERO FULL-DIV (100% LARGURA — VERDE-FLORESTA YOTO + WONDERBLY) */}
      <section
        aria-label="Apresentação Toon Tales Kids"
        className="relative w-full min-h-[92svh] md:min-h-[96svh] flex flex-col justify-between overflow-hidden bg-[#0E2921]"
      >
        {/* Fundo ilustrado: retrato limpo no mobile (< md) e tela cheia cinematográfica no desktop */}
        <div className="relative order-2 w-full h-[38svh] min-h-[250px] md:order-none md:absolute md:inset-0 md:h-auto md:min-h-0 z-0 overflow-hidden">
          <ToonTalesArtwork
            type="hero"
            theme="david"
            priority
            sizes="100vw"
            alt="Ilustração 3D de Davi nos campos de Belém no Toon Tales Kids"
            className="w-full h-full"
          />
          <div className="hidden md:block absolute inset-0 bg-[#0E2921]/30 mix-blend-multiply pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-16 md:h-40 bg-gradient-to-b from-[#0E2921] via-[#0E2921]/45 md:from-[#091C16]/85 md:via-[#091C16]/30 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-24 md:h-[48%] bg-gradient-to-t from-[#0E2921] via-[#0E2921]/75 to-transparent pointer-events-none" />
        </div>

        {/* Wordmark edge-to-edge no topo do Hero (acima da foto no mobile) */}
        <div className="relative order-1 md:order-none z-10 pt-16 pb-2 md:pb-0 md:pt-14 px-3 sm:px-6 w-full max-w-[1440px] mx-auto">
          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="font-wordmark font-black uppercase text-[#FAF5EC] tracking-[-0.045em] leading-[0.86] text-[14.5vw] sm:text-[13vw] xl:text-[182px] text-center drop-shadow-[0_12px_36px_rgba(9,28,22,0.45)] whitespace-nowrap"
            >
              TOON TALES
            </div>

            <span className="mt-2 md:mt-0 md:mb-0 md:absolute md:right-4 md:-bottom-5 inline-flex items-center px-3.5 py-1 rounded-full bg-[#D4942A] text-[#091C16] text-[11px] font-extrabold uppercase tracking-wider shadow-[0_6px_18px_rgba(9,28,22,0.4)]">
              3 idiomas · 6 a 12 anos
            </span>
          </div>
        </div>

        {/* Headline Fraunces + Subheadline + CTA Laranja Yoto (abaixo do rosto no mobile) */}
        <div className="relative order-3 md:order-none z-10 px-4 sm:px-8 pb-10 md:pb-16 pt-2 md:pt-28 -mt-4 md:mt-0 max-w-4xl mx-auto text-center space-y-5">
          <div className="space-y-3">
            <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-medium text-[#FAF5EC] leading-[1.12] tracking-[-0.015em] drop-shadow-[0_4px_20px_rgba(9,28,22,0.7)]">
              Histórias da Bíblia que seus filhos pedem para ouvir de novo.
            </h1>
            <p className="text-sm sm:text-lg text-[#FAF5EC]/85 max-w-2xl mx-auto leading-relaxed">
              Cinco temporadas em áudio calmo, filmes HD e livros para imprimir e colorir em Português, Inglês e Espanhol.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={scrollToPlans}
              className="inline-flex items-center justify-center gap-2.5 h-13 px-8 sm:px-9 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-sm sm:text-base shadow-[0_14px_34px_rgba(242,84,45,0.42)] transition-colors cursor-pointer"
            >
              <span>Ver planos (a partir de R$ 39,90)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                trackViewContent({
                  contentName: 'Trailer Toon Tales Kids',
                  contentCategory: 'Video Preview',
                  contentId: 'trailer',
                  dedupeKey: 'video_trailer',
                });
                setIsVideoOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 h-13 px-6 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-[#FAF5EC] font-semibold text-sm transition-colors cursor-pointer"
            >
              <FilmStrip className="w-4 h-4 text-[#D4942A]" weight="duotone" />
              <span>Assistir trailer</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#FAF5EC]/80 font-medium pt-1">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>6 a 12 anos</span>
              <span className="text-white/30" aria-hidden="true">|</span>
              <span className="inline-flex items-center gap-1.5">
                <DeviceMobile className="w-3.5 h-3.5 text-[#D4942A]" weight="duotone" /> Celular
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DeviceTablet className="w-3.5 h-3.5 text-[#D4942A]" weight="duotone" /> Tablet
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Television className="w-3.5 h-3.5 text-[#D4942A]" weight="duotone" /> Smart TV
              </span>
            </div>
            {onEnterPlatform && (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-white/30" aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={onEnterPlatform}
                  className="text-[#FAF5EC] hover:text-[#D4942A] underline underline-offset-4 font-semibold cursor-pointer"
                >
                  Já assino · Abrir o App (/app)
                </button>
              </div>
            )}
          </div>
          <p className="text-[11px] sm:text-xs text-[#A9BDB5] font-medium">
            7 dias de garantia · Zero anúncios · Cancele quando quiser
          </p>
        </div>
      </section>

      {/* 2. FAIXA FULL-DIV FLORESTA PROFUNDA (PROVA REAL DO CATÁLOGO) */}
      <section className="w-full bg-[#0E2921] text-[#FAF5EC] py-20 sm:py-28 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.08] tracking-[-0.015em]">
            Menos telas agitadas. Mais Palavra no dia a dia<span className="text-[#F2542D]">.</span>
          </h2>

          <p className="text-base sm:text-xl text-[#FAF5EC]/80 leading-relaxed max-w-2xl mx-auto">
            Cinco temporadas narradas com trilha sonora calma, filmes em vídeo HD e livros em PDF para ler e colorir na mesa da família.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-y border-white/12 py-7 text-center">
            <div>
              <p className="font-wordmark text-2xl sm:text-3xl font-black text-white">
                {BIBLE_SEASONS.length}
              </p>
              <p className="text-xs text-[#A9BDB5] mt-0.5">Temporadas bíblicas</p>
            </div>
            <div>
              <p className="font-wordmark text-2xl sm:text-3xl font-black text-white">
                {ALL_EPISODES.length}
              </p>
              <p className="text-xs text-[#A9BDB5] mt-0.5">Episódios em áudio e HD</p>
            </div>
            <div>
              <p className="font-wordmark text-2xl sm:text-3xl font-black text-[#D4942A]">
                PT · EN · ES
              </p>
              <p className="text-xs text-[#A9BDB5] mt-0.5">Narração em 3 idiomas</p>
            </div>
            <div>
              <p className="font-wordmark text-2xl sm:text-3xl font-black text-white">Zero</p>
              <p className="text-xs text-[#A9BDB5] mt-0.5">Anúncios ou algoritmos</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={scrollToPlans}
              className="inline-flex items-center justify-center h-12 px-8 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Ver planos para sua família
            </button>
            <button
              type="button"
              onClick={scrollToDemo}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-white/25 hover:bg-white/10 text-[#FAF5EC] font-semibold text-sm transition-colors cursor-pointer"
            >
              <EditorialAudioWaveIcon className="w-4 h-4 text-[#D4942A]" />
              <span>Ouvir prévia gratuita</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. FOLHA EDITORIAL PERGAMINHO (#FAF5EC — WONDERBLY + YOTO) */}
      <div className="w-full bg-[#FAF5EC] text-[#1C1917] rounded-t-[36px] sm:rounded-t-[52px] pt-20 sm:pt-28">
        <section className="px-4 sm:px-8 pb-16 sm:pb-24 max-w-[1160px] mx-auto space-y-20">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="font-editorial text-5xl sm:text-7xl font-medium tracking-[-0.025em] leading-[1.02] text-[#1C1917]">
              Bem-vindo ao
              <br />
              Toon Tales<span className="text-[#F2542D]">.</span>
            </h2>
            <p className="text-base sm:text-lg text-[#57534E]">
              Quatro hábitos simples para o carro, a tarde em casa e a hora de dormir.
            </p>
          </div>

          {/* 01 — Escolha o personagem e a história */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="font-wordmark text-xs font-extrabold text-[#F2542D] tracking-widest">
                01
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
                Você escolhe a história e o momento
              </h3>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                De Davi e Golias à coragem de Daniel e Ester. Toque em um personagem para ver o versículo e a mensagem de cada aventura.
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
                          ? 'bg-[#F2542D] text-white'
                          : 'bg-[#FFFDF9] border border-[#E4DAC8] text-[#1C1917] hover:border-[#F2542D]/50'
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
                <div className="bg-[#FFFDF9] rounded-[24px] p-5 sm:p-6 border border-[#E4DAC8] shadow-[0_14px_40px_rgba(28,25,23,0.06)] grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-5 aspect-[4/5] rounded-2xl overflow-hidden bg-[#0E2921]">
                    <ToonTalesArtwork
                      type="character"
                      name={activeStageChar.id}
                      alt={`${activeStageChar.name} — ${activeStageChar.title}`}
                      className="w-full h-full rounded-none"
                    />
                  </div>
                  <div className="sm:col-span-7 space-y-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2A6F5B]">
                      {activeStageChar.verseRef}
                    </span>
                    <h4 className="font-editorial text-2xl sm:text-3xl text-[#1C1917]">
                      {activeStageChar.name}
                    </h4>
                    <p className="text-xs font-semibold text-[#57534E]">
                      {activeStageChar.title}
                    </p>
                    <p className="text-sm text-[#1C1917]/85 leading-relaxed">
                      {activeStageChar.shortBio}
                    </p>
                    <blockquote className="pt-2 border-t border-[#E4DAC8] font-editorial italic text-base text-[#1C1917]">
                      &ldquo;{activeStageChar.keyVerse}&rdquo;
                    </blockquote>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 02 — Áudio, vídeo e cadernos para imprimir */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#FFFDF9] rounded-[22px] p-3 border border-[#E4DAC8] shadow-[0_12px_32px_rgba(28,25,23,0.05)]">
                  <img
                    src="/activities/david_bw.jpg"
                    alt="Página de atividades bíblicas de Davi para imprimir e colorir"
                    loading="lazy"
                    className="w-full h-56 object-cover rounded-2xl"
                  />
                  <p className="text-xs font-bold text-[#1C1917] px-2 pt-3 pb-1">
                    Caderno A4 para imprimir em casa
                  </p>
                </div>
                <div className="bg-[#FFFDF9] rounded-[22px] p-3 border border-[#E4DAC8] shadow-[0_12px_32px_rgba(28,25,23,0.05)]">
                  <img
                    src="/activities-kit-mockup.jpg"
                    alt="Kit 100 Atividades Bíblicas ilustradas e livros PDF"
                    loading="lazy"
                    className="w-full h-56 object-cover rounded-2xl"
                  />
                  <p className="text-xs font-bold text-[#1C1917] px-2 pt-3 pb-1">
                    Livros ilustrados + Estúdio de Pintura
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-3">
              <span className="font-wordmark text-xs font-extrabold text-[#F2542D] tracking-widest">
                02
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
                Seu filho ouve, explora e cria longe dos anúncios
              </h3>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                Cada episódio reúne áudio narrado que continua tocando com a tela apagada, filmes em HD, livros em PDF e folhas A4 para colorir fora do tablet.
              </p>
            </div>
          </div>

          {/* 03 — Cartão Guia para os Pais */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="font-wordmark text-xs font-extrabold text-[#F2542D] tracking-widest">
                03
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
                A história vira conversa na mesa do jantar
              </h3>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                Cada capítulo traz o texto bíblico de referência, um quiz interativo e uma lição clara para vocês conversarem antes de dormir.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-[#FFFDF9] rounded-[24px] p-6 sm:p-8 border border-[#E4DAC8] shadow-[0_14px_40px_rgba(28,25,23,0.06)] space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DAC8] pb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2A6F5B]">
                      Guia rápido dos pais · Episódio concluído
                    </p>
                    <p className="font-editorial text-2xl text-[#1C1917] mt-0.5">
                      Davi e Golias (Temporada 2)
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#FAF5EC] text-xs font-bold text-[#1C1917] border border-[#E4DAC8]">
                    1 Samuel 17
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E4DAC8]">
                  <div className="pb-4 sm:pb-0 sm:pr-6 space-y-1.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#F2542D]">
                      Pergunte hoje à noite
                    </p>
                    <p className="font-editorial text-lg text-[#1C1917] leading-snug">
                      &ldquo;Por que Davi confiou mais em cinco pedrinhas com Deus do que na armadura pesada do rei?&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 sm:pt-0 sm:pl-6 space-y-1.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#57534E]">
                      Leiam e pintem juntos
                    </p>
                    <p className="text-sm font-bold text-[#1C1917]">
                      Livro Ilustrado + Quiz de 1 Samuel 17
                    </p>
                    <p className="text-xs text-[#57534E] leading-relaxed">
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
              <div className="bg-[#FFFDF9] rounded-[24px] p-6 sm:p-8 border border-[#E4DAC8] shadow-[0_14px_40px_rgba(28,25,23,0.06)] grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <ParentalShieldEmblem className="w-5 h-5 text-[#2A6F5B]" />
                  <p className="font-bold text-sm text-[#1C1917]">Área dos Pais com PIN</p>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    Perfis individuais, controle de tempo de tela e progresso por história.
                  </p>
                </div>
                <div className="space-y-2">
                  <TrilingualGlobeEmblem className="w-5 h-5 text-[#F2542D]" />
                  <p className="font-bold text-sm text-[#1C1917]">Modo Dormir & 3 Idiomas</p>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    Timer automático e contato natural com Português, Inglês e Espanhol.
                  </p>
                </div>
                <div className="space-y-2">
                  <LabKidsBeakerEmblem className="w-5 h-5 text-[#D4942A]" />
                  <p className="font-bold text-sm text-[#1C1917]">Bônus LabKids Ciências</p>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    30 aulas animadas sobre natureza, universo e corpo humano no Plano Fundador.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-3">
              <span className="font-wordmark text-xs font-extrabold text-[#F2542D] tracking-widest">
                04
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
                Você no controle, sem surpresas no celular
              </h3>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                O App Toon Tales Kids (/app) roda em ambiente fechado estilo streaming com a mesma paleta acolhedora: sem links externos, sem propagandas e com Área dos Pais por senha.
              </p>
            </div>
          </div>
        </section>

        {/* DIVISÓRIA ONDULADA EDITORIAL ANIMADA EM LOOP NA FAIXA TODA */}
        <div
          className="relative w-full py-3 overflow-hidden border-y border-[#E4DAC8] bg-[#FFFDF9] wave-marquee-wrap"
          aria-hidden="true"
        >
          <div className="flex w-max animate-wave-marquee">
            {[0, 1].map((tileIdx) => (
              <svg
                key={tileIdx}
                width="1440"
                height="72"
                viewBox="0 0 1440 72"
                className="shrink-0 block"
              >
                <path
                  id={`storyQuestionsWave-${tileIdx}`}
                  d="M0,38 Q180,12 360,38 T720,38 T1080,38 T1440,38"
                  fill="none"
                  stroke="rgba(242,84,45,0.24)"
                  strokeWidth="1.5"
                />
                <text
                  fill="#F2542D"
                  fontSize="13"
                  fontWeight="700"
                  letterSpacing="2.2"
                  textLength="1410"
                >
                  <textPath href={`#storyQuestionsWave-${tileIdx}`} startOffset="1%">
                    COMO DAVI VENCEU O GIGANTE?  ·  QUANTOS ANIMAIS ENTRARAM NA ARCA?  ·  POR QUE O MAR VERMELHO SE ABRIU?  ·  COMO DANIEL SAIU DA COVA DOS LEÕES?  ·
                  </textPath>
                </text>
              </svg>
            ))}
          </div>
        </div>

        {/* 4. DEMO INTERATIVA REAL (MESMO TEMA VERDE-FLORESTA NOTURNO DO APP /app) */}
        <section id="ouca" className="py-20 sm:py-28 px-4 sm:px-8 scroll-mt-20">
          <div id="por-dentro" className="max-w-[1160px] mx-auto space-y-12 scroll-mt-20">
            <div className="text-center max-w-2xl mx-auto space-y-5">
              <h2 className="font-editorial text-5xl sm:text-7xl font-medium tracking-[-0.025em] leading-[1.02] text-[#1C1917]">
                Ouça uma prévia real antes de assinar<span className="text-[#F2542D]">.</span>
              </h2>
              <p className="text-base text-[#57534E] leading-relaxed">
                Aperte o play abaixo, alterne entre os episódios e troque a narração para Português, Inglês ou Espanhol.
              </p>
              <div>
                <span className="inline-flex items-center px-4 py-1 rounded-full bg-[#F2542D] text-white text-xs font-extrabold uppercase tracking-wider">
                  Demo real
                </span>
              </div>
            </div>

            {/* Janela Showcase do App (/app) em Verde-Floresta Noturno #081813 */}
            <div className="rounded-[28px] bg-[#081813] text-[#FAF5EC] border border-white/10 shadow-[0_28px_72px_rgba(9,28,22,0.26)] overflow-hidden">
              <div className="px-5 sm:px-8 py-4 border-b border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#0E231C]">
                <div className="flex items-center gap-2.5 text-xs text-[#A9BDB5] font-medium">
                  <EditorialAudioWaveIcon className="w-4 h-4 text-[#D4942A] shrink-0" />
                  <span className="truncate text-[#FAF5EC] font-bold">Player Toon Tales Kids</span>
                  <span className="text-white/25" aria-hidden="true">/</span>
                  <span className="truncate">Catálogo Oficial · 3 Idiomas</span>
                </div>

                <div
                  className="flex flex-wrap items-center gap-2"
                  role="tablist"
                  aria-label="Demonstração do aplicativo"
                >
                  {[
                    { id: 'audio' as ShowcaseTab, label: 'Prévia Trilíngue', icon: EditorialAudioWaveIcon },
                    { id: 'seasons' as ShowcaseTab, label: '5 Temporadas', icon: Stack },
                    { id: 'books' as ShowcaseTab, label: 'Livros & Colorir', icon: ColoringPaletteEmblem },
                    { id: 'labkids' as ShowcaseTab, label: 'LabKids Ciências', icon: LabKidsBeakerEmblem },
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
                            ? 'bg-[#F2542D] text-white'
                            : 'bg-white/[0.07] text-white/80 hover:bg-white/[0.14] hover:text-white'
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
                      <div className="w-24 h-32 sm:w-28 sm:h-40 rounded-xl overflow-hidden shrink-0 ring-1 ring-white/15 bg-[#0E231C]">
                        <ToonTalesArtwork
                          type="episode"
                          name={sampleEpisode.characterId || ''}
                          theme={sampleEpisode.cardImageTheme}
                          alt={sampleEpisode.title}
                          className="w-full h-full rounded-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4942A]">
                          Temporada {sampleEpisode.seasonNumber} · Ep. {sampleEpisode.episodeNumber}
                        </span>
                        <h3 className="font-editorial text-xl sm:text-2xl font-medium text-white leading-tight">
                          {sampleEpisode.title}
                        </h3>
                        <p className="text-xs text-[#A9BDB5]">{sampleEpisode.biblicalRef}</p>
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
                                    ? 'bg-[#FAF5EC] text-[#081813]'
                                    : 'bg-white/[0.08] text-white/85 hover:bg-white/[0.15]'
                                }`}
                              >
                                {ep.title}
                              </button>
                            );
                          })}
                        </div>

                        <div className="inline-flex rounded-full bg-[#153127] p-1 ring-1 ring-white/10">
                          {(['pt', 'en', 'es'] as LangType[]).map((lang) => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => setSampleLang(lang)}
                              className={`px-3.5 py-1 rounded-full text-xs font-extrabold uppercase transition-colors cursor-pointer ${
                                sampleLang === lang
                                  ? 'bg-[#F2542D] text-white'
                                  : 'text-white/70 hover:text-white'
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
                        <p className="text-xs text-[#A9BDB5]">
                          Faixa disponível dentro do aplicativo para assinantes.
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-xs text-[#A9BDB5]">
                          Toca com a tela bloqueada no carro ou na hora de dormir · áudio em <strong>PT</strong>, <strong>EN</strong> e <strong>ES</strong>.
                        </p>
                        {onEnterPlatform && (
                          <button
                            type="button"
                            onClick={onEnterPlatform}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4942A] hover:text-white transition-colors cursor-pointer"
                          >
                            <span>Abrir streaming completo (/app)</span>
                            <ArrowSquareOut className="w-3.5 h-3.5" weight="duotone" />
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
                          className="rounded-2xl bg-[#0E231C] border border-white/10 overflow-hidden flex flex-col justify-between"
                        >
                          <div className="aspect-[16/10] bg-[#153127] overflow-hidden">
                            <ToonTalesArtwork
                              type="episode"
                              name={coverEp?.characterId || ''}
                              theme={coverEp?.cardImageTheme || 'creation'}
                              alt={season.title}
                              className="w-full h-full rounded-none"
                            />
                          </div>
                          <div className="p-4 space-y-1.5 flex-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4942A]">
                              Temporada {season.seasonNumber} · {season.totalEpisodes} ep.
                            </span>
                            <h3 className="font-bold text-sm text-white font-brand line-clamp-1">
                              {season.title.replace(`TEMPORADA ${season.seasonNumber} — `, '')}
                            </h3>
                            <p className="text-xs text-[#A9BDB5] line-clamp-2 leading-relaxed">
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
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D4942A]">
                        Material em papel A4
                      </span>
                      <h3 className="font-editorial text-2xl font-medium text-white">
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
                      <p className="text-[11px] font-bold text-[#1C1917] text-center pt-2 pb-1">
                        PDF para Imprimir e Colorir
                      </p>
                    </div>

                    <div className="rounded-2xl overflow-hidden bg-[#0E231C] border border-white/10 p-2">
                      <img
                        src="/activities-kit-mockup.jpg"
                        alt="Kit 100 Atividades Bíblicas em PDF"
                        loading="lazy"
                        className="w-full h-52 object-cover rounded-xl"
                      />
                      <p className="text-[11px] font-bold text-[#FAF5EC] text-center pt-2 pb-1">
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
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D4942A]">
                        <LabKidsBeakerEmblem className="w-4 h-4" />
                        <span>Bônus Incluso no Fundador Pioneiro</span>
                      </span>
                      <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-white">
                        Canal LabKids Ciências — 30 Aulas Animadas
                      </h3>
                      <p className="text-sm text-white/75 leading-relaxed">
                        Além das histórias bíblicas, seus filhos exploram natureza, espaço, som e ciência sob uma visão saudável, disponível em Português e Inglês.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. AVALIAÇÕES REAIS */}
        <SocialProofSection />

        {/* 6. PLANOS & PREÇOS REAIS */}
        <FoundersPlan onCheckout={handleCheckout} />

        {/* 7. NOSSOS PRINCÍPIOS + EMBAIXADORES */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 border-t border-[#E4DAC8]">
          <div className="max-w-[1160px] mx-auto space-y-16">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <h2 className="font-editorial text-4xl sm:text-6xl font-medium text-[#1C1917] tracking-[-0.02em]">
                Nossos princípios<span className="text-[#F2542D]">.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#57534E]">
                O cuidado que guia cada episódio e livro do Toon Tales Kids.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: 'Segurança em primeiro lugar',
                  desc: 'Ambiente fechado sem anúncios, sem links externos e com Área dos Pais protegida por senha PIN de 4 dígitos.',
                },
                {
                  title: 'Fidelidade às Escrituras',
                  desc: 'Histórias de Gênesis a Atos dos Apóstolos e Heróis da Fé com referências bíblicas claras e lições para a idade infantil.',
                },
                {
                  title: 'Ritmo calmo, zero estímulo viciante',
                  desc: 'Áudio acolhedor pensado para viagens de carro, hora de dormir e momentos em família.',
                },
                {
                  title: 'Feito para unir pais e filhos',
                  desc: 'Cada história abre espaço para conversa, leitura compartilhada em PDF e pintura fora das telas.',
                },
              ].map((pillar, i) => (
                <article
                  key={pillar.title}
                  className="bg-[#FFFDF9] rounded-[22px] p-7 border border-[#E4DAC8] space-y-2"
                >
                  <span className="font-wordmark text-xs font-extrabold text-[#F2542D]">
                    0{i + 1}
                  </span>
                  <h3 className="font-editorial text-2xl text-[#1C1917]">{pillar.title}</h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">{pillar.desc}</p>
                </article>
              ))}
            </div>

            {/* Programa de Embaixadores (Asaas / WhatsApp) */}
            <div className="bg-[#0E2921] text-white rounded-[24px] p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(9,28,22,0.2)]">
              <div className="space-y-1.5 max-w-xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D4942A]">
                  <FounderCrownEmblem className="w-4 h-4" />
                  <span>Programa de Embaixadores</span>
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl text-white">
                  Indique o Toon Tales Kids e receba comissão de 40% a 50%
                </h3>
                <p className="text-xs sm:text-sm text-[#FAF5EC]/75">
                  Compartilhe com famílias, escolas e igrejas com repasse direto em PIX pelo Asaas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAmbassadorOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FAF5EC] hover:bg-white text-[#091C16] font-bold text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
              >
                <FounderCrownEmblem className="w-4 h-4 text-[#F2542D]" />
                <span>Conhecer programa</span>
              </button>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="py-16 sm:py-20 px-4 sm:px-8 scroll-mt-20 border-t border-[#E4DAC8]"
        >
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="text-center space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2A6F5B]">
                Perguntas Frequentes
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium text-[#1C1917]">
                Dúvidas antes de assinar<span className="text-[#F2542D]">.</span>
              </h2>
            </div>

            <div className="space-y-3">
              {LANDING_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="bg-[#FFFDF9] rounded-2xl border border-[#E4DAC8] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F1E9DC]/60 transition-colors cursor-pointer"
                    >
                      <span className="font-bold text-sm sm:text-base text-[#1C1917]">
                        {item.q}
                      </span>
                      <CaretDown
                        weight="bold"
                        className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#1C1917]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-2 text-xs sm:text-sm text-[#57534E] leading-relaxed border-t border-[#E4DAC8] bg-white">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CHAMADA FINAL */}
        <section className="py-20 sm:py-28 px-4 sm:px-8 border-t border-[#E4DAC8] text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="font-editorial text-4xl sm:text-6xl font-medium text-[#1C1917] leading-[1.06]">
              Traga a Bíblia para a rotina dos seus filhos hoje<span className="text-[#F2542D]">.</span>
            </h2>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={scrollToPlans}
                className="inline-flex items-center justify-center h-13 px-9 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-base shadow-[0_14px_34px_rgba(242,84,45,0.28)] transition-colors cursor-pointer"
              >
                Escolher plano com 7 dias de garantia
              </button>
              {onEnterPlatform && (
                <button
                  type="button"
                  onClick={onEnterPlatform}
                  className="inline-flex items-center justify-center gap-2 h-13 px-7 rounded-full border border-[#1C1917]/20 bg-white hover:bg-[#0E2921] hover:text-white text-[#1C1917] font-bold text-sm transition-colors cursor-pointer"
                >
                  <span>Entrar no App (/app)</span>
                  <ArrowRight className="w-4 h-4" weight="bold" />
                </button>
              )}
            </div>

            <p className="text-xs text-[#57534E] leading-relaxed max-w-md mx-auto">
              Zero anúncios, apenas os pais gerenciam a conta e a assinatura. Planos a partir de R$ 39,90/mês com garantia de 7 dias e cobrança segura via Asaas.
            </p>
          </div>
        </section>
      </div>

      {/* 8. RODAPÉ FULL-DIV EDGE-TO-EDGE (100% LARGURA — VERDE-FLORESTA PROFUNDO #091C16) */}
      <footer className="w-full bg-[#091C16] text-[#FAF5EC]/75 border-t border-white/10">
        <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-8 py-14 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Coluna 1: Marca (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/pwa-icon-192.png"
                alt="Toon Tales Kids"
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg object-cover ring-1 ring-white/15"
              />
              <span className="font-wordmark font-black text-white text-lg uppercase tracking-[-0.03em]">
                TOON TALES <span className="text-[#F2542D]">KIDS</span>
              </span>
            </div>
            <p className="text-sm text-[#A9BDB5] leading-relaxed max-w-sm">
              Histórias da Bíblia em áudio cinematográfico, animações HD e livros ilustrados para famílias com crianças de 6 a 12 anos.
            </p>
            <p className="text-xs text-[#A9BDB5]">
              Pagamentos e assinaturas processados com criptografia via <strong>Asaas</strong> (PIX e Cartão).
            </p>
          </div>

          {/* Coluna 2: Plataforma (2 cols) */}
          <div className="lg:col-span-2 space-y-3 text-xs">
            <p className="font-extrabold uppercase tracking-[0.14em] text-white">App Streaming</p>
            <ul className="space-y-2.5">
              <li>
                <a href="/app" className="hover:text-white transition-colors">
                  Abrir o App (/app)
                </a>
              </li>
              <li>
                <a href="/catalogo" className="hover:text-white transition-colors">
                  Catálogo completo
                </a>
              </li>
              <li>
                <a href="/temporadas" className="hover:text-white transition-colors">
                  5 Temporadas
                </a>
              </li>
              <li>
                <a href="/personagens" className="hover:text-white transition-colors">
                  Personagens 3D
                </a>
              </li>
            </ul>
          </div>

          {/* Coluna 3: Assinatura e Canais (2 cols) */}
          <div className="lg:col-span-2 space-y-3 text-xs">
            <p className="font-extrabold uppercase tracking-[0.14em] text-white">Assinatura</p>
            <ul className="space-y-2.5">
              <li>
                <a href="#planos" className="hover:text-white transition-colors">
                  Planos e Preços
                </a>
              </li>
              <li>
                <a href="#ouca" className="hover:text-white transition-colors">
                  Prévia em 3 idiomas
                </a>
              </li>
              <li>
                <a href="/labkids-vendas" className="hover:text-white transition-colors">
                  Canal LabKids Ciências
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Perguntas frequentes
                </a>
              </li>
            </ul>
          </div>

          {/* Coluna 4: Suporte (3 cols) */}
          <div className="lg:col-span-3 space-y-3 text-xs">
            <p className="font-extrabold uppercase tracking-[0.14em] text-white">Atendimento</p>
            <p className="text-[#A9BDB5] leading-relaxed">
              Dúvidas sobre acesso, perfis ou parcelamento no Asaas? Fale direto com nossa equipe:
            </p>
            <div className="pt-1 space-y-2.5">
              <a
                href="https://wa.me/5516997327255?text=Ol%C3%A1!%20Gostaria%20de%20tirar%20d%C3%BAvidas%20sobre%20o%20Toon%20Tales%20Kids!"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold transition-colors"
              >
                <WhatsappLogo className="w-4 h-4" weight="duotone" />
                <span>Falar no WhatsApp</span>
              </a>
              <p>
                <a href="mailto:alssolucoesltda@gmail.com" className="text-[#D4942A] hover:underline">
                  alssolucoesltda@gmail.com
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Faixa legal inferior full-width */}
        <div className="w-full border-t border-white/10 bg-[#071611]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#A9BDB5]">
            <p>
              © {new Date().getFullYear()} Toon Tales Kids · Todos os direitos reservados.
            </p>
            <p>
              Este site não é afiliado ao Facebook ou à Meta Platforms.
            </p>
          </div>
        </div>
      </footer>

      {/* MODAL TRAILER */}
      {isVideoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trailer oficial Toon Tales Kids"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#081813]/90 backdrop-blur-sm"
        >
          <div onClick={() => setIsVideoOpen(false)} className="fixed inset-0" />
          <div className="relative z-10 w-full max-w-4xl rounded-2xl overflow-hidden bg-[#0E231C] ring-1 ring-white/15 shadow-2xl">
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
                <X className="w-4 h-4" weight="bold" />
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

      {/* MODAIS CHECKOUT ASAAS E EMBAIXADORES (LAZY) */}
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
