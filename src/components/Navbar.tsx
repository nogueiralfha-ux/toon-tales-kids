import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  MagnifyingGlass,
  Heart,
  Faders,
  UsersThree,
  HouseLine,
  Stack,
  CaretDown,
  SignIn,
  SignOut,
  DeviceMobile,
  UserCircle,
} from '@phosphor-icons/react';
import {
  BedtimeMoonEmblem,
  ColoringPaletteEmblem,
  FounderCrownEmblem,
  ParentalShieldEmblem,
  StorybookOpenIcon,
} from './icons/BrandIcons';
import { UserAccount } from '../services/authService';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
const InstallAppModal = lazy(() =>
  import('./InstallAppModal').then((m) => ({ default: m.InstallAppModal }))
);

export type NavTab =
  | 'dashboard'
  | 'catalog'
  | 'seasons'
  | 'characters'
  | 'heroes'
  | 'labkids'
  | 'labkids-sales'
  | 'labkids-en'
  | 'favorites'
  | 'profile'
  | 'parents'
  | 'landing'
  | 'player'
  | 'script'
  | 'soundboard'
  | 'quiz'
  | 'thankyou'
  | 'notfound';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSearch: () => void;
  onOpenMixer: () => void;
  onOpenBedtime: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onOpenAdmin?: () => void;
  onOpenColoring?: () => void;
  onLogout?: () => void;
  currentUser?: UserAccount | null;
  bedtimeActive?: boolean;
  favoritesCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenSearch,
  onOpenMixer,
  onOpenBedtime,
  onOpenAuth,
  onOpenAdmin,
  onOpenColoring,
  onLogout,
  currentUser,
  bedtimeActive = false,
  favoritesCount = 0,
}) => {
  const { t } = useLanguage();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isAdmin =
    currentUser?.role === 'admin' ||
    currentUser?.email?.toLowerCase() === 'nogueiralfha@gmail.com';

  if (activeTab === 'labkids-sales' || activeTab === 'labkids-en') {
    return null;
  }

  if (activeTab === 'landing') {
    return (
      <>
        <header
          className={`fixed top-0 inset-x-0 z-40 select-none transition-all duration-300 ${
            scrolled
              ? 'bg-[#091C16]/96 backdrop-blur-md border-b border-white/[0.08] shadow-[0_8px_28px_rgba(0,0,0,0.32)]'
              : 'bg-transparent border-b border-transparent'
          }`}
        >
          <div className="max-w-[1360px] mx-auto px-3 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center gap-2 shrink-0 whitespace-nowrap transition-opacity duration-300 ${
                scrolled ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none sm:opacity-0'
              }`}
              aria-hidden={!scrolled}
              tabIndex={scrolled ? 0 : -1}
            >
              <span className="text-sm sm:text-xl font-black tracking-[-0.04em] text-[#FAF5EC] font-wordmark uppercase leading-none">
                TOON TALES
              </span>
            </a>

            <nav
              aria-label="Navegação da página"
              className={`hidden lg:flex items-center gap-5 text-xs font-bold text-[#FAF5EC]/80 tracking-tight transition-opacity duration-300 whitespace-nowrap ${
                scrolled ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
              aria-hidden={!scrolled}
            >
              <a href="#ouca" className="hover:text-white transition-colors">
                O App & Prévia
              </a>
              <a href="#depoimentos" className="hover:text-white transition-colors">
                Avaliações
              </a>
              <a href="#planos" className="hover:text-white transition-colors">
                Planos
              </a>
              <a href="#faq" className="hover:text-white transition-colors">
                Dúvidas
              </a>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 whitespace-nowrap ml-auto">
              <div className="hidden sm:block shrink-0">
                <LanguageSelector variant="pill" />
              </div>

              {isAdmin && onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-black/25 hover:bg-white/15 text-[#D4942A] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <FounderCrownEmblem className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('nav_admin', 'Admin')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onSelectTab('dashboard')}
                className={`inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-full text-[11px] sm:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  scrolled
                    ? 'border border-white/20 bg-white/5 hover:bg-white/15 text-[#FAF5EC]'
                    : 'bg-[#091C16]/55 hover:bg-[#091C16]/80 backdrop-blur-sm border border-white/25 text-[#FAF5EC]'
                }`}
              >
                <span className="sm:hidden">{scrolled ? 'App' : 'Abrir o App'}</span>
                <span className="hidden sm:inline">Abrir o App</span>
              </button>

              {!currentUser && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  aria-label="Entrar na conta"
                  className={`inline-flex items-center gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    scrolled
                      ? 'text-[#FAF5EC]/80 hover:text-white hover:bg-white/10'
                      : 'bg-[#091C16]/45 hover:bg-[#091C16]/75 backdrop-blur-sm text-[#FAF5EC]/90 hover:text-white'
                  }`}
                >
                  <SignIn className="w-3.5 h-3.5 shrink-0" weight="bold" />
                  <span className="hidden sm:inline">Entrar</span>
                </button>
              )}

              {scrolled && (
                <a
                  href="#planos"
                  className="inline-flex items-center h-8 sm:h-9 px-3 sm:px-5 rounded-full bg-[#F2542D] hover:bg-[#D9421E] text-white font-bold text-[11px] sm:text-xs tracking-wide shadow-[0_6px_18px_rgba(242,84,45,0.35)] transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="sm:hidden">Assinar</span>
                  <span className="hidden sm:inline">Assinar agora</span>
                </a>
              )}
            </div>
          </div>
        </header>
        <Suspense fallback={null}>
          {isInstallModalOpen && (
            <InstallAppModal isOpen={isInstallModalOpen} onClose={() => setIsInstallModalOpen(false)} />
          )}
        </Suspense>
      </>
    );
  }

  const navItems: Array<{ tab: NavTab; label: string; href: string }> = [
    { tab: 'dashboard', label: t('nav_home', 'Início'), href: '/app' },
    { tab: 'catalog', label: t('nav_catalog', 'Catálogo'), href: '/catalogo' },
    { tab: 'seasons', label: t('nav_seasons', 'Temporadas'), href: '/temporadas' },
    { tab: 'characters', label: t('nav_characters', 'Personagens'), href: '/personagens' },
    { tab: 'labkids', label: 'LabKids', href: '/labkids' },
  ];

  const userInitial = (currentUser?.name?.trim()[0] || 'C').toUpperCase();

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 select-none transition-all duration-300 ${
          scrolled
            ? 'bg-[#081813]/92 backdrop-blur-md border-b border-white/[0.08]'
            : 'bg-gradient-to-b from-[#081813]/90 via-[#081813]/45 to-transparent'
        }`}
      >
        <div className="px-4 sm:px-8 lg:px-14 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8 min-w-0">
            <a
              href="/app"
              onClick={(e) => {
                e.preventDefault();
                onSelectTab('dashboard');
              }}
              className="flex items-center gap-2.5 shrink-0"
            >
              <img
                src="/pwa-icon-192.png"
                alt="Toon Tales Kids"
                width={32}
                height={32}
                className="w-8 h-8 rounded-[6px] object-cover"
              />
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-white font-wordmark leading-none">
                Toon Tales <span className="text-coral">Kids</span>
              </span>
            </a>

            <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-5">
              {navItems.map((item) => {
                const active = activeTab === item.tab;
                return (
                  <a
                    key={item.tab}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectTab(item.tab);
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`relative py-1 text-sm transition-colors ${
                      active
                        ? 'text-white font-bold'
                        : 'text-white/65 hover:text-white font-medium'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-coral rounded-full" />
                    )}
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Ações leves sem caixas cinzas com bordas */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden sm:block">
              <LanguageSelector variant="pill" />
            </div>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Buscar histórias e personagens"
              className="w-9 h-9 rounded-full hover:bg-white/10 text-white/85 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <MagnifyingGlass className="w-[18px] h-[18px]" weight="bold" />
            </button>

            <button
              type="button"
              onClick={onOpenBedtime}
              aria-label={bedtimeActive ? 'Modo dormir ativo' : 'Modo hora de dormir'}
              className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center transition-colors cursor-pointer ${
                bedtimeActive
                  ? 'bg-amber text-[#081813]'
                  : 'hover:bg-white/10 text-white/80 hover:text-white'
              }`}
            >
              <BedtimeMoonEmblem className="w-[18px] h-[18px]" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileOpen((v) => !v)}
                aria-expanded={isProfileOpen}
                aria-label="Menu do perfil"
                className="flex items-center gap-1.5 h-9 pl-1.5 pr-2 rounded-full hover:bg-white/10 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-coral text-white flex items-center justify-center text-xs font-extrabold">
                  {userInitial}
                </span>
                <CaretDown className="w-3.5 h-3.5 text-white/70" weight="bold" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-[var(--radius-card)] bg-surface border border-white/10 p-2 shadow-2xl z-50 space-y-1">
                  {isAdmin && onOpenAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAdmin();
                        setIsProfileOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-bold text-amber flex items-center gap-2.5 cursor-pointer"
                    >
                      <FounderCrownEmblem className="w-4 h-4" />
                      <span>Painel Admin</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('favorites');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-semibold text-text flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-coral" weight="duotone" />
                      <span>Minha Lista</span>
                    </span>
                    {favoritesCount > 0 && (
                      <span className="text-[11px] font-bold text-muted">{favoritesCount}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('heroes');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-semibold text-text flex items-center gap-2.5 cursor-pointer"
                  >
                    <FounderCrownEmblem className="w-4 h-4 text-amber" />
                    <span>Heróis da Fé</span>
                  </button>

                  {onOpenColoring && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenColoring();
                        setIsProfileOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-semibold text-text flex items-center gap-2.5 cursor-pointer"
                    >
                      <ColoringPaletteEmblem className="w-4 h-4 text-muted" />
                      <span>Estúdio de Pintura</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onOpenMixer();
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-semibold text-text flex items-center gap-2.5 cursor-pointer"
                  >
                    <Faders className="w-4 h-4 text-muted" weight="duotone" />
                    <span>Mesa de Mixagem</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsInstallModalOpen(true);
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-semibold text-text flex items-center gap-2.5 cursor-pointer"
                  >
                    <DeviceMobile className="w-4 h-4 text-muted" weight="duotone" />
                    <span>{t('nav_install_app', 'Instalar app')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('profile');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-semibold text-text flex items-center gap-2.5 cursor-pointer"
                  >
                    <UserCircle className="w-4 h-4 text-muted" weight="duotone" />
                    <span>Meu Perfil</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('parents');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-semibold text-text flex items-center gap-2.5 cursor-pointer"
                  >
                    <ParentalShieldEmblem className="w-4 h-4 text-muted" />
                    <span>Área dos Pais</span>
                  </button>

                  <div className="border-t border-white/10 pt-1 mt-1">
                    {currentUser && onLogout ? (
                      <button
                        type="button"
                        onClick={() => {
                          onLogout();
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-white/10 text-xs font-semibold text-coral flex items-center gap-2.5 cursor-pointer"
                      >
                        <SignOut className="w-4 h-4" weight="bold" />
                        <span>Sair da Conta</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenAuth('login');
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-[6px] bg-coral/15 hover:bg-coral/25 text-xs font-bold text-coral flex items-center gap-2.5 cursor-pointer"
                      >
                        <SignIn className="w-4 h-4" weight="bold" />
                        <span>Entrar na Conta</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Barra inferior mobile (fora de <header> para nao ficar presa pelo backdrop-blur) */}
      <nav
        aria-label="Navegação móvel"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#081813]/96 backdrop-blur-md border-t border-white/[0.08] px-2 py-2 flex items-center justify-around"
      >
          <a
            href="/app"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('dashboard');
            }}
            className={`flex flex-col items-center gap-1 text-[11px] font-semibold px-3 py-1 ${
              activeTab === 'dashboard' ? 'text-white' : 'text-white/55'
            }`}
          >
            <HouseLine
              className={`w-5 h-5 ${activeTab === 'dashboard' ? 'text-coral' : ''}`}
              weight={activeTab === 'dashboard' ? 'duotone' : 'regular'}
            />
            <span>Início</span>
          </a>

          <a
            href="/catalogo"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('catalog');
            }}
            className={`flex flex-col items-center gap-1 text-[11px] font-semibold px-3 py-1 ${
              activeTab === 'catalog' ? 'text-white' : 'text-white/55'
            }`}
          >
            <StorybookOpenIcon className={`w-5 h-5 ${activeTab === 'catalog' ? 'text-coral' : ''}`} />
            <span>Catálogo</span>
          </a>

          <a
            href="/temporadas"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('seasons');
            }}
            className={`flex flex-col items-center gap-1 text-[11px] font-semibold px-3 py-1 ${
              activeTab === 'seasons' ? 'text-white' : 'text-white/55'
            }`}
          >
            <Stack
              className={`w-5 h-5 ${activeTab === 'seasons' ? 'text-coral' : ''}`}
              weight={activeTab === 'seasons' ? 'duotone' : 'regular'}
            />
            <span>Temporadas</span>
          </a>

          <a
            href="/personagens"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('characters');
            }}
            className={`flex flex-col items-center gap-1 text-[11px] font-semibold px-3 py-1 ${
              activeTab === 'characters' ? 'text-white' : 'text-white/55'
            }`}
          >
            <UsersThree
              className={`w-5 h-5 ${activeTab === 'characters' ? 'text-coral' : ''}`}
              weight={activeTab === 'characters' ? 'duotone' : 'regular'}
            />
            <span>Personagens</span>
          </a>
        </nav>

      <Suspense fallback={null}>
        {isInstallModalOpen && (
          <InstallAppModal isOpen={isInstallModalOpen} onClose={() => setIsInstallModalOpen(false)} />
        )}
      </Suspense>
    </>
  );
};
