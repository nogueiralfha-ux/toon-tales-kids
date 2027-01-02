import React, { useState, useEffect, lazy, Suspense } from 'react';
import { EpisodeData, hasEpisodeScript, loadEpisodeData } from './data/episodeRegistry';
import { audioEngine } from './services/audioEngine';
import { AudioMixSettings, ScriptLine } from './types';
import { Navbar, NavTab } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { SeasonCard } from './components/SeasonCard';
import { CharacterCard } from './components/CharacterCard';
import { useAuth } from './contexts/AuthContext';
import { LoadingScreen } from './components/LoadingScreen';
import { useLanguage } from './contexts/LanguageContext';
import { Language } from './i18n/translations';
import { BIBLE_SEASONS, ALL_EPISODES, Episode, Season, getEpisodeById } from './data/catalog';
import { CHARACTERS_DATA, BiblicalCharacter } from './data/charactersData';
import { ListeningProgressItem } from './components/ContinueListening';
import { Rail } from './components/ui/Rail';
import { PosterCard } from './components/ui/PosterCard';
import { cleanLabel } from './components/ui/label';
import { matchRoute } from './routes';
import { navigate, useRoute } from './lib/router';
import { useDocumentHead } from './lib/useDocumentHead';
import { IconContext, Heart, Star, ArrowLeft, FilmStrip, Translate, LockKey, Play } from '@phosphor-icons/react';
import { StorybookOpenIcon, ParentalShieldEmblem, EditorialAudioWaveIcon, ColoringPaletteEmblem } from './components/icons/BrandIcons';

const HeroesOfFaithSection = lazy(() =>
  import('./components/HeroesOfFaithSection').then((m) => ({ default: m.HeroesOfFaithSection }))
);
const FavoritesView = lazy(() =>
  import('./components/FavoritesView').then((m) => ({ default: m.FavoritesView }))
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const ParentsPortal = lazy(() =>
  import('./components/ParentsPortal').then((m) => ({ default: m.ParentsPortal }))
);
const LabKidsView = lazy(() =>
  import('./components/LabKidsView').then((m) => ({ default: m.LabKidsView }))
);
const LabKidsSalesPage = lazy(() =>
  import('./components/LabKidsSalesPage').then((m) => ({ default: m.LabKidsSalesPage }))
);
const LabKidsEnglishSalesPage = lazy(() =>
  import('./components/LabKidsEnglishSalesPage').then((m) => ({ default: m.LabKidsEnglishSalesPage }))
);
const SalesLandingPage = lazy(() =>
  import('./components/SalesLandingPage').then((m) => ({ default: m.SalesLandingPage }))
);
const ThankYouPageView = lazy(() =>
  import('./components/ThankYouPageView').then((m) => ({ default: m.ThankYouPageView }))
);
const AffiliatesPageView = lazy(() =>
  import('./components/AffiliatesPageView').then((m) => ({ default: m.AffiliatesPageView }))
);
const ColoringStudioModal = lazy(() =>
  import('./components/ColoringStudioModal').then((m) => ({ default: m.ColoringStudioModal }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const AdminDashboardModal = lazy(() =>
  import('./components/AdminDashboardModal').then((m) => ({ default: m.AdminDashboardModal }))
);
const EpisodeModal = lazy(() =>
  import('./components/EpisodeModal').then((m) => ({ default: m.EpisodeModal }))
);
const CharacterModal = lazy(() =>
  import('./components/CharacterModal').then((m) => ({ default: m.CharacterModal }))
);
const SeasonModal = lazy(() =>
  import('./components/SeasonModal').then((m) => ({ default: m.SeasonModal }))
);
const SmartSearchModal = lazy(() =>
  import('./components/SmartSearchModal').then((m) => ({ default: m.SmartSearchModal }))
);
const FloatingMiniPlayer = lazy(() =>
  import('./components/FloatingMiniPlayer').then((m) => ({ default: m.FloatingMiniPlayer }))
);
const CinematicSceneView = lazy(() =>
  import('./components/CinematicSceneView').then((m) => ({ default: m.CinematicSceneView }))
);
const AudioPlayerControls = lazy(() =>
  import('./components/AudioPlayerControls').then((m) => ({ default: m.AudioPlayerControls }))
);
const ScriptTeleprompter = lazy(() =>
  import('./components/ScriptTeleprompter').then((m) => ({ default: m.ScriptTeleprompter }))
);
const SoundBoardConsole = lazy(() =>
  import('./components/SoundBoardConsole').then((m) => ({ default: m.SoundBoardConsole }))
);
const CreationQuiz = lazy(() =>
  import('./components/CreationQuiz').then((m) => ({ default: m.CreationQuiz }))
);
const AudioMixerModal = lazy(() =>
  import('./components/AudioMixerModal').then((m) => ({ default: m.AudioMixerModal }))
);
const BedtimeModeModal = lazy(() =>
  import('./components/BedtimeModeModal').then((m) => ({ default: m.BedtimeModeModal }))
);
const NotFoundView = lazy(() =>
  import('./components/NotFoundView').then((m) => ({ default: m.NotFoundView }))
);
const CheckoutLeadModal = lazy(() =>
  import('./components/CheckoutLeadModal').then((m) => ({ default: m.CheckoutLeadModal }))
);
const ChaiSiteChat = lazy(() =>
  import('./components/ChaiSiteChat').then((m) => ({ default: m.ChaiSiteChat }))
);

const FREE_PREVIEW_EPISODE_IDS = new Set(['t1e1']);

const TAB_TO_PATH: Partial<Record<NavTab, string>> = {
  landing: '/',
  dashboard: '/app',
  catalog: '/catalogo',
  seasons: '/temporadas',
  characters: '/personagens',
  heroes: '/herois-da-fe',
  labkids: '/labkids',
  'labkids-sales': '/labkids-vendas',
  'labkids-en': '/labkids-en',
  thankyou: '/obrigado',
  affiliates: '/afiliados',
};

export default function App() {
  const location = useRoute();
  const route = matchRoute(location.pathname, location.search, location.hash);
  const [internalTab, setInternalTab] = useState<NavTab | null>(null);

  const activeTab: NavTab = internalTab || route.view;

  const setActiveTab = (tab: NavTab) => {
    const targetPath = TAB_TO_PATH[tab];
    if (targetPath) {
      setInternalTab(null);
      navigate(targetPath);
    } else {
      setInternalTab(tab);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  };

  useDocumentHead(route);

  // Sincroniza troca de rota externa (popstate / navigate) limpando internalTab e abrindo modal de episodio/temporada se houver
  useEffect(() => {
    setInternalTab(null);
    if (route.episodeId) {
      const ep = getEpisodeById(route.episodeId);
      if (ep) setSelectedEpisodeModal(ep);
    }
    if (route.seasonId) {
      const season = BIBLE_SEASONS.find((s) => s.id === route.seasonId);
      if (season) setSelectedSeasonModal(season);
    }
  }, [location.pathname, location.search, location.hash, route.episodeId, route.seasonId]);

  // Currently loaded audio episode (Default: Episódio 1 - A Criação)
  const { language, t } = useLanguage();
  const [currentEpisodeId, setCurrentEpisodeId] = useState<string>('t1e1');
  const [episodeData, setEpisodeData] = useState<EpisodeData | null>(null);
  const [playerMode, setPlayerMode] = useState<'video' | 'audio'>('video');
  const [audioDubLang, setAudioDubLang] = useState<Language>(language);

  useEffect(() => {
    setAudioDubLang(language);
  }, [language]);

  // Playback state
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [activeLineId, setActiveLineId] = useState<string | null>(null);
  const [currentLine, setCurrentLine] = useState<ScriptLine | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPauseActive, setIsPauseActive] = useState<boolean>(false);

  const needsEpisodeData =
    isPlaying || ['player', 'script', 'quiz', 'soundboard'].includes(activeTab);

  useEffect(() => {
    if (!needsEpisodeData) return;
    let cancelled = false;
    loadEpisodeData(currentEpisodeId)
      .then((data) => {
        if (!cancelled) {
          setEpisodeData(data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentEpisodeId, needsEpisodeData]);

  const currentEpisode = getEpisodeById(currentEpisodeId) || ALL_EPISODES[0];
  const currentScenes = episodeData?.scenes ?? [];
  const currentMeta = episodeData?.meta ?? {
    title: currentEpisode.title,
    subtitle: currentEpisode.subtitle || '',
    biblicalText: currentEpisode.biblicalRef,
    moralLesson: currentEpisode.moralLesson,
  };
  const currentQuiz = episodeData?.quiz ?? [];

  // Modals & Popups
  const [isMixerOpen, setIsMixerOpen] = useState<boolean>(false);
  const [isBedtimeOpen, setIsBedtimeOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isColoringModalOpen, setIsColoringModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const { user: currentUser, signOut, hasModuleAccess } = useAuth();
  const [paywallEpisode, setPaywallEpisode] = useState<Episode | null>(null);
  const [isPaywallCheckoutOpen, setIsPaywallCheckoutOpen] = useState<boolean>(false);
  const [selectedEpisodeModal, setSelectedEpisodeModal] = useState<Episode | null>(null);
  const [selectedCharacterModal, setSelectedCharacterModal] = useState<BiblicalCharacter | null>(null);
  const [selectedSeasonModal, setSelectedSeasonModal] = useState<Season | null>(null);
  const [isLoadingTransition, setIsLoadingTransition] = useState<boolean>(false);
  const [bonusXp, setBonusXp] = useState<number>(0);

  const canAccessBiblical = Boolean(
    currentUser &&
      (currentUser.role === 'admin' ||
        (currentUser.planStatus === 'active' && hasModuleAccess('biblical')))
  );
  const canAccessEpisode = (ep: Episode) =>
    FREE_PREVIEW_EPISODE_IDS.has(ep.id) || canAccessBiblical;

  // Bedtime
  const [bedtimeMinutesLeft, setBedtimeMinutesLeft] = useState<number | null>(null);
  const [mixSettings, setMixSettings] = useState<AudioMixSettings>(audioEngine.getSettings());

  // User Local Storage Persistence (Favorites & Progress)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('toontales_favorites');
      return saved ? JSON.parse(saved) : ['t2e5', 't1e1', 't3e1'];
    } catch {
      return ['t2e5', 't1e1', 't3e1'];
    }
  });

  const [listeningProgress, setListeningProgress] = useState<ListeningProgressItem[]>(() => {
    try {
      const saved = localStorage.getItem('toontales_progress');
      return saved
        ? JSON.parse(saved)
        : [
            { episodeId: 't4e6', progressPercent: 68, timeRemainingLabel: '5 min', lastPlayedAt: 'Hoje' },
            { episodeId: 't2e5', progressPercent: 42, timeRemainingLabel: '8 min', lastPlayedAt: 'Hoje' },
            { episodeId: 't1e1', progressPercent: 90, timeRemainingLabel: '1 min', lastPlayedAt: 'Ontem' },
          ];
    } catch {
      return [
        { episodeId: 't4e6', progressPercent: 68, timeRemainingLabel: '5 min', lastPlayedAt: 'Hoje' },
        { episodeId: 't2e5', progressPercent: 42, timeRemainingLabel: '8 min', lastPlayedAt: 'Hoje' },
        { episodeId: 't1e1', progressPercent: 90, timeRemainingLabel: '1 min', lastPlayedAt: 'Ontem' },
      ];
    }
  });

  const currentScene = currentScenes[currentSceneIndex] || currentScenes[0];

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('toontales_favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  // Save progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('toontales_progress', JSON.stringify(listeningProgress));
    } catch {}
  }, [listeningProgress]);

  const handleToggleFavorite = (episodeId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(episodeId);
      if (exists) {
        return prev.filter((id) => id !== episodeId);
      } else {
        audioEngine.triggerSoundEffect('star_chimes');
        return [...prev, episodeId];
      }
    });
  };



  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleRestart = () => {
    setIsPlaying(true);
  };

  const handleNextScene = () => {
    if (currentSceneIndex < currentScenes.length - 1) {
      setCurrentSceneIndex(currentSceneIndex + 1);
    }
  };

  const handlePrevScene = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex(currentSceneIndex - 1);
    }
  };

  const handleSelectScene = (index: number) => {
    setCurrentSceneIndex(index);
  };

  const handleChangeSpeed = (rate: number) => {
    const updated = { ...mixSettings, speechRate: rate };
    setMixSettings(updated);
    audioEngine.updateSettings(updated);
  };

  const handleUpdateMixSettings = (newSettings: Partial<AudioMixSettings>) => {
    const updated = { ...mixSettings, ...newSettings };
    setMixSettings(updated);
    audioEngine.updateSettings(updated);
  };

  const handlePlayEpisodeDirectly = async (ep: Episode) => {
    if (!hasEpisodeScript(ep.id)) return;
    if (!canAccessEpisode(ep)) {
      setPaywallEpisode(ep);
      return;
    }
    setIsLoadingTransition(true);
    setCurrentEpisodeId(ep.id);
    setCurrentSceneIndex(0);
    setActiveLineId(null);
    setCurrentLine(null);
    audioEngine.initContext();
    audioEngine.stopEpisode();
    setIsPlaying(false);
    setPlayerMode(ep.videoUrl ? 'video' : 'audio');

    try {
      const data = await loadEpisodeData(ep.id);
      setEpisodeData(data);
    } finally {
      setIsLoadingTransition(false);
      setActiveTab('player');
      if (!ep.videoUrl) {
        setTimeout(() => {
          setIsPlaying(true);
        }, 150);
      }
    }
  };

  const handleOpenScript = async (ep: Episode) => {
    if (!hasEpisodeScript(ep.id)) return;
    if (!canAccessEpisode(ep)) {
      setPaywallEpisode(ep);
      return;
    }
    setIsLoadingTransition(true);
    setCurrentEpisodeId(ep.id);
    try {
      const data = await loadEpisodeData(ep.id);
      setEpisodeData(data);
    } finally {
      setIsLoadingTransition(false);
      setActiveTab('script');
    }
  };

  const handleOpenQuiz = async (ep: Episode) => {
    if (!hasEpisodeScript(ep.id)) return;
    setIsLoadingTransition(true);
    setCurrentEpisodeId(ep.id);
    try {
      const data = await loadEpisodeData(ep.id);
      setEpisodeData(data);
    } finally {
      setIsLoadingTransition(false);
      setActiveTab('quiz');
    }
  };

  // Bedtime countdown
  useEffect(() => {
    if (bedtimeMinutesLeft === null) return;
    if (bedtimeMinutesLeft <= 0) {
      audioEngine.stopEpisode();
      setIsPlaying(false);
      setBedtimeMinutesLeft(null);
      return;
    }

    const interval = setInterval(() => {
      setBedtimeMinutesLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : null));
    }, 60000);

    return () => clearInterval(interval);
  }, [bedtimeMinutesLeft]);

  const showFloatingPlayer =
    isPlaying && Boolean(currentScene) && !['player', 'script', 'quiz', 'soundboard'].includes(activeTab);

  const showChaiChat = [
    'landing',
    'dashboard',
    'catalog',
    'seasons',
    'characters',
    'heroes',
    'favorites',
    'profile',
    'parents',
    'thankyou',
    'affiliates',
  ].includes(activeTab);

  const isLandingPage = activeTab === 'landing';
  const isSalesPage = ['landing', 'labkids-sales', 'labkids-en'].includes(activeTab);
  const isLightSalesPage = ['labkids-sales', 'labkids-en'].includes(activeTab);
  const isFullBleed = isSalesPage || activeTab === 'dashboard';
  const rootThemeClass = isLandingPage
    ? 'bg-[#0E2921] text-[#1C1917]'
    : isLightSalesPage
      ? 'bg-white text-slate-800'
      : 'bg-ink text-text pb-20 lg:pb-0';

  return (
    <IconContext.Provider value={{ weight: 'duotone' }}>
      <div className={`min-h-screen ${rootThemeClass} flex flex-col selection:bg-coral selection:text-white font-sans antialiased`}>
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenMixer={() => setIsMixerOpen(true)}
        onOpenBedtime={() => setIsBedtimeOpen(true)}
        onOpenAuth={(mode = 'login') => {
          setAuthModalMode(mode);
          setIsAuthModalOpen(true);
        }}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
        onOpenColoring={() => setIsColoringModalOpen(true)}
        onLogout={() => {
          void signOut();
        }}
        currentUser={currentUser}
        bedtimeActive={bedtimeMinutesLeft !== null}
        favoritesCount={favorites.length}
      />

      {/* Main Content Viewport */}
      <main className={`flex-1 w-full ${isFullBleed ? 'p-0 max-w-none' : 'max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 pt-24 pb-12'}`}>
        
        {/* 1. DASHBOARD PRINCIPAL */}
        {activeTab === 'dashboard' && (
          <DashboardView
            onPlayEpisode={handlePlayEpisodeDirectly}
            onOpenEpisodeDetails={(ep) => setSelectedEpisodeModal(ep)}
            onOpenScript={handleOpenScript}
            onOpenQuiz={handleOpenQuiz}
            onOpenSeason={(s) => setSelectedSeasonModal(s)}
            onOpenCharacter={(c) => setSelectedCharacterModal(c)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            listeningProgress={listeningProgress}
          />
        )}

        {/* 2. CATÁLOGO COMPLETO DE HISTÓRIAS */}
        {activeTab === 'catalog' && (
          <div className="space-y-10">
            <div className="border-b border-line pb-6 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-amber">
                  Catálogo completo
                </p>
                <h1 className="text-2xl sm:text-4xl font-extrabold font-brand text-text tracking-tight">
                  A Bíblia em Áudio e Vídeo
                </h1>
                <p className="text-sm text-muted max-w-2xl">
                  Explore as cinco temporadas por trilhos ou navegue por todos os {ALL_EPISODES.length} episódios disponíveis.
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-[var(--radius-card)] bg-surface border border-line text-text font-bold text-xs">
                {ALL_EPISODES.length} episódios
              </span>
            </div>

            {BIBLE_SEASONS.map((season) => (
              <Rail
                key={season.id}
                padded={false}
                title={cleanLabel(season.title)}
                subtitle={season.subtitle}
                action={
                  <button
                    type="button"
                    onClick={() => setSelectedSeasonModal(season)}
                    className="text-xs font-bold text-amber hover:text-text transition-colors cursor-pointer"
                  >
                    Ver temporada
                  </button>
                }
              >
                {season.episodes.map((ep) => (
                  <PosterCard
                    key={ep.id}
                    episode={ep}
                    aspect={season.id === 's5' ? '2:3' : '16:9'}
                    isFavorite={favorites.includes(ep.id)}
                    onOpen={(e) => setSelectedEpisodeModal(e)}
                    onPlay={handlePlayEpisodeDirectly}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </Rail>
            ))}

            <section className="space-y-4 pt-4 border-t border-line">
              <h2 className="text-xl sm:text-2xl font-extrabold font-brand text-text">
                Todos os episódios
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {ALL_EPISODES.map((ep) => (
                  <PosterCard
                    key={`all-${ep.id}`}
                    episode={ep}
                    aspect="2:3"
                    className="w-full"
                    isFavorite={favorites.includes(ep.id)}
                    onOpen={(e) => setSelectedEpisodeModal(e)}
                    onPlay={handlePlayEpisodeDirectly}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 3. EXPLORE AS TEMPORADAS */}
        {activeTab === 'seasons' && (
          <div className="space-y-8">
            <div className="border-b border-line pb-6 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-amber">
                5 Temporadas
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-text font-brand tracking-tight">
                Temporadas da Bíblia em Áudio
              </h1>
              <p className="text-sm text-muted max-w-3xl leading-relaxed">
                Do jardim do Éden até a Roma Imperial e a galeria dos Heróis da Fé. Escolha uma temporada para ver todos os episódios.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {BIBLE_SEASONS.map((season) => (
                <SeasonCard
                  key={season.id}
                  season={season}
                  onSelectSeason={(s) => setSelectedSeasonModal(s)}
                />
              ))}
            </div>
          </div>
        )}

        {/* 4. UNIVERSO 3D DE PERSONAGENS */}
        {activeTab === 'characters' && (
          <div className="space-y-8">
            <div className="border-b border-line pb-6 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-amber">
                  Personagens
                </p>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-text font-brand tracking-tight">
                  Personagens Bíblicos
                </h1>
                <p className="text-sm text-muted max-w-xl">
                  Selecione um personagem para ler sua história, versículo-chave e ouvir os episódios relacionados.
                </p>
              </div>

              <span className="px-3.5 py-1.5 rounded-[var(--radius-card)] bg-surface border border-line text-text font-bold text-xs">
                {CHARACTERS_DATA.length} personagens
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {CHARACTERS_DATA.map((c) => (
                <CharacterCard
                  key={c.id}
                  character={c}
                  onOpenCharacter={(char) => setSelectedCharacterModal(char)}
                />
              ))}
            </div>
          </div>
        )}

        {/* 5. DESTAQUE TEMPORADA 5 — HERÓIS DA FÉ */}
        {activeTab === 'heroes' && (
          <Suspense fallback={<LoadingScreen />}>
            <div className="space-y-8 animate-fade-in">
              <HeroesOfFaithSection
                season5={BIBLE_SEASONS.find((s) => s.id === 's5') || BIBLE_SEASONS[4]}
                onPlayEpisode={handlePlayEpisodeDirectly}
                onOpenDetails={(ep) => setSelectedEpisodeModal(ep)}
                onOpenSeason={(s) => setSelectedSeasonModal(s)}
              />
            </div>
          </Suspense>
        )}

        {/* 5.1 NOVO CANAL LAB KIDS (CIÊNCIAS & DESCOBERTAS - 30 EPISÓDIOS) */}
        {activeTab === 'labkids' && (
          <Suspense fallback={<LoadingScreen />}>
            <div className="animate-fade-in">
              <LabKidsView
                currentUser={currentUser}
                onOpenAuth={(mode = 'login') => {
                  setAuthModalMode(mode);
                  setIsAuthModalOpen(true);
                }}
                onAddXp={(amount) => {
                  setBonusXp((prev) => prev + amount);
                }}
              />
            </div>
          </Suspense>
        )}

        {/* 6. MINHA LISTA / FAVORITOS */}
        {activeTab === 'favorites' && (
          <Suspense fallback={<LoadingScreen />}>
            <FavoritesView
              favorites={favorites}
              onPlayEpisode={handlePlayEpisodeDirectly}
              onOpenDetails={(ep) => setSelectedEpisodeModal(ep)}
              onToggleFavorite={handleToggleFavorite}
              onExploreCatalog={() => setActiveTab('catalog')}
            />
          </Suspense>
        )}

        {/* 7. MEU PERFIL & CONQUISTAS */}
        {activeTab === 'profile' && (
          <Suspense fallback={<LoadingScreen />}>
            <ProfileView
              favorites={favorites}
              completedEpisodes={listeningProgress.map((p) => p.episodeId)}
              totalMinutesListened={135}
              onSelectEpisode={handlePlayEpisodeDirectly}
            />
          </Suspense>
        )}

        {/* 8. ÁREA DOS PAIS (PORTAL PARENTAL) */}
        {activeTab === 'parents' && (
          <Suspense fallback={<LoadingScreen />}>
            <ParentsPortal
              totalMinutesListened={135}
              completedEpisodesCount={18}
              favoritesCount={favorites.length}
              onOpenBedtime={() => setIsBedtimeOpen(true)}
              onOpenMixer={() => setIsMixerOpen(true)}
              onOpenAffiliates={() => setActiveTab('affiliates')}
            />
          </Suspense>
        )}

        {/* 9. PÁGINA DE VENDAS & OFERTAS (LANDING PAGE BÍBLICA) */}
        {activeTab === 'landing' && (
          <Suspense fallback={<LoadingScreen />}>
            <SalesLandingPage
              onEnterPlatform={() => setActiveTab('dashboard')}
            />
          </Suspense>
        )}

        {/* 9.0 PÁGINA DE VENDAS DEDICADA LAB KIDS (30 AULAS DE CIÊNCIA & VSL) */}
        {activeTab === 'labkids-sales' && (
          <Suspense fallback={<LoadingScreen />}>
            <LabKidsSalesPage
              onOpenAuth={(mode = 'login') => {
                setAuthModalMode(mode);
                setIsAuthModalOpen(true);
              }}
              onEnterPlatform={() => {
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              onOpenBiblicalSales={() => setActiveTab('landing')}
              onOpenEnglishVersion={() => {
                navigate('/labkids-en');
              }}
            />
          </Suspense>
        )}

        {/* 9.0.1 PÁGINA DE VENDAS OFICIAL LAB KIDS EM INGLÊS */}
        {activeTab === 'labkids-en' && (
          <Suspense fallback={<LoadingScreen />}>
            <LabKidsEnglishSalesPage
              onOpenAuth={(mode = 'login') => {
                setAuthModalMode(mode);
                setIsAuthModalOpen(true);
              }}
              onEnterPlatform={() => {
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              onOpenPortugueseVersion={() => {
                navigate('/labkids-vendas');
              }}
            />
          </Suspense>
        )}

        {/* 9.1 PÁGINA DE OBRIGADO (ACESSO IMEDIATO PÓS-COMPRA ASAAS) */}
        {activeTab === 'thankyou' && (
          <Suspense fallback={<LoadingScreen />}>
            <ThankYouPageView
              onEnterApp={() => setActiveTab('dashboard')}
              onOpenColoringStudio={() => setIsColoringModalOpen(true)}
              onOpenAuth={(mode = 'login') => {
                setAuthModalMode(mode);
                setIsAuthModalOpen(true);
              }}
              onOpenAffiliates={() => setActiveTab('affiliates')}
            />
          </Suspense>
        )}

        {/* 9.2 PROGRAMA DE AFILIADOS FUNDADORES (/afiliados) */}
        {activeTab === 'affiliates' && (
          <Suspense fallback={<LoadingScreen />}>
            <AffiliatesPageView onBackHome={() => setActiveTab('dashboard')} />
          </Suspense>
        )}

        {/* 10. PLAYER DE ÁUDIO E VÍDEO */}
        {activeTab === 'player' && (!episodeData || !currentScene ? (
          <LoadingScreen />
        ) : (
          <Suspense fallback={<LoadingScreen />}>
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text font-bold text-xs border border-line transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar ao início</span>
                </button>

                <select
                  aria-label="Selecionar episódio"
                  value={currentEpisodeId}
                  onChange={(e) => {
                    const ep = getEpisodeById(e.target.value);
                    if (ep) {
                      setCurrentEpisodeId(ep.id);
                      audioEngine.stopEpisode();
                      setIsPlaying(false);
                      setCurrentSceneIndex(0);
                      setPlayerMode(ep.videoUrl ? 'video' : 'audio');
                    }
                  }}
                  className="px-3 py-2 rounded-[var(--radius-card)] bg-surface text-text font-bold text-xs border border-line cursor-pointer"
                >
                  {ALL_EPISODES.filter((ep) => ep.isAvailable).map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      T{ep.seasonNumber} · E{ep.episodeNumber}: {ep.title}
                    </option>
                  ))}
                </select>

                {currentEpisode?.videoUrl && (
                  <div className="flex items-center gap-1 bg-surface p-1 rounded-[var(--radius-card)] border border-line">
                    <button
                      type="button"
                      onClick={() => {
                        setPlayerMode('video');
                        audioEngine.stopEpisode();
                        setIsPlaying(false);
                      }}
                      className={`px-3 py-1.5 rounded-[8px] text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        playerMode === 'video' ? 'bg-coral text-white' : 'text-muted hover:text-text'
                      }`}
                    >
                      <FilmStrip className="w-3.5 h-3.5" />
                      <span>Vídeo HD</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPlayerMode('audio');
                        setIsPlaying(true);
                      }}
                      className={`px-3 py-1.5 rounded-[8px] text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        playerMode === 'audio' ? 'bg-coral text-white' : 'text-muted hover:text-text'
                      }`}
                    >
                      <EditorialAudioWaveIcon className="w-3.5 h-3.5" />
                      <span>Audiolivro</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1 bg-surface p-1 rounded-[var(--radius-card)] border border-line">
                  <span className="text-[11px] font-bold text-muted px-2 hidden sm:inline-flex items-center gap-1">
                    <Translate className="w-3.5 h-3.5 text-amber" />
                    Idioma:
                  </span>
                  {(['pt', 'en', 'es'] as const).map((langCode) => (
                    <button
                      key={langCode}
                      type="button"
                      onClick={() => setAudioDubLang(langCode)}
                      className={`px-2.5 py-1 rounded-[8px] text-xs font-bold uppercase cursor-pointer ${
                        audioDubLang === langCode ? 'bg-amber text-ink' : 'text-muted hover:text-text'
                      }`}
                    >
                      {langCode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {currentEpisode?.illustratedBookUrl && (
                  <a
                    href={currentEpisode.illustratedBookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text text-xs font-bold border border-line flex items-center gap-1.5"
                  >
                    <StorybookOpenIcon className="w-3.5 h-3.5 text-amber" />
                    <span>Livro PDF</span>
                  </a>
                )}

                {currentEpisode?.coloringBookUrl ? (
                  <a
                    href={currentEpisode.coloringBookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text text-xs font-bold border border-line flex items-center gap-1.5"
                  >
                    <ColoringPaletteEmblem className="w-3.5 h-3.5 text-coral" />
                    <span>Colorir PDF</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsColoringModalOpen(true)}
                    className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text text-xs font-bold border border-line flex items-center gap-1.5 cursor-pointer"
                  >
                    <ColoringPaletteEmblem className="w-3.5 h-3.5 text-coral" />
                    <span>Estúdio de Pintura</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('script')}
                  className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text text-xs font-bold border border-line flex items-center gap-1.5 cursor-pointer"
                >
                  <StorybookOpenIcon className="w-3.5 h-3.5 text-amber" />
                  <span>Roteiro</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('quiz')}
                  className="px-3.5 py-2 rounded-[var(--radius-card)] bg-coral hover:bg-[#ff6d62] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>Quiz</span>
                </button>
              </div>
            </div>

            <div className="bg-surface border border-line rounded-[var(--radius-card)] p-5 sm:p-6 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="text-amber">
                  {currentEpisode?.videoUrl && playerMode === 'video' ? 'Filme HD' : 'Audiolivro'}
                </span>
                <span className="text-muted">· 6 a 12 anos · {currentMeta.biblicalText}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight font-brand">
                {currentMeta.title} — {currentMeta.subtitle}
              </h1>

              <p className="text-xs sm:text-sm text-muted max-w-3xl leading-relaxed">
                {currentEpisode?.description}
              </p>
            </div>

            {currentEpisode?.videoUrl && playerMode === 'video' ? (
              <div className="space-y-4">
                <div className="relative w-full rounded-[var(--radius-card)] overflow-hidden bg-black border border-line aspect-[16/9] min-h-[320px] flex items-center justify-center">
                  <video
                    key={currentEpisode.videoUrl}
                    src={currentEpisode.videoUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain bg-black"
                    onPlay={() => {
                      audioEngine.stopEpisode();
                      setIsPlaying(false);
                    }}
                  />
                </div>
              </div>
            ) : (
              <>
                <CinematicSceneView
                  scene={currentScene}
                  currentLine={currentLine}
                  isPlaying={isPlaying}
                  isPauseActive={isPauseActive}
                  onSelectScene={handleSelectScene}
                />

                <AudioPlayerControls
                  audioUrl={
                    ALL_EPISODES.find((e) => e.id === currentEpisodeId)?.audioUrls?.[audioDubLang] ||
                    ALL_EPISODES.find((e) => e.id === currentEpisodeId)?.fullAudioUrl
                  }
                  isPlaying={isPlaying}
                  currentScene={currentScene}
                  allScenes={currentScenes}
                  currentSceneIndex={currentSceneIndex}
                  speechRate={mixSettings.speechRate}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onRestart={() => setIsPlaying(true)}
                  onNextScene={() => {}}
                  onPrevScene={() => {}}
                  onSelectScene={() => {}}
                  onOpenMixer={() => setIsMixerOpen(true)}
                  onOpenBedtime={() => setIsBedtimeOpen(true)}
                  onChangeSpeed={handleChangeSpeed}
                />
              </>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-surface border border-line rounded-[var(--radius-card)] p-5 flex items-start gap-3.5">
                <Heart className="w-5 h-5 text-coral shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-bold text-text text-sm font-brand">Lição central</h2>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    {currentMeta.moralLesson}
                  </p>
                </div>
              </div>

              <div className="bg-surface border border-line rounded-[var(--radius-card)] p-5 flex items-start gap-3.5">
                <ParentalShieldEmblem className="w-5 h-5 text-amber shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-bold text-text text-sm font-brand">Adequado para crianças</h2>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    Narração cuidadosa, ambientação equilibrada e fidelidade ao texto bíblico.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-surface border border-line rounded-[var(--radius-card)] p-6">
              <h2 className="text-base font-bold text-text mb-3.5 font-brand">
                Cenas de {currentMeta.title}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {currentScenes.map((scene, idx) => {
                  const isCurrent = idx === currentSceneIndex;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => handleSelectScene(idx)}
                      className={`p-3 rounded-[var(--radius-card)] border text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-coral text-white border-coral font-bold'
                          : 'bg-raised border-line text-text hover:border-amber/60'
                      }`}
                    >
                      <div className={`flex items-center justify-between text-[10px] font-bold mb-1 ${isCurrent ? 'text-white/90' : 'text-muted'}`}>
                        <span>Cena {scene.sceneNumber}</span>
                        {scene.biblicalDay && <span>{scene.biblicalDay}</span>}
                      </div>
                      <div className="font-bold text-xs line-clamp-1 font-brand">
                        {scene.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          </Suspense>
        ))}

        {/* 11. TELEPROMPTER DE ROTEIRO */}
        {activeTab === 'script' && (!episodeData || !currentScene ? (
          <LoadingScreen />
        ) : (
          <Suspense fallback={<LoadingScreen />}>
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-brand text-text">
                  Roteiro — {currentMeta.title}
                </h1>
                <button
                  type="button"
                  onClick={() => setActiveTab('player')}
                  className="px-4 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text font-bold text-xs border border-line flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar ao player</span>
                </button>
              </div>
              <ScriptTeleprompter
                scenes={currentScenes}
                currentSceneId={currentScene.id}
                activeLineId={activeLineId}
                onSelectScene={handleSelectScene}
              />
            </div>
          </Suspense>
        ))}

        {/* 12. SOUNDBOARD DE EFEITOS FOLEY */}
        {activeTab === 'soundboard' && (
          <Suspense fallback={<LoadingScreen />}>
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-brand text-text">
                  Mesa de Efeitos Sonoros
                </h1>
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  className="px-4 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text font-bold text-xs border border-line flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar ao início</span>
                </button>
              </div>
              <SoundBoardConsole />
            </div>
          </Suspense>
        )}

        {/* 13. QUIZ BÍBLICO INTERATIVO */}
        {activeTab === 'quiz' && (!episodeData ? (
          <LoadingScreen />
        ) : (
          <Suspense fallback={<LoadingScreen />}>
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-brand text-text">
                  Quiz — {currentEpisode?.title || currentMeta?.title}
                </h1>
                <button
                  type="button"
                  onClick={() => setActiveTab('player')}
                  className="px-4 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text font-bold text-xs border border-line flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar ao episódio</span>
                </button>
              </div>
              <CreationQuiz
                quizData={currentQuiz}
                episodeTitle={currentEpisode?.title || currentMeta?.title}
                episodeSubtitle={currentEpisode?.subtitle || currentMeta?.subtitle}
                episodeNumber={currentEpisode?.episodeNumber || currentMeta?.episodeNumber}
                seasonNumber={currentEpisode?.seasonNumber || currentMeta?.seasonNumber}
                biblicalVerse={currentMeta?.biblicalText}
              />
            </div>
          </Suspense>
        ))}

        {/* 14. PÁGINA 404 */}
        {activeTab === 'notfound' && (
          <Suspense fallback={<LoadingScreen />}>
            <NotFoundView
              onGoHome={() => setActiveTab('landing')}
              onGoCatalog={() => setActiveTab('dashboard')}
            />
          </Suspense>
        )}
      </main>

      {/* Floating Mini Player */}
      {showFloatingPlayer && currentScene && (
        <Suspense fallback={null}>
          <FloatingMiniPlayer
            currentEpisode={currentEpisode}
            currentScene={currentScene}
            currentSceneIndex={currentSceneIndex}
            totalScenes={currentScenes.length}
            isPlaying={isPlaying}
            onPlay={handlePlay}
            onPause={handlePause}
            onExpandPlayer={() => setActiveTab('player')}
            onNextScene={handleNextScene}
            onPrevScene={handlePrevScene}
          />
        </Suspense>
      )}

      {/* Footer */}
      {!isSalesPage && (
        <footer className="w-full bg-surface border-t border-line py-10 mt-16 text-xs text-muted select-none">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-lg">
              <p className="font-extrabold text-text font-brand text-base">
                Toon Tales Kids · A Bíblia em Áudio e Animação
              </p>
              <p className="leading-relaxed">
                Histórias bíblicas narradas para crianças de 6 a 12 anos e suas famílias, em Português, Inglês e Espanhol.
              </p>
              <p>
                Contato: <a href="mailto:alssolucoesltda@gmail.com" className="text-amber hover:underline">alssolucoesltda@gmail.com</a>
              </p>
            </div>

            <nav aria-label="Links do rodapé" className="flex flex-wrap items-center gap-4 font-semibold text-muted">
              <button type="button" onClick={() => setActiveTab('dashboard')} className="hover:text-text cursor-pointer">Início</button>
              <button type="button" onClick={() => setActiveTab('catalog')} className="hover:text-text cursor-pointer">Catálogo</button>
              <button type="button" onClick={() => setActiveTab('seasons')} className="hover:text-text cursor-pointer">Temporadas</button>
              <button type="button" onClick={() => setActiveTab('characters')} className="hover:text-text cursor-pointer">Personagens</button>
              <button type="button" onClick={() => setActiveTab('heroes')} className="hover:text-text cursor-pointer">Heróis da Fé</button>
              <button type="button" onClick={() => setActiveTab('parents')} className="hover:text-text cursor-pointer">Área dos Pais</button>
              <button type="button" onClick={() => setActiveTab('landing')} className="hover:text-text cursor-pointer">Site e Planos</button>
            </nav>
          </div>
        </footer>
      )}

      {/* Global Modals & Overlays */}
      <Suspense fallback={null}>
        {selectedEpisodeModal && (
          <EpisodeModal
            episode={selectedEpisodeModal}
            onClose={() => setSelectedEpisodeModal(null)}
            onPlayEpisode={handlePlayEpisodeDirectly}
            onOpenScript={handleOpenScript}
            onOpenQuiz={handleOpenQuiz}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectEpisode={(ep) => setSelectedEpisodeModal(ep)}
          />
        )}

        {selectedCharacterModal && (
          <CharacterModal
            character={selectedCharacterModal}
            onClose={() => setSelectedCharacterModal(null)}
            onPlayEpisode={handlePlayEpisodeDirectly}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {selectedSeasonModal && (
          <SeasonModal
            season={selectedSeasonModal}
            onClose={() => setSelectedSeasonModal(null)}
            onPlayEpisode={handlePlayEpisodeDirectly}
            onOpenEpisodeDetails={(ep) => setSelectedEpisodeModal(ep)}
          />
        )}

        {isSearchOpen && (
          <SmartSearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectEpisode={handlePlayEpisodeDirectly}
            onSelectCharacter={(c) => setSelectedCharacterModal(c)}
            onSelectSeason={(s) => setSelectedSeasonModal(s)}
          />
        )}

        {isMixerOpen && (
          <AudioMixerModal
            isOpen={isMixerOpen}
            settings={mixSettings}
            onClose={() => setIsMixerOpen(false)}
            onUpdateSettings={handleUpdateMixSettings}
          />
        )}

        {isBedtimeOpen && (
          <BedtimeModeModal
            isOpen={isBedtimeOpen}
            onClose={() => setIsBedtimeOpen(false)}
            onTimerSet={(minutes) => setBedtimeMinutesLeft(minutes)}
            activeMinutesLeft={bedtimeMinutesLeft}
            onCancelTimer={() => setBedtimeMinutesLeft(null)}
          />
        )}

        {isColoringModalOpen && (
          <ColoringStudioModal
            isOpen={isColoringModalOpen}
            onClose={() => setIsColoringModalOpen(false)}
          />
        )}

        {isAuthModalOpen && (
          <AuthModal
            isOpen={isAuthModalOpen}
            initialMode={authModalMode}
            onClose={() => setIsAuthModalOpen(false)}
            onSuccessAuth={(user) => {
              if (user.role === 'admin') {
                setIsAdminModalOpen(true);
              }
            }}
          />
        )}

        {isAdminModalOpen && currentUser?.role === 'admin' && (
          <AdminDashboardModal
            isOpen={isAdminModalOpen}
            onClose={() => setIsAdminModalOpen(false)}
            onLogoutAdmin={() => {
              void signOut();
              setIsAdminModalOpen(false);
            }}
          />
        )}

        {isPaywallCheckoutOpen && (
          <CheckoutLeadModal
            isOpen={isPaywallCheckoutOpen}
            planId="familiar_mensal"
            onClose={() => setIsPaywallCheckoutOpen(false)}
            onSuccessAccess={() => {
              setIsPaywallCheckoutOpen(false);
              setActiveTab('dashboard');
            }}
          />
        )}
      </Suspense>

      {/* Freemium Paywall Modal */}
      {paywallEpisode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Conteúdo exclusivo para assinantes"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#091C16]/85 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-3xl bg-[#FAF5EC] border border-[#E4DAC8] p-6 sm:p-8 text-center text-[#1C1917] shadow-2xl space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F2542D]/15 text-[#F2542D] flex items-center justify-center">
              <LockKey className="w-7 h-7" weight="duotone" />
            </div>
            <div className="space-y-2">
              <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
                Libere todos os 41 episódios
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                O episódio <strong>{paywallEpisode.title}</strong> faz parte da assinatura Toon Tales Kids.
                Você pode ouvir o Episódio 1 (A Criação) grátis ou assinar para liberar toda a plataforma.
              </p>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setPaywallEpisode(null);
                  setIsPaywallCheckoutOpen(true);
                }}
                className="w-full py-3.5 px-5 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Assinar e liberar todos os 41 episódios
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaywallEpisode(null);
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="w-full py-3 px-5 rounded-full bg-[#0E2921] hover:bg-[#173d31] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Já sou assinante — Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaywallEpisode(null);
                  const freeEp = getEpisodeById('t1e1');
                  if (freeEp) void handlePlayEpisodeDirectly(freeEp);
                }}
                className="w-full py-2.5 px-5 rounded-full border border-[#E4DAC8] bg-[#F1E9DC] hover:bg-[#E4DAC8] text-[#1C1917] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" weight="fill" />
                <span>Ouvir Episódio 1 grátis (A Criação)</span>
              </button>
              <button
                type="button"
                onClick={() => setPaywallEpisode(null)}
                className="w-full py-1.5 text-xs font-semibold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                Voltar ao catálogo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Flutuante — Agente Chai */}
      {showChaiChat && (
        <Suspense fallback={null}>
          <ChaiSiteChat
            isLandingPage={isLandingPage}
            hasFloatingMiniPlayer={showFloatingPlayer}
          />
        </Suspense>
      )}

      {/* Loading Transition Overlay */}
      {isLoadingTransition && <LoadingScreen />}
      </div>
    </IconContext.Provider>
  );
}
