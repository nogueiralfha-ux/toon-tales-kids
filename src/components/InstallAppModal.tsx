import React, { useEffect, useState } from 'react';
import { DownloadSimple, DeviceMobile, ShareNetwork, PlusSquare, DotsThreeVertical, X, CheckCircle, Sparkle } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

declare global {
  interface Window {
    __deferredPwaPrompt?: any;
  }
}

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  const [activeTab, setActiveTab] = useState<'android' | 'ios'>(isIOS ? 'ios' : 'android');
  const [canNativeInstall, setCanNativeInstall] = useState<boolean>(
    typeof window !== 'undefined' && Boolean(window.__deferredPwaPrompt)
  );
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const checkPrompt = () => setCanNativeInstall(Boolean(window.__deferredPwaPrompt));
    const onInstalled = () => {
      setInstalled(true);
      window.__deferredPwaPrompt = null;
      setCanNativeInstall(false);
    };
    window.addEventListener('pwa-prompt-ready', checkPrompt);
    window.addEventListener('appinstalled', onInstalled);
    checkPrompt();
    return () => {
      window.removeEventListener('pwa-prompt-ready', checkPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleNativeInstall = async () => {
    const promptEvent = window.__deferredPwaPrompt;
    if (!promptEvent) return;
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice?.outcome === 'accepted') {
      setInstalled(true);
      window.__deferredPwaPrompt = null;
      setCanNativeInstall(false);
    }
  };

  if (!isOpen) return null;

  const labels = {
    pt: {
      badge: 'APP OFICIAL NO CELULAR',
      title: 'Instale o Toon Tales Kids',
      subtitle: 'Deixe o ícone na tela inicial do celular igual à Netflix, em tela cheia e sem barra de navegador!',
      oneTap: '📲 Instalar App Agora (1 Toque)',
      installed: '✅ Aplicativo Instalado na Tela Inicial!',
      tabAndroid: '🤖 Android / Chrome',
      tabIos: '🍎 iPhone / iPad (Safari)',
      androidSteps: [
        'Abra o site no navegador Google Chrome do celular.',
        'Toque nos 3 pontinhos (⋮) no canto superior direito.',
        'Toque em "Instalar aplicativo" ou "Adicionar à tela inicial" e confirme!'
      ],
      iosSteps: [
        'Abra este site usando o navegador Safari no seu iPhone ou iPad.',
        'Toque no ícone de Compartilhar (quadrado com seta para cima ⬆️) na barra inferior.',
        'Role para baixo e toque em "Adicionar à Tela de Início" (➕) e depois em "Adicionar"!'
      ],
      close: 'Entendi, Fechar'
    },
    en: {
      badge: 'OFFICIAL MOBILE APP',
      title: 'Install Toon Tales Kids',
      subtitle: 'Add the Netflix-style app icon to your phone home screen for full-screen cinema mode!',
      oneTap: '📲 Install App Now (1 Tap)',
      installed: '✅ App Installed on Home Screen!',
      tabAndroid: '🤖 Android / Chrome',
      tabIos: '🍎 iPhone / iPad (Safari)',
      androidSteps: [
        'Open the platform in Google Chrome on your phone.',
        'Tap the 3 dots menu (⋮) in the top-right corner.',
        'Tap "Install app" or "Add to Home screen" and confirm!'
      ],
      iosSteps: [
        'Open this page in the Safari browser on your iPhone or iPad.',
        'Tap the Share button (square with upward arrow ⬆️) at the bottom bar.',
        'Scroll down, tap "Add to Home Screen" (➕), then tap "Add"!'
      ],
      close: 'Got it, Close'
    },
    es: {
      badge: 'APP OFICIAL EN EL CELULAR',
      title: 'Instala Toon Tales Kids',
      subtitle: '¡Deja el ícono en la pantalla de inicio de tu celular estilo Netflix, en pantalla completa!',
      oneTap: '📲 Instalar App Ahora (1 Toque)',
      installed: '✅ ¡Aplicación Instalada en tu Pantalla!',
      tabAndroid: '🤖 Android / Chrome',
      tabIos: '🍎 iPhone / iPad (Safari)',
      androidSteps: [
        'Abre la plataforma en Google Chrome en tu celular.',
        'Toca los 3 puntos (⋮) en la esquina superior derecha.',
        '¡Toca "Instalar aplicación" o "Agregar a la pantalla principal" y confirma!'
      ],
      iosSteps: [
        'Abre esta página en el navegador Safari de tu iPhone o iPad.',
        'Toca el botón Compartir (cuadrado con flecha hacia arriba ⬆️) en la barra inferior.',
        '¡Desliza hacia abajo, toca "Agregar a Inicio" (➕) y luego "Agregar"!'
      ],
      close: 'Entendido, Cerrar'
    }
  }[language];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          className="relative z-10 w-full max-w-md rounded-[32px] bg-slate-900 border-2 border-amber-400/80 p-6 sm:p-7 text-white shadow-2xl space-y-5"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>

          {/* App Icon Preview Estilo Netflix */}
          <div className="flex flex-col items-center text-center space-y-3 pt-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-wider">
              <Sparkle className="w-3.5 h-3.5" />
              <span>{labels.badge}</span>
            </div>

            <div className="relative group">
              <div className="absolute -inset-2 rounded-[28px] bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 opacity-50 blur-lg" />
              <div className="relative flex flex-col items-center">
                <img
                  src="/pwa-icon-512.png"
                  alt="Toon Tales App Icon"
                  className="w-24 h-24 rounded-[22px] shadow-2xl border-2 border-amber-300/60 object-cover"
                />
                <span className="mt-1.5 text-xs font-bold text-slate-200 tracking-tight">Toon Tales</span>
              </div>
            </div>

            <h3 className="text-2xl font-black font-brand text-white">{labels.title}</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{labels.subtitle}</p>
          </div>

          {/* Native 1-Tap Install Button when supported */}
          {installed ? (
            <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-center font-bold text-sm flex items-center justify-center gap-2">
              <CheckCircle className="w-5 h-5" />
              <span>{labels.installed}</span>
            </div>
          ) : canNativeInstall ? (
            <button
              onClick={handleNativeInstall}
              className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black font-brand text-sm uppercase tracking-wider shadow-xl shadow-orange-500/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <DownloadSimple className="w-5 h-5" />
              <span>{labels.oneTap}</span>
            </button>
          ) : null}

          {/* Tabs Android / iOS */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950/80 border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('android')}
                className={`py-2 px-3 rounded-xl text-xs font-black transition-all ${
                  activeTab === 'android'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {labels.tabAndroid}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ios')}
                className={`py-2 px-3 rounded-xl text-xs font-black transition-all ${
                  activeTab === 'ios'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {labels.tabIos}
              </button>
            </div>

            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
              {(activeTab === 'android' ? labels.androidSteps : labels.iosSteps).map((step, index) => (
                <div key={index} className="flex items-start gap-3 text-xs sm:text-sm text-slate-200">
                  <span className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <p className="leading-relaxed">{step}</p>
                </div>
              ))}

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-center gap-4 text-[11px] text-amber-300/90 font-semibold">
                {activeTab === 'android' ? (
                  <span className="flex items-center gap-1">
                    <DotsThreeVertical className="w-3.5 h-3.5" /> Menu Chrome → Instalar App
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <ShareNetwork className="w-3.5 h-3.5" /> Compartilhar → <PlusSquare className="w-3.5 h-3.5" /> Tela de Início
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-colors"
          >
            {labels.close}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
