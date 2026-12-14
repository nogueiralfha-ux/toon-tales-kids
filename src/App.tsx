import React, { useState, useEffect } from 'react';
import { CREATION_SCENES, EPISODE_META, CREATION_QUIZ } from './data/creationScript';
import { ADAO_EVA_SCENES, EPISODE_META_2, ADAO_EVA_QUIZ } from './data/adaoEvaScript';
import { NOE_SCENES, EPISODE_META_3, NOE_QUIZ } from './data/noeScript';
import { BABEL_SCENES, EPISODE_META_4, BABEL_QUIZ } from './data/babelScript';
import { ABRAAO_SCENES, EPISODE_META_5, ABRAAO_QUIZ } from './data/abraaoScript';
import { JOSE_SCENES, EPISODE_META_T2E1, JOSE_QUIZ } from './data/joseScript';
import { MOISES_SCENES, EPISODE_META_T2E2, MOISES_QUIZ } from './data/moisesScript';
import { MAR_VERMELHO_SCENES, EPISODE_META_T2E3, MAR_VERMELHO_QUIZ } from './data/marVermelhoScript';
import { JOSUE_SCENES, EPISODE_META_T2E4, JOSUE_QUIZ } from './data/josueScript';
import { DAVI_GOLIAS_SCENES, EPISODE_META_T2E5, DAVI_GOLIAS_QUIZ } from './data/daviGoliasScript';
import { JESUS_NASCIMENTO_SCENES, EPISODE_META_T3E1, JESUS_NASCIMENTO_QUIZ } from './data/jesusNascimentoScript';
import { JESUS_TEMPLO_SCENES, EPISODE_META_T3E2, JESUS_TEMPLO_QUIZ } from './data/jesusTemploScript';
import { JESUS_BATISMO_SCENES, EPISODE_META_T3E3, JESUS_BATISMO_QUIZ } from './data/jesusBatismoScript';
import { OS_DISCIPULOS_SCENES, EPISODE_META_T3E4, OS_DISCIPULOS_QUIZ } from './data/osDiscipulosScript';
import { OS_MILAGRES_SCENES, EPISODE_META_T3E5, OS_MILAGRES_QUIZ } from './data/osMilagresScript';
import { AS_PARABOLAS_SCENES, EPISODE_META_T3E6, AS_PARABOLAS_QUIZ } from './data/asParabolasScript';
import { A_TEMPESTADE_NO_MAR_SCENES, EPISODE_META_T3E7, A_TEMPESTADE_NO_MAR_QUIZ } from './data/aTempestadeNoMarScript';
import { A_MULTIPLICACAO_SCENES, EPISODE_META_T3E8, A_MULTIPLICACAO_QUIZ } from './data/aMultiplicacaoScript';
import { A_RESSURREICAO_SCENES, EPISODE_META_T3E9, A_RESSURREICAO_QUIZ } from './data/aRessurreicaoScript';
import { PENTECOSTES_SCENES, EPISODE_META_T4E1, PENTECOSTES_QUIZ } from './data/pentecostesScript';
import { PEDRO_SCENES, EPISODE_META_T4E2, PEDRO_QUIZ } from './data/pedroScript';
import { ESTEVAO_SCENES, EPISODE_META_T4E3, ESTEVAO_QUIZ } from './data/estevaoScript';
import { PAULO_SCENES, EPISODE_META_T4E4, PAULO_QUIZ } from './data/pauloScript';
import { PAULO_SILAS_SCENES, EPISODE_META_T4E5, PAULO_SILAS_QUIZ } from './data/pauloSilasScript';
import { PAULO_ROMA_SCENES, EPISODE_META_T4E6, PAULO_ROMA_QUIZ } from './data/pauloRomaScript';
import { TEMPESTADE_SCENES, EPISODE_META_T4E7, TEMPESTADE_QUIZ } from './data/tempestadeScript';
import { ROMA_SCENES, EPISODE_META_T4E10, ROMA_QUIZ } from './data/romaScript';
import { MALTA_SCENES, EPISODE_META_T4E9, MALTA_QUIZ } from './data/maltaScript';
import { NAUFRAGIO_SCENES, EPISODE_META_T4E8, NAUFRAGIO_QUIZ } from './data/naufragioScript';
import { SEASON5_OPENING_SCENES, EPISODE_META_T5E0, SEASON5_INTRO_QUIZ } from './data/season5Opening';
import { ENOCH_SCENES, EPISODE_META_T5E1, ENOCH_QUIZ } from './data/enochScript';
import { audioEngine } from './services/audioEngine';
import { AudioMixSettings, ScriptLine, Scene, QuizQuestion } from './types';
import { Navbar, NavTab } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { SeasonCard } from './components/SeasonCard';
import { CharacterCard } from './components/CharacterCard';
import { HeroesOfFaithSection } from './components/HeroesOfFaithSection';
import { FavoritesView } from './components/FavoritesView';
import { ProfileView } from './components/ProfileView';
import { ParentsPortal } from './components/ParentsPortal';
import { LabKidsView } from './components/LabKidsView';
import { LabKidsSalesPage } from './components/LabKidsSalesPage';
import { LabKidsEnglishSalesPage } from './components/LabKidsEnglishSalesPage';
import { SalesLandingPage } from './components/SalesLandingPage';
import { ThankYouPageView } from './components/ThankYouPageView';
import { ColoringStudioModal } from './components/ColoringStudioModal';
import { AuthModal } from './components/AuthModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { authService, UserAccount } from './services/authService';
import { EpisodeModal } from './components/EpisodeModal';
import { CharacterModal } from './components/CharacterModal';
import { SeasonModal } from './components/SeasonModal';
import { SmartSearchModal } from './components/SmartSearchModal';
import { FloatingMiniPlayer } from './components/FloatingMiniPlayer';
import { LoadingScreen } from './components/LoadingScreen';
import { CinematicSceneView } from './components/CinematicSceneView';
import { AudioPlayerControls } from './components/AudioPlayerControls';
import { ScriptTeleprompter } from './components/ScriptTeleprompter';
import { SoundBoardConsole } from './components/SoundBoardConsole';
import { CreationQuiz } from './components/CreationQuiz';
import { AudioMixerModal } from './components/AudioMixerModal';
import { BedtimeModeModal } from './components/BedtimeModeModal';
import { useLanguage } from './contexts/LanguageContext';
import { Language } from './i18n/translations';
import { BIBLE_SEASONS, ALL_EPISODES, Episode, Season, getEpisodeById } from './data/catalog';
import { CHARACTERS_DATA, BiblicalCharacter } from './data/charactersData';
import { CATEGORIES_DATA } from './data/categoriesData';
import { ListeningProgressItem } from './components/ContinueListening';
import { Rail } from './components/ui/Rail';
import { PosterCard } from './components/ui/PosterCard';
import { cleanLabel } from './components/ui/label';
import { NotFoundView } from './components/NotFoundView';
import { Heart, BookOpen, ShieldCheck, Star, ArrowLeft, Headphones, Palette, Film, Languages } from 'lucide-react';

interface EpisodeData {
  scenes: Scene[];
  meta: any;
  quiz: QuizQuestion[];
}

const EPISODE_REGISTRY: Record<string, EpisodeData> = {
  t1e1: { scenes: CREATION_SCENES, meta: EPISODE_META, quiz: CREATION_QUIZ },
  t1e2: { scenes: ADAO_EVA_SCENES, meta: EPISODE_META_2, quiz: ADAO_EVA_QUIZ },
  t1e3: { scenes: NOE_SCENES, meta: EPISODE_META_3, quiz: NOE_QUIZ },
  t1e4: { scenes: BABEL_SCENES, meta: EPISODE_META_4, quiz: BABEL_QUIZ },
  t1e5: { scenes: ABRAAO_SCENES, meta: EPISODE_META_5, quiz: ABRAAO_QUIZ },
  t2e1: { scenes: JOSE_SCENES, meta: EPISODE_META_T2E1, quiz: JOSE_QUIZ },
  t2e2: { scenes: MOISES_SCENES, meta: EPISODE_META_T2E2, quiz: MOISES_QUIZ },
  t2e3: { scenes: MAR_VERMELHO_SCENES, meta: EPISODE_META_T2E3, quiz: MAR_VERMELHO_QUIZ },
  t2e4: { scenes: JOSUE_SCENES, meta: EPISODE_META_T2E4, quiz: JOSUE_QUIZ },
  t2e5: { scenes: DAVI_GOLIAS_SCENES, meta: EPISODE_META_T2E5, quiz: DAVI_GOLIAS_QUIZ },
  t3e1: { scenes: JESUS_NASCIMENTO_SCENES, meta: EPISODE_META_T3E1, quiz: JESUS_NASCIMENTO_QUIZ },
  t3e2: { scenes: JESUS_TEMPLO_SCENES, meta: EPISODE_META_T3E2, quiz: JESUS_TEMPLO_QUIZ },
  t3e3: { scenes: JESUS_BATISMO_SCENES, meta: EPISODE_META_T3E3, quiz: JESUS_BATISMO_QUIZ },
  t3e4: { scenes: OS_DISCIPULOS_SCENES, meta: EPISODE_META_T3E4, quiz: OS_DISCIPULOS_QUIZ },
  t3e5: { scenes: OS_MILAGRES_SCENES, meta: EPISODE_META_T3E5, quiz: OS_MILAGRES_QUIZ },
  t3e6: { scenes: AS_PARABOLAS_SCENES, meta: EPISODE_META_T3E6, quiz: AS_PARABOLAS_QUIZ },
  t3e7: { scenes: A_TEMPESTADE_NO_MAR_SCENES, meta: EPISODE_META_T3E7, quiz: A_TEMPESTADE_NO_MAR_QUIZ },
  t3e8: { scenes: A_MULTIPLICACAO_SCENES, meta: EPISODE_META_T3E8, quiz: A_MULTIPLICACAO_QUIZ },
  t3e9: { scenes: A_RESSURREICAO_SCENES, meta: EPISODE_META_T3E9, quiz: A_RESSURREICAO_QUIZ },
  t4e1: { scenes: PENTECOSTES_SCENES, meta: EPISODE_META_T4E1, quiz: PENTECOSTES_QUIZ },
  t4e2: { scenes: PEDRO_SCENES, meta: EPISODE_META_T4E2, quiz: PEDRO_QUIZ },
  t4e3: { scenes: ESTEVAO_SCENES, meta: EPISODE_META_T4E3, quiz: ESTEVAO_QUIZ },
  t4e4: { scenes: PAULO_SCENES, meta: EPISODE_META_T4E4, quiz: PAULO_QUIZ },
  t4e5: { scenes: PAULO_SILAS_SCENES, meta: EPISODE_META_T4E5, quiz: PAULO_SILAS_QUIZ },
  t4e6: { scenes: PAULO_ROMA_SCENES, meta: EPISODE_META_T4E6, quiz: PAULO_ROMA_QUIZ },
  t4e7: { scenes: TEMPESTADE_SCENES, meta: EPISODE_META_T4E7, quiz: TEMPESTADE_QUIZ },
  t4e8: { scenes: NAUFRAGIO_SCENES, meta: EPISODE_META_T4E8, quiz: NAUFRAGIO_QUIZ },
  t4e9: { scenes: MALTA_SCENES, meta: EPISODE_META_T4E9, quiz: MALTA_QUIZ },
  t4e10: { scenes: ROMA_SCENES, meta: EPISODE_META_T4E10, quiz: ROMA_QUIZ },
  t5e0: { scenes: SEASON5_OPENING_SCENES, meta: EPISODE_META_T5E0, quiz: SEASON5_INTRO_QUIZ },
  t5e1: { scenes: ENOCH_SCENES, meta: EPISODE_META_T5E1, quiz: ENOCH_QUIZ },
};

export default function App() {
  // Navigation: Default directly to Sales Landing Page for all public visitors & Meta/Facebook ads traffic
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      const search = window.location.search.toLowerCase();
      const hash = window.location.hash.toLowerCase();

      if (
        path.includes('obrigado') ||
        path.includes('thank-you') ||
        search.includes('status=approved') ||
        search.includes('obrigado') ||
        search.includes('sucesso') ||
        hash.includes('obrigado')
      ) {
        return 'thankyou';
      }

      if (
        path.includes('labkids-en') ||
        path.includes('labkids-ingles') ||
        path.includes('labkids-english') ||
        search.includes('lang=en') ||
        search.includes('tab=labkids-en') ||
        hash.includes('labkids-en') ||
        hash.includes('labkids-ingles')
      ) {
        return 'labkids-en';
      }

      if (
        path.includes('labkids-vendas') ||
        path.includes('labkids-sales') ||
        hash.includes('labkids-vendas') ||
        hash.includes('labkids-sales') ||
        hash.includes('oferta-labkids')
      ) {
        return 'labkids-sales';
      }

      if (
        path.includes('app') ||
        path.includes('dashboard') ||
        path.includes('plataforma') ||
        hash.includes('app') ||
        hash.includes('dashboard') ||
        hash.includes('plataforma') ||
        search.includes('app=true')
      ) {
        return 'dashboard';
      }
    }
    // Default is always the app for free access
    return 'dashboard';
  });

  // URL route detection for hash / navigation changes
  useEffect(() => {
    const handleLocationChange = () => {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname.toLowerCase();
        const search = window.location.search.toLowerCase();
        const hash = window.location.hash.toLowerCase();

        if (
          path.includes('obrigado') ||
          path.includes('thank-you') ||
          search.includes('status=approved') ||
          search.includes('obrigado') ||
          search.includes('sucesso') ||
          hash.includes('obrigado')
        ) {
          setActiveTab('thankyou');
        } else if (
          hash.includes('labkids-sales') ||
          hash.includes('labkids-vendas') ||
          path.includes('labkids-vendas') ||
          path.includes('labkids-sales')
        ) {
          setActiveTab('labkids-sales');
        } else if (
          path.includes('labkids-en') ||
          path.includes('labkids-ingles') ||
          path.includes('labkids-english') ||
          search.includes('lang=en') ||
          search.includes('tab=labkids-en') ||
          hash.includes('labkids-en') ||
          hash.includes('labkids-ingles')
        ) {
          setActiveTab('labkids-en');
        } else if (
          hash.includes('oferta-labkids') ||
          hash.includes('oferta')
        ) {
          setActiveTab((prev) => (prev === 'labkids-en' ? 'labkids-en' : 'labkids-sales'));
        } else if (
          path.includes('labkids') ||
          hash.includes('labkids')
        ) {
          setActiveTab('labkids');
        } else if (
          path.includes('app') ||
          path.includes('dashboard') ||
          path.includes('plataforma') ||
          hash.includes('app') ||
          hash.includes('dashboard') ||
          hash.includes('plataforma') ||
          search.includes('app=true')
        ) {
          setActiveTab('dashboard');
        } else if (
          path.includes('vendas') ||
          hash.includes('vendas') ||
          hash.includes('planos')
        ) {
          setActiveTab('landing');
        } else if (
          path === '/' ||
          hash === ''
        ) {
          setActiveTab('dashboard');
        }
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Currently loaded audio episode (Default: Episódio 1 - A Criação)
  const { language, t } = useLanguage();
  const [currentEpisodeId, setCurrentEpisodeId] = useState<string>('t1e1');
  const [playerMode, setPlayerMode] = useState<'video' | 'audio'>('video');
  const [audioDubLang, setAudioDubLang] = useState<Language>(language);

  useEffect(() => {
    setAudioDubLang(language);
  }, [language]);
  const selectedEpisodeData = EPISODE_REGISTRY[currentEpisodeId] || EPISODE_REGISTRY['t1e1'];
  const currentScenes = selectedEpisodeData.scenes;
  const currentMeta = selectedEpisodeData.meta;
  const currentQuiz = selectedEpisodeData.quiz;
  const currentEpisode = getEpisodeById(currentEpisodeId) || ALL_EPISODES[0];


  // Playback state
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [activeLineId, setActiveLineId] = useState<string | null>(null);
  const [currentLine, setCurrentLine] = useState<ScriptLine | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPauseActive, setIsPauseActive] = useState<boolean>(false);

  // Modals & Popups
  const [isMixerOpen, setIsMixerOpen] = useState<boolean>(false);
  const [isBedtimeOpen, setIsBedtimeOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isColoringModalOpen, setIsColoringModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => authService.getCurrentUser());
  const [selectedEpisodeModal, setSelectedEpisodeModal] = useState<Episode | null>(null);
  const [selectedCharacterModal, setSelectedCharacterModal] = useState<BiblicalCharacter | null>(null);
  const [selectedSeasonModal, setSelectedSeasonModal] = useState<Season | null>(null);
  const [isLoadingTransition, setIsLoadingTransition] = useState<boolean>(false);
  const [bonusXp, setBonusXp] = useState<number>(0);

  // Route Guard: Block access if not a paid subscriber (except admin)
  // [REMOVED] - Access is now free for all users
  useEffect(() => {
    // Free access enabled
  }, [activeTab, currentUser]);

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

  const handlePlayEpisodeDirectly = (ep: Episode) => {
    const targetData = EPISODE_REGISTRY[ep.id];
    if (targetData) {
      setIsLoadingTransition(true);
      setCurrentEpisodeId(ep.id);
      setCurrentSceneIndex(0);
      setActiveLineId(null);
      setCurrentLine(null);
      audioEngine.initContext();
      audioEngine.stopEpisode();
      setIsPlaying(false);

      if (ep.videoUrl) {
        setPlayerMode('video');
      } else {
        setPlayerMode('audio');
      }

      setTimeout(() => {
        setIsLoadingTransition(false);
        setActiveTab('player');
        // Start playback with slight delay for audio context if not video
        if (!ep.videoUrl) {
          setTimeout(() => {
            setIsPlaying(true);
          }, 300);
        }
      }, 500);
    }
  };

  const handleOpenScript = (ep: Episode) => {
    if (EPISODE_REGISTRY[ep.id]) {
      setCurrentEpisodeId(ep.id);
      setActiveTab('script');
    }
  };

  const handleOpenQuiz = (ep: Episode) => {
    if (EPISODE_REGISTRY[ep.id]) {
      setCurrentEpisodeId(ep.id);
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

  const showFloatingPlayer = isPlaying && !['player', 'script', 'quiz', 'soundboard'].includes(activeTab);

  const isSalesPage = ['landing', 'labkids-sales', 'labkids-en'].includes(activeTab);

  return (
    <div className={`min-h-screen ${isSalesPage ? 'bg-white text-slate-800' : 'bg-ink text-text pb-20 lg:pb-0'} flex flex-col selection:bg-coral selection:text-white font-sans antialiased`}>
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
          authService.logout();
          setCurrentUser(null);
        }}
        currentUser={currentUser}
        bedtimeActive={bedtimeMinutesLeft !== null}
        favoritesCount={favorites.length}
      />

      {/* Main Content Viewport */}
      <main className={`flex-1 w-full ${isSalesPage ? 'p-0 max-w-none' : 'max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8'}`}>
        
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
          <div className="space-y-8 animate-fade-in">
            <HeroesOfFaithSection
              season5={BIBLE_SEASONS.find((s) => s.id === 's5') || BIBLE_SEASONS[4]}
              onPlayEpisode={handlePlayEpisodeDirectly}
              onOpenDetails={(ep) => setSelectedEpisodeModal(ep)}
              onOpenSeason={(s) => setSelectedSeasonModal(s)}
            />
          </div>
        )}

        {/* 5.1 NOVO CANAL LAB KIDS (CIÊNCIAS & DESCOBERTAS - 30 EPISÓDIOS) */}
        {activeTab === 'labkids' && (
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
        )}

        {/* 6. MINHA LISTA / FAVORITOS */}
        {activeTab === 'favorites' && (
          <FavoritesView
            favorites={favorites}
            onPlayEpisode={handlePlayEpisodeDirectly}
            onOpenDetails={(ep) => setSelectedEpisodeModal(ep)}
            onToggleFavorite={handleToggleFavorite}
            onExploreCatalog={() => setActiveTab('catalog')}
          />
        )}

        {/* 7. MEU PERFIL & CONQUISTAS */}
        {activeTab === 'profile' && (
          <ProfileView
            favorites={favorites}
            completedEpisodes={listeningProgress.map((p) => p.episodeId)}
            totalMinutesListened={135}
            onSelectEpisode={handlePlayEpisodeDirectly}
          />
        )}

        {/* 8. ÁREA DOS PAIS (PORTAL PARENTAL) */}
        {activeTab === 'parents' && (
          <ParentsPortal
            totalMinutesListened={135}
            completedEpisodesCount={18}
            favoritesCount={favorites.length}
            onOpenBedtime={() => setIsBedtimeOpen(true)}
            onOpenMixer={() => setIsMixerOpen(true)}
          />
        )}

        {/* 9. PÁGINA DE VENDAS & OFERTAS (LANDING PAGE BÍBLICA) */}
        {activeTab === 'landing' && (
          <SalesLandingPage
            onEnterPlatform={() => setActiveTab('dashboard')}
          />
        )}

        {/* 9.0 PÁGINA DE VENDAS DEDICADA LAB KIDS (30 AULAS DE CIÊNCIA & VSL) */}
        {activeTab === 'labkids-sales' && (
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
              if (typeof window !== 'undefined') {
                window.history.pushState(null, '', window.location.pathname + '?lang=en#offer');
              }
              setActiveTab('labkids-en');
            }}
          />
        )}

        {/* 9.0.1 PÁGINA DE VENDAS OFICIAL LAB KIDS EM INGLÊS (HOTMART GLOBAL) */}
        {activeTab === 'labkids-en' && (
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
              if (typeof window !== 'undefined') {
                window.history.pushState(null, '', window.location.pathname + '#labkids-sales');
              }
              setActiveTab('labkids-sales');
            }}
          />
        )}

        {/* 9.1 PÁGINA DE OBRIGADO (ACESSO IMEDIATO PÓS-COMPRA HOTMART) */}
        {activeTab === 'thankyou' && (
          <ThankYouPageView
            onEnterApp={() => setActiveTab('dashboard')}
            onOpenColoringStudio={() => setIsColoringModalOpen(true)}
          />
        )}

        {/* 10. PLAYER DE ÁUDIO E VÍDEO */}
        {activeTab === 'player' && (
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
                      <Film className="w-3.5 h-3.5" />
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
                      <Headphones className="w-3.5 h-3.5" />
                      <span>Audiolivro</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1 bg-surface p-1 rounded-[var(--radius-card)] border border-line">
                  <span className="text-[11px] font-bold text-muted px-2 hidden sm:inline-flex items-center gap-1">
                    <Languages className="w-3.5 h-3.5 text-amber" />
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
                    <BookOpen className="w-3.5 h-3.5 text-amber" />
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
                    <Palette className="w-3.5 h-3.5 text-coral" />
                    <span>Colorir PDF</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsColoringModalOpen(true)}
                    className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text text-xs font-bold border border-line flex items-center gap-1.5 cursor-pointer"
                  >
                    <Palette className="w-3.5 h-3.5 text-coral" />
                    <span>Estúdio de Pintura</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('script')}
                  className="px-3.5 py-2 rounded-[var(--radius-card)] bg-surface hover:bg-raised text-text text-xs font-bold border border-line flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber" />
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
                <ShieldCheck className="w-5 h-5 text-amber shrink-0 mt-0.5" />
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
        )}

        {/* 11. TELEPROMPTER DE ROTEIRO */}
        {activeTab === 'script' && (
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
        )}

        {/* 12. SOUNDBOARD DE EFEITOS FOLEY */}
        {activeTab === 'soundboard' && (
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
        )}

        {/* 13. QUIZ BÍBLICO INTERATIVO */}
        {activeTab === 'quiz' && (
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
        )}

        {/* 14. PÁGINA 404 */}
        {activeTab === 'notfound' && (
          <NotFoundView
            onGoHome={() => setActiveTab('dashboard')}
            onGoCatalog={() => setActiveTab('catalog')}
          />
        )}
      </main>

      {/* Floating Mini Player */}
      {showFloatingPlayer && (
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
              <button type="button" onClick={() => setActiveTab('landing')} className="hover:text-text cursor-pointer">Planos</button>
            </nav>
          </div>
        </footer>
      )}

      {/* Global Modals & Overlays */}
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

      <CharacterModal
        character={selectedCharacterModal}
        onClose={() => setSelectedCharacterModal(null)}
        onPlayEpisode={handlePlayEpisodeDirectly}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
      />

      <SeasonModal
        season={selectedSeasonModal}
        onClose={() => setSelectedSeasonModal(null)}
        onPlayEpisode={handlePlayEpisodeDirectly}
        onOpenEpisodeDetails={(ep) => setSelectedEpisodeModal(ep)}
      />

      <SmartSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectEpisode={handlePlayEpisodeDirectly}
        onSelectCharacter={(c) => setSelectedCharacterModal(c)}
        onSelectSeason={(s) => setSelectedSeasonModal(s)}
      />

      <AudioMixerModal
        isOpen={isMixerOpen}
        settings={mixSettings}
        onClose={() => setIsMixerOpen(false)}
        onUpdateSettings={handleUpdateMixSettings}
      />

      <BedtimeModeModal
        isOpen={isBedtimeOpen}
        onClose={() => setIsBedtimeOpen(false)}
        onTimerSet={(minutes) => setBedtimeMinutesLeft(minutes)}
        activeMinutesLeft={bedtimeMinutesLeft}
        onCancelTimer={() => setBedtimeMinutesLeft(null)}
      />

      <ColoringStudioModal
        isOpen={isColoringModalOpen}
        onClose={() => setIsColoringModalOpen(false)}
      />

      {/* Auth Modal (Login / Registro) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccessAuth={(user) => {
          setCurrentUser(user);
          if (user.role === 'admin' || user.email.toLowerCase() === 'nogueiralfha@gmail.com') {
            setIsAdminModalOpen(true);
          }
        }}
      />

      {/* Admin Dashboard Modal (Master Admin) */}
      <AdminDashboardModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onLogoutAdmin={() => {
          authService.logout();
          setCurrentUser(null);
          setIsAdminModalOpen(false);
        }}
      />

      {/* Loading Transition Overlay */}
      {isLoadingTransition && <LoadingScreen />}
    </div>
  );
}
