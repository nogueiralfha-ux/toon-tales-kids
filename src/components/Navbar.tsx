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
        <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-40 select-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-3 group shrink-0"
            >
              <img
                src="/pwa-icon-192.png"
                alt="Toon Tales Kids"
                width={44}
                height={44}
                className="w-11 h-11 rounded-[var(--radius-card)] object-cover"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 uppercase font-brand leading-none">
                    TOON TALES <span className="text-coral">KIDS</span>
                  </span>
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold uppercase">
                    {t('brand_subtitle', 'A Bíblia em Áudio')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-semibold hidden md:block">
                  {t('brand_tagline', 'Histórias bíblicas em áudio e animação para crianças')}
                </p>
              </div>
            </a>

            <nav aria-label="Navegação da oferta" className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-600">
              <a href="#beneficios" className="hover:text-coral transition-colors">
                {t('nav_benefits', 'Benefícios')}
              </a>
              <a href="#personagens" className="hover:text-coral transition-colors">
                {t('nav_characters', 'Personagens 3D')}
              </a>
              <a href="#incluso" className="hover:text-coral transition-colors">
                {t('nav_includes', 'O que Inclui')}
              </a>
              <a href="#depoimentos" className="hover:text-coral transition-colors">
                {t('nav_testimonials', 'Depoimentos')}
              </a>
              <a href="#planos" className="hover:text-coral transition-colors font-extrabold">
                {t('nav_pricing', 'Planos & Preços')}
              </a>
              <a href="#faq" className="hover:text-coral transition-colors">
                {t('nav_faq', 'Dúvidas')}
              </a>
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <LanguageSelector variant="pill" />

              <button
                type="button"
                onClick={() => setIsInstallModalOpen(true)}
                className="px-3 py-2 rounded-[var(--radius-card)] bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-amber" />
                <span className="hidden sm:inline">{t('nav_install_app', 'Instalar app')}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('labkids-sales')}
                className="hidden md:flex px-3.5 py-2 rounded-[var(--radius-card)] bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber" />
                <span>Oferta LabKids</span>
              </button>

              {isAdmin && onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-3 py-2 rounded-[var(--radius-card)] bg-slate-900 text-amber font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span className="hidden sm:inline">{t('nav_admin', 'Painel Admin')}</span>
                </button>
              )}

              {currentUser ? (
                <button
                  type="button"
                  onClick={() => onSelectTab('dashboard')}
                  className="px-4 py-2 rounded-[var(--radius-card)] bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{t('nav_enter_app', 'Entrar no App')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-4 py-2 rounded-[var(--radius-card)] bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t('nav_login', 'Entrar')}</span>
                </button>
              )}

              <a
                href="#planos"
                className="px-5 py-2 rounded-[var(--radius-card)] bg-coral hover:bg-[#ff6258] text-white font-bold text-xs uppercase tracking-wider transition-colors"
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
