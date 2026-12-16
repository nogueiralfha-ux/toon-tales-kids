import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  Search,
  Heart,
  Moon,
  Sliders,
  Shield,
  BookOpen,
  Users,
  Home,
  Layers,
  ChevronDown,
  LogIn,
  LogOut,
  Crown,
  Palette,
  UserCheck,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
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
              ? 'bg-[#09090D]/92 backdrop-blur-md border-b border-white/[0.06]'
              : 'bg-gradient-to-b from-[#09090D]/90 via-[#09090D]/45 to-transparent'
          }`}
        >
          <div className="px-4 sm:px-8 lg:px-14 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-5 xl:gap-8 min-w-0">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
              >
                <img
                  src="/pwa-icon-192.png"
                  alt="Toon Tales Kids"
                  width={32}
                  height={32}
                  className="w-8 h-8 rounded-[6px] object-cover"
                />
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-white font-brand leading-none">
                  Toon Tales <span className="text-coral">Kids</span>
                </span>
              </a>

              <nav aria-label="Navegação da oferta" className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-sm whitespace-nowrap">
                <a href="#catalogo" className="text-white/70 hover:text-white font-medium transition-colors whitespace-nowrap">
                  Catálogo
                </a>
                <a href="#incluso" className="text-white/70 hover:text-white font-medium transition-colors whitespace-nowrap">
                  {t('nav_includes', 'O que inclui')}
                </a>
                <a href="#personagens" className="text-white/70 hover:text-white font-medium transition-colors whitespace-nowrap">
                  {t('nav_characters', 'Personagens')}
                </a>
                <a href="#planos" className="text-white/70 hover:text-white font-medium transition-colors whitespace-nowrap">
                  {t('nav_pricing', 'Planos')}
                </a>
                <a href="#faq" className="text-white/70 hover:text-white font-medium transition-colors whitespace-nowrap">
                  {t('nav_faq', 'Dúvidas')}
                </a>
              </nav>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 whitespace-nowrap">
              <div className="hidden sm:block shrink-0">
                <LanguageSelector variant="pill" />
              </div>

              <button
                type="button"
                onClick={() => setIsInstallModalOpen(true)}
                aria-label={t('nav_install_app', 'Instalar app')}
                className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-full hover:bg-white/10 text-white/80 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Smartphone className="w-3.5 h-3.5 text-amber shrink-0" />
                <span>{t('nav_install_app', 'Instalar app')}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('labkids-sales')}
                className="hidden xl:inline-flex items-center gap-1.5 h-9 px-3 rounded-full hover:bg-white/10 text-white/80 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber shrink-0" />
                <span>LabKids</span>
              </button>

              {isAdmin && onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full hover:bg-white/10 text-amber text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('nav_admin', 'Admin')}</span>
                </button>
              )}

              {currentUser ? (
                <button
                  type="button"
                  onClick={() => onSelectTab('dashboard')}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[var(--radius-card)] bg-white/12 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserCheck className="w-3.5 h-3.5 text-amber shrink-0" />
                  <span>{t('nav_enter_app', 'Entrar na plataforma')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-card)] hover:bg-white/10 text-white/85 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{t('nav_login', 'Entrar')}</span>
                </button>
              )}

              <a
                href="#planos"
                className="inline-flex items-center h-9 px-4 rounded-[var(--radius-card)] bg-white hover:bg-white/90 text-[#09090D] font-extrabold text-xs tracking-wide transition-colors whitespace-nowrap shrink-0"
              >
                {t('nav_subscribe', 'Assinar')}
              </a>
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
    { tab: 'dashboard', label: t('nav_home', 'Início'), href: '/' },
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
            ? 'bg-[#09090D]/92 backdrop-blur-md border-b border-white/[0.06]'
            : 'bg-gradient-to-b from-[#09090D]/90 via-[#09090D]/45 to-transparent'
        }`}
      >
        <div className="px-4 sm:px-8 lg:px-14 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8 min-w-0">
            <a
              href="/"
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
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-white font-brand leading-none">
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
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={onOpenBedtime}
              aria-label={bedtimeActive ? 'Modo dormir ativo' : 'Modo hora de dormir'}
              className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center transition-colors cursor-pointer ${
                bedtimeActive
                  ? 'bg-amber text-[#09090D]'
                  : 'hover:bg-white/10 text-white/80 hover:text-white'
              }`}
            >
              <Moon className="w-[18px] h-[18px]" />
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
                <ChevronDown className="w-3.5 h-3.5 text-white/70" />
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
                      <Crown className="w-4 h-4" />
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
                      <Heart className="w-4 h-4 text-coral" />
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
                    <Shield className="w-4 h-4 text-amber" />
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
                      <Palette className="w-4 h-4 text-muted" />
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
                    <Sliders className="w-4 h-4 text-muted" />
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
                    <Smartphone className="w-4 h-4 text-muted" />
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
                    <User className="w-4 h-4 text-muted" />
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
                    <Shield className="w-4 h-4 text-muted" />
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
                        <LogOut className="w-4 h-4" />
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
                        <LogIn className="w-4 h-4" />
                        <span>Entrar na Conta</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Barra inferior mobile */}
        <nav
          aria-label="Navegação móvel"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#09090D]/95 backdrop-blur-md border-t border-white/[0.08] px-2 py-2 flex items-center justify-around"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('dashboard');
            }}
            className={`flex flex-col items-center gap-1 text-[11px] font-semibold px-3 py-1 ${
              activeTab === 'dashboard' ? 'text-white' : 'text-white/55'
            }`}
          >
            <Home className={`w-5 h-5 ${activeTab === 'dashboard' ? 'text-coral' : ''}`} />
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
            <BookOpen className={`w-5 h-5 ${activeTab === 'catalog' ? 'text-coral' : ''}`} />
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
            <Layers className={`w-5 h-5 ${activeTab === 'seasons' ? 'text-coral' : ''}`} />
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
            <Users className={`w-5 h-5 ${activeTab === 'characters' ? 'text-coral' : ''}`} />
            <span>Personagens</span>
          </a>
        </nav>
      </header>

      <Suspense fallback={null}>
        {isInstallModalOpen && (
          <InstallAppModal isOpen={isInstallModalOpen} onClose={() => setIsInstallModalOpen(false)} />
        )}
      </Suspense>
    </>
  );
};
