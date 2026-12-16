import React, { useState, lazy, Suspense } from 'react';
import { BIBLE_SEASONS, ALL_EPISODES, Episode, getEpisodeById } from '../data/catalog';
import { CHARACTERS_DATA } from '../data/charactersData';
import { ToonTalesArtwork } from './ToonTalesArtwork';
import { Rail } from './ui/Rail';
import { PosterCard } from './ui/PosterCard';
import { SeasonCard } from './SeasonCard';
import { CharacterCard } from './CharacterCard';
import { Button } from './ui/Button';
import { FoundersPlan } from './FoundersPlan';
import { SocialProofSection } from './SocialProofSection';
import { SupportedCurrency } from '../config/checkoutConfig';
import {
  Play,
  Compass,
  Video,
  Headphones,
  Languages,
  BookOpen,
  Palette,
  Moon,
  FlaskConical,
  ShieldCheck,
  Crown,
  ChevronDown,
  MessageCircle,
  X,
  ArrowRight,
  Film,
  Sparkles,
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

interface HeroSlide {
  id: string;
  episodeId: string;
  bgType: 'david' | 'jesus_birth' | 'redsea';
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'david',
    episodeId: 't2e5',
    bgType: 'david',
    eyebrow: 'Temporada 2 · Episódio 10 · 1 Samuel 17',
    title: 'Histórias da Bíblia em áudio e animação para toda a família',
    subtitle: 'Davi e Golias — O pastor que enfrentou um gigante com fé',
    description:
      'Acesse 5 temporadas narradas com trilha cinematográfica, filmes em vídeo HD, livros ilustrados em PDF e dublagem em Português, Inglês e Espanhol.',
  },
  {
    id: 'jesus',
    episodeId: 't3e1',
    bgType: 'jesus_birth',
    eyebrow: 'Temporada 3 · Episódio 11 · Lucas 2',
    title: 'Uma experiência segura para substituir telas agitadas',
    subtitle: 'O Nascimento de Jesus — A noite de Belém contada para crianças',
    description:
      'Ambiente fechado, zero anúncios, modo hora de dormir com timer, roteiro interativo e controle parental com PIN para pais tranquilos.',
  },
  {
    id: 'moses',
    episodeId: 't2e3',
    bgType: 'redsea',
    eyebrow: 'Temporada 2 · Episódio 8 · Êxodo 14',
    title: 'Conteúdo fiel às Escrituras com livros e atividades',
    subtitle: 'O Mar Vermelho — A travessia que marcou gerações',
    description:
      'Cada episódio acompanha livro ilustrado colorido, caderno para imprimir e colorir, quiz bíblico e o canal LabKids Ciências como bônus.',
  },
];

const SAMPLE_EPISODE_IDS = ['t2e5', 't1e1', 't3e1'];

const LANDING_FAQS = [
  {
    q: 'O que vem dentro da plataforma assim que eu assino?',
    a: 'Você recebe acesso imediato ao streaming do Toon Tales Kids com os episódios das Temporadas 1 a 5 (conforme o plano escolhido), filmes em vídeo HD, livros ilustrados em PDF, cadernos para colorir, estúdio de pintura online, roteiros interativos, quizzes bíblicos e modo hora de dormir.',
  },
  {
    q: 'Como funciona o Módulo Trilíngue (Português, Inglês e Espanhol)?',
    a: 'Os episódios possuem faixas de áudio narradas em Português, Inglês e Espanhol, além de livros digitais nos 3 idiomas. Os planos Pessoal e Familiar incluem o catálogo completo em Português; o Plano Fundador Pioneiro libera o módulo trilíngue completo e a Temporada 5.',
  },
  {
    q: 'Os livros para colorir e atividades são impressos em casa?',
    a: 'Sim. Todos os livros ilustrados e cadernos de atividades em PDF ficam disponíveis dentro da plataforma para baixar e imprimir quantas vezes quiser para seus filhos, além do Estúdio de Pintura online direto no navegador.',
  },
  {
    q: 'Em quais dispositivos funciona e como é a segurança?',
    a: 'Funciona no celular, tablet, computador e navegador da Smart TV, sem anúncios, sem links externos e sem compras dentro do app. No Plano Familiar e Fundador Pioneiro você configura perfis individuais e acessa a Área dos Pais protegida por PIN.',
  },
  {
    q: 'Como funciona o cancelamento ou garantia?',
    a: 'Nos planos mensais você pode cancelar quando quiser sem fidelidade. O pagamento é processado com segurança pela Hotmart e conta com garantia incondicional para testar com sua família.',
  },
];

export const SalesLandingPage: React.FC<SalesLandingPageProps> = ({ onEnterPlatform }) => {
  const [heroIdx, setHeroIdx] = useState(0);
  const [sampleEpId, setSampleEpId] = useState<string>('t2e5');
  const [sampleLang, setSampleLang] = useState<LangType>('pt');
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('vitalicio');
  const [selectedCurrency] = useState<SupportedCurrency>('BRL');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isAmbassadorOpen, setIsAmbassadorOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const currentHero = HERO_SLIDES[heroIdx];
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

  const featuredEpisodes = ALL_EPISODES.filter((ep) => ep.isAvailable).slice(0, 12);

  return (
    <div className="min-h-screen bg-ink text-text select-none">
      {/* 1. HERO FULL-BLEED EDGE-TO-EDGE */}
      <section
        aria-label="Apresentação Toon Tales Kids"
        className="relative w-full min-h-[82vh] sm:min-h-[88vh] flex items-end bg-ink overflow-hidden"
      >
        <div className="absolute inset-0 z-0">
          <ToonTalesArtwork
            key={currentHero.id}
            type="hero"
            theme={currentHero.bgType}
            alt={currentHero.subtitle}
            priority={heroIdx === 0}
            className="w-full h-full"
          />
          <div className="absolute inset-y-0 left-0 w-full lg:w-[70%] bg-gradient-to-r from-[#09090D] via-[#09090D]/80 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#09090D] via-[#09090D]/65 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#09090D]/80 to-transparent" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-14 pt-28 pb-20 sm:pb-24 flex flex-col gap-6">
          <div className="max-w-2xl space-y-3.5">
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-amber">
              <span className="w-5 h-0.5 bg-coral inline-block" aria-hidden="true" />
              <span>{currentHero.eyebrow}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.75rem] font-black text-white font-brand tracking-[-0.03em] leading-[1.04] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
              {currentHero.title}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-xl">
              {currentHero.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="cinema" size="lg" onClick={scrollToPlans}>
                <Play className="w-5 h-5 fill-current" />
                <span>Ver planos e assinar</span>
              </Button>

              {onEnterPlatform && (
                <Button variant="secondary" size="lg" onClick={onEnterPlatform}>
                  <Compass className="w-5 h-5" />
                  <span>Explorar plataforma</span>
                </Button>
              )}

              <Button variant="ghost" size="lg" onClick={() => setIsVideoOpen(true)} className="text-white hover:bg-white/10">
                <Video className="w-5 h-5 text-amber" />
                <span>Assistir trailer</span>
              </Button>
            </div>

            <div className="flex items-center gap-1.5">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={`Destaque ${idx + 1}: ${slide.subtitle}`}
                  className={`h-1 rounded-full transition-all cursor-pointer ${
                    idx === heroIdx ? 'w-7 bg-coral' : 'w-3.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. NÚMEROS REAIS DA PLATAFORMA */}
      <section className="relative z-20 -mt-10 px-4 sm:px-8 lg:px-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 bg-surface/95 backdrop-blur-md rounded-[var(--radius-card)] p-5 sm:p-6 ring-1 ring-white/[0.08] shadow-[0_16px_40px_rgba(0,0,0,0.6)]">
          <div>
            <p className="text-2xl sm:text-3xl font-black text-white font-brand">
              {BIBLE_SEASONS.length} Temporadas
            </p>
            <p className="text-xs text-muted mt-0.5">Do Gênesis aos Heróis da Fé</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-amber font-brand">
              {ALL_EPISODES.length} Episódios
            </p>
            <p className="text-xs text-muted mt-0.5">Áudio cinematográfico e vídeo HD</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-coral font-brand">
              PT · EN · ES
            </p>
            <p className="text-xs text-muted mt-0.5">Narração e livros em 3 idiomas</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-white font-brand">
              {CHARACTERS_DATA.length} Personagens
            </p>
            <p className="text-xs text-muted mt-0.5">+ 30 aulas do canal LabKids</p>
          </div>
        </div>
      </section>

      {/* 3. PRÉVIA INTERATIVA DO QUE EXISTE DENTRO DA PLATAFORMA */}
      <section id="catalogo" className="pt-16 pb-10 space-y-12 scroll-mt-20">
        {/* Amostra real de áudio trilíngue */}
        <div className="px-4 sm:px-8 lg:px-14">
          <div className="bg-surface rounded-[var(--radius-card)] ring-1 ring-white/[0.08] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 flex items-center gap-4">
              <div className="w-24 h-28 sm:w-28 sm:h-36 rounded-[var(--radius-card)] overflow-hidden bg-ink shrink-0 ring-1 ring-white/10">
                <ToonTalesArtwork
                  type="episode"
                  name={sampleEpisode.characterId || sampleEpisode.cardImageTheme}
                  theme={sampleEpisode.cardImageTheme}
                  alt={`Capa de ${sampleEpisode.title}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1.5 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber">
                  Prévia real da plataforma
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-white font-brand leading-tight">
                  Ouça um trecho nos 3 idiomas
                </h2>
                <p className="text-xs text-muted line-clamp-2">
                  {sampleEpisode.title} ({sampleEpisode.biblicalRef}) — alterne o episódio e o idioma para testar a narração real.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_EPISODE_IDS.map((id) => {
                    const ep = getEpisodeById(id);
                    if (!ep) return null;
                    const active = sampleEpId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSampleEpId(id)}
                        className={`px-3 py-1.5 rounded-[var(--radius-card)] text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#09090D]'
                            : 'bg-raised text-white/75 hover:text-white'
                        }`}
                      >
                        {ep.title}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 bg-ink p-1 rounded-[var(--radius-card)] ring-1 ring-white/[0.08]">
                  {(['pt', 'en', 'es'] as LangType[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setSampleLang(code)}
                      className={`px-2.5 py-1 rounded-[6px] text-xs font-bold uppercase cursor-pointer transition-colors ${
                        sampleLang === code
                          ? 'bg-coral text-white'
                          : 'text-muted hover:text-white'
                      }`}
                    >
                      {code}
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
                  className="w-full h-11 rounded-[var(--radius-card)]"
                />
              ) : (
                <p className="text-xs text-muted">
                  Faixa de áudio disponível na área de membros.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Trilho real das 5 Temporadas */}
        <Rail
          title="As 5 Temporadas do Catálogo"
          subtitle="As mesmas sagas bíblicas que ficam liberadas na plataforma"
          action={
            onEnterPlatform && (
              <button
                type="button"
                onClick={onEnterPlatform}
                className="text-xs font-bold text-amber hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <span>Abrir catálogo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )
          }
        >
          {BIBLE_SEASONS.map((season) => (
            <div key={season.id} className="w-[260px] sm:w-[290px]">
              <SeasonCard
                season={season}
                onSelectSeason={() => (onEnterPlatform ? onEnterPlatform() : scrollToPlans())}
              />
            </div>
          ))}
        </Rail>

        {/* Trilho real de Episódios */}
        <Rail
          title="Episódios em Áudio e Vídeo HD"
          subtitle="Clique em qualquer história para conhecer dentro do streaming"
        >
          {featuredEpisodes.map((ep) => (
            <PosterCard
              key={ep.id}
              episode={ep}
              aspect="16:9"
              isFavorite={false}
              onOpen={() => (onEnterPlatform ? onEnterPlatform() : scrollToPlans())}
              onPlay={() => (onEnterPlatform ? onEnterPlatform() : scrollToPlans())}
              onToggleFavorite={() => scrollToPlans()}
            />
          ))}
        </Rail>
      </section>

      {/* 4. TUDO QUE EXISTE DENTRO DA PLATAFORMA */}
      <section id="incluso" className="py-16 px-4 sm:px-8 lg:px-14 scroll-mt-20 border-t border-white/[0.06]">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber">
              Dentro da plataforma
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white font-brand tracking-tight">
              Tudo o que sua família acessa ao entrar
            </h2>
            <p className="text-sm text-muted">
              Mesmos recursos reais disponíveis no painel de membros do Toon Tales Kids.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {[
              {
                icon: Headphones,
                title: 'Audiolivros Cinematográficos',
                desc: '31 episódios narrados com vozes dedicadas, trilha orquestral e efeitos sonoros equilibrados para crianças de 6 a 12 anos.',
              },
              {
                icon: Film,
                title: 'Filmes em Vídeo HD',
                desc: 'Episódios animados completos em tela cheia para assistir na TV, tablet ou celular junto com o modo audiolivro.',
              },
              {
                icon: Languages,
                title: 'Módulo Trilíngue (PT · EN · ES)',
                desc: 'Alterne o idioma da dublagem e dos livros digitais entre Português, Inglês e Espanhol diretamente no player.',
              },
              {
                icon: BookOpen,
                title: 'Livros Ilustrados & Roteiros',
                desc: 'Livros em PDF para leitura em família, teleprompter com o roteiro teatral de cada cena e quiz interativo.',
              },
              {
                icon: Palette,
                title: 'Para Colorir & Estúdio de Pintura',
                desc: 'Cadernos P&B prontos para imprimir em A4 e estúdio de pintura digital integrado na plataforma.',
              },
              {
                icon: Moon,
                title: 'Modo Dormir & Área dos Pais',
                desc: 'Timer automático para a hora de dormir, perfis individuais e painel parental protegido por PIN.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="bg-surface rounded-[var(--radius-card)] p-6 ring-1 ring-white/[0.07] space-y-3"
                >
                  <div className="w-10 h-10 rounded-[var(--radius-card)] bg-raised text-coral flex items-center justify-center ring-1 ring-white/10">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-white font-brand">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed">
                    {item.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. PERSONAGENS DA PLATAFORMA */}
      <section id="personagens" className="py-12 scroll-mt-20">
        <Rail
          title="Personagens Bíblicos Ilustrados"
          subtitle="Perfis com biografia infantil, versículo-chave e episódios ligados a cada personagem"
        >
          {CHARACTERS_DATA.slice(0, 12).map((character) => (
            <div key={character.id} className="w-[152px] sm:w-[172px]">
              <CharacterCard
                character={character}
                onOpenCharacter={() => (onEnterPlatform ? onEnterPlatform() : scrollToPlans())}
              />
            </div>
          ))}
        </Rail>
      </section>

      {/* 6. BÔNUS LABKIDS & KIT 100 ATIVIDADES */}
      <section id="atividades" className="py-14 px-4 sm:px-8 lg:px-14 scroll-mt-20">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          <article className="bg-surface rounded-[var(--radius-card)] p-6 sm:p-8 ring-1 ring-white/[0.08] flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber">
                <FlaskConical className="w-4 h-4" />
                <span>Bônus Canal LabKids</span>
              </span>
              <h3 className="text-2xl font-black text-white font-brand">
                30 Aulas de Ciências em Português e Inglês
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Universo, corpo humano e natureza explicados com linguagem clara e quizzes educativos, já integrado no menu principal da plataforma.
              </p>
            </div>
            <img
              src="/labkids/branding/Labkids mockup portugues.webp"
              alt="Prévia do canal LabKids Ciências em múltiplos dispositivos"
              loading="lazy"
              className="w-full h-56 object-contain rounded-[var(--radius-card)] bg-ink/60 p-3"
            />
          </article>

          <article className="bg-surface rounded-[var(--radius-card)] p-6 sm:p-8 ring-1 ring-white/[0.08] flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-coral">
                <Sparkles className="w-4 h-4" />
                <span>Material para Imprimir</span>
              </span>
              <h3 className="text-2xl font-black text-white font-brand">
                Kit 100 Atividades + Livros em PDF
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Desenhos para colorir, livros ilustrados coloridos e atividades bíblicas em formato A4 para acompanhar as histórias fora das telas.
              </p>
            </div>
            <img
              src="/activities-kit-mockup.jpg"
              alt="Mockup do Kit 100 Atividades Bíblicas para imprimir"
              loading="lazy"
              className="w-full h-56 object-cover rounded-[var(--radius-card)]"
            />
          </article>
        </div>
      </section>

      {/* 7. PLANOS & PREÇOS REAIS */}
      <FoundersPlan onCheckout={handleCheckout} />

      {/* 8. DEPOIMENTOS & GARANTIA */}
      <SocialProofSection />

      <section className="px-4 sm:px-8 lg:px-14 pb-16">
        <div className="max-w-[1000px] mx-auto bg-surface rounded-[var(--radius-card)] p-6 sm:p-10 ring-1 ring-white/[0.08] flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-raised ring-1 ring-amber/40 flex items-center justify-center text-amber shrink-0">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white font-brand">
              Garantia Incondicional e Ambiente Seguro
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Experimente a plataforma com sua família. Se não atender às expectativas dentro do prazo de garantia, você solicita reembolso direto pela Hotmart sem burocracia.
            </p>
          </div>
        </div>
      </section>

      {/* 9. EMBAIXADORES + FAQ */}
      <section className="px-4 sm:px-8 lg:px-14 pb-14">
        <div className="max-w-[1000px] mx-auto bg-raised rounded-[var(--radius-card)] p-6 sm:p-8 ring-1 ring-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber">
              <Crown className="w-4 h-4" />
              <span>Programa de Embaixadores</span>
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white font-brand">
              Indique o Toon Tales Kids e ganhe comissão na Hotmart
            </h3>
            <p className="text-xs sm:text-sm text-muted">
              Parceiros oficiais recebem de 40% a 50% por indicação para famílias, igrejas e escolas.
            </p>
          </div>
          <Button variant="secondary" size="md" onClick={() => setIsAmbassadorOpen(true)} className="shrink-0">
            <Crown className="w-4 h-4 text-amber" />
            <span>Conhecer programa</span>
          </Button>
        </div>
      </section>

      <section id="faq" className="py-12 px-4 sm:px-8 lg:px-14 scroll-mt-20 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber">
              Perguntas Frequentes
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-white font-brand tracking-tight">
              Dúvidas antes de assinar
            </h2>
          </div>

          <div className="space-y-3">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-surface rounded-[var(--radius-card)] ring-1 ring-white/[0.08] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-raised transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-sm sm:text-base text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-muted shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-muted leading-relaxed border-t border-white/[0.06]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER DA LANDING */}
      <footer className="bg-surface border-t border-white/[0.08] py-10 px-4 sm:px-8 lg:px-14 text-xs text-muted">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-lg">
            <p className="font-extrabold text-white font-brand text-base">
              Toon Tales Kids · A Bíblia em Áudio e Animação
            </p>
            <p className="leading-relaxed">
              Este site não é afiliado ao Facebook ou a qualquer entidade da Meta. Pagamento e entrega processados com segurança via Hotmart.
            </p>
            <p>
              Suporte:{' '}
              <a href="mailto:alssolucoesltda@gmail.com" className="text-amber hover:underline">
                alssolucoesltda@gmail.com
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://wa.me/5516997327255?text=Ol%C3%A1!%20Gostaria%20de%20tirar%20d%C3%BAvidas%20sobre%20o%20Toon%20Tales%20Kids!"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius-card)] bg-raised hover:bg-white/10 text-white font-semibold ring-1 ring-white/10 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-coral" />
              <span>Falar no WhatsApp</span>
            </a>
            {onEnterPlatform && (
              <button
                type="button"
                onClick={onEnterPlatform}
                className="text-white/75 hover:text-white font-semibold cursor-pointer"
              >
                Entrar na plataforma
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* MODAL TRAILER */}
      {isVideoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trailer oficial Toon Tales Kids"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/90"
        >
          <div onClick={() => setIsVideoOpen(false)} className="fixed inset-0" />
          <div className="relative z-10 w-full max-w-4xl rounded-[var(--radius-card)] overflow-hidden bg-surface ring-1 ring-white/15 shadow-2xl">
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
