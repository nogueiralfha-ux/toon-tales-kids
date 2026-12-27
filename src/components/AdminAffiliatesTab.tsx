import React, { useEffect, useState, useCallback } from 'react';
import {
  ArrowsClockwise,
  CheckCircle,
  Copy,
  WhatsappLogo,
  WarningCircle,
  Clock,
  UsersThree,
  CurrencyDollar,
  PauseCircle,
  PlayCircle,
} from '@phosphor-icons/react';
import { FounderCrownEmblem } from './icons/BrandIcons';
import { supabase } from '../lib/supabaseClient';

interface AdminAffiliateItem {
  id: string;
  code: string;
  name: string;
  email: string;
  whatsapp: string;
  pixKey: string;
  founderSlot: number | null;
  tier: string;
  status: 'active' | 'paused';
  createdAt: string;
  referralUrl: string;
  referralsCount: number;
  pendingD15: number;
  available: number;
  paid: number;
}

interface AdminCommissionItem {
  id: string;
  affiliateId: string;
  affiliateCode: string;
  asaasPaymentId: string;
  buyerEmail: string;
  planId: string;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'pending_d15' | 'available' | 'paid' | 'reversed';
  availableAt: string;
  paidAt: string | null;
  createdAt: string;
}

interface Day3QueueItem {
  name: string;
  email: string;
  plan: string;
  daysSincePurchase: number;
  purchasedAt: string;
  whatsappText: string;
}

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export const AdminAffiliatesTab: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [migrationPending, setMigrationPending] = useState<boolean>(false);
  const [founderCount, setFounderCount] = useState<number>(0);
  const [founderLimit, setFounderLimit] = useState<number>(50);
  const [affiliates, setAffiliates] = useState<AdminAffiliateItem[]>([]);
  const [commissions, setCommissions] = useState<AdminCommissionItem[]>([]);
  const [day3Queue, setDay3Queue] = useState<Day3QueueItem[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const getBearerToken = async (): Promise<string | null> => {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  };

  const loadAdminAffiliates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getBearerToken();
      if (!token) {
        setError('Sessão Supabase não encontrada. Faça login novamente como Administrador.');
        setLoading(false);
        return;
      }
      const res = await fetch('/api/affiliates?action=admin', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || `Falha ao carregar afiliados (HTTP ${res.status}).`);
        return;
      }
      setMigrationPending(Boolean(data.migrationPending));
      setFounderCount(data.founderCount || 0);
      setFounderLimit(data.founderLimit || 50);
      setAffiliates(data.affiliates || []);
      setCommissions(data.commissions || []);
      setDay3Queue(data.day3Queue || []);
    } catch {
      setError('Erro de conexão com /api/affiliates.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminAffiliates();
  }, [loadAdminAffiliates]);

  const handleMarkPaid = async (commissionId: string) => {
    setBusyId(commissionId);
    try {
      const token = await getBearerToken();
      if (!token) return;
      const res = await fetch('/api/affiliates', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: 'mark_paid', commissionId }),
      });
      if (res.ok) await loadAdminAffiliates();
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (aff: AdminAffiliateItem) => {
    setBusyId(aff.id);
    try {
      const token = await getBearerToken();
      if (!token) return;
      const nextStatus = aff.status === 'active' ? 'paused' : 'active';
      const res = await fetch('/api/affiliates', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: 'toggle_status', affiliateId: aff.id, status: nextStatus }),
      });
      if (res.ok) await loadAdminAffiliates();
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyInvite = async (email: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 2000);
    } catch {}
  };

  const totalPendingD15 = affiliates.reduce((s, a) => s + a.pendingD15, 0);
  const totalAvailable = affiliates.reduce((s, a) => s + a.available, 0);
  const totalPaid = affiliates.reduce((s, a) => s + a.paid, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black font-brand text-amber-300 flex items-center gap-2">
            <FounderCrownEmblem className="w-5 h-5" />
            <span>Afiliados Fundadores & Fila Dia +3</span>
          </h3>
          <p className="text-xs text-slate-400">
            Vagas Fundadoras ocupadas: <strong className="text-white">{founderCount} / {founderLimit}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={loadAdminAffiliates}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowsClockwise className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      {migrationPending && (
        <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs flex items-start gap-2.5">
          <WarningCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Tabelas de afiliados pendentes no Supabase</p>
            <p className="text-amber-100/80 mt-0.5">
              Execute <code className="font-mono">supabase/migrations/20261227_affiliates.sql</code> no SQL Editor do Supabase para ativar o cadastro, comissões automáticas e repasse PIX.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs flex items-center gap-2">
          <WarningCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] text-slate-400 font-bold flex items-center gap-1">
            <UsersThree className="w-3.5 h-3.5 text-amber-400" /> Afiliados
          </span>
          <p className="text-2xl font-black text-white">{affiliates.length}</p>
        </div>
        <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] text-slate-400 font-bold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-300" /> Carência D+15
          </span>
          <p className="text-xl font-black text-amber-300">{formatBRL(totalPendingD15)}</p>
        </div>
        <div className="bg-slate-800/80 border border-emerald-500/30 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] text-emerald-300 font-bold flex items-center gap-1">
            <CurrencyDollar className="w-3.5 h-3.5" /> A Pagar PIX
          </span>
          <p className="text-xl font-black text-emerald-300">{formatBRL(totalAvailable)}</p>
        </div>
        <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-1">
          <span className="text-[11px] text-sky-300 font-bold flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Total Pago
          </span>
          <p className="text-xl font-black text-sky-300">{formatBRL(totalPaid)}</p>
        </div>
      </div>

      {/* 1. FILA DE CONVITE DIA +3 */}
      <div className="bg-slate-800/70 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-sm text-emerald-300">
              Fila de Convite Dia +3 ({day3Queue.length})
            </h4>
            <p className="text-[11px] text-slate-400">
              Assinantes ativos há 3+ dias que ainda não são Afiliados Fundadores.
            </p>
          </div>
        </div>

        {day3Queue.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2">
            Nenhum cliente elegível na fila Dia +3 neste momento.
          </p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {day3Queue.map((item) => (
              <div
                key={item.email}
                className="p-3 rounded-xl bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-bold text-white">{item.name}</p>
                  <p className="text-slate-400">
                    {item.email} · Plano <strong className="text-amber-300">{item.plan}</strong> ·{' '}
                    {item.daysSincePurchase} dias ativos
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(item.email, item.whatsappText)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedEmail === item.email ? 'Copiado!' : 'Copiar msg'}</span>
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(item.whatsappText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1"
                  >
                    <WhatsappLogo className="w-3.5 h-3.5" weight="fill" />
                    <span>Convidar</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. AFILIADOS CADASTRADOS */}
      <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-4 sm:p-5 space-y-3">
        <h4 className="font-bold text-sm text-amber-300">
          Afiliados Fundadores Cadastrados ({affiliates.length})
        </h4>
        {affiliates.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2">
            Nenhum afiliado cadastrado ainda. Divulgue <strong className="text-white">/afiliados</strong>!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead className="text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="py-2 pr-3">Vaga / Código</th>
                  <th className="py-2 pr-3">Nome / Contato</th>
                  <th className="py-2 pr-3">Chave PIX</th>
                  <th className="py-2 pr-3">Ind.</th>
                  <th className="py-2 pr-3">D+15</th>
                  <th className="py-2 pr-3">Disp. PIX</th>
                  <th className="py-2 pr-3">Pago</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {affiliates.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-3">
                      <span className="font-mono font-bold text-amber-300">?ref={a.code}</span>
                      <span className="block text-[10px] text-slate-400">
                        {a.founderSlot ? `Fundador #${a.founderSlot}` : 'Padrão'} · {a.tier}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="font-bold text-white block">{a.name}</span>
                      <span className="text-[11px] text-slate-400">{a.email} · {a.whatsapp}</span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-200">{a.pixKey}</td>
                    <td className="py-2.5 pr-3 font-bold text-white">{a.referralsCount}</td>
                    <td className="py-2.5 pr-3 text-amber-300">{formatBRL(a.pendingD15)}</td>
                    <td className="py-2.5 pr-3 text-emerald-300 font-bold">{formatBRL(a.available)}</td>
                    <td className="py-2.5 pr-3 text-sky-300">{formatBRL(a.paid)}</td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        disabled={busyId === a.id}
                        onClick={() => handleToggleStatus(a)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                          a.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {a.status === 'active' ? (
                          <PauseCircle className="w-3 h-3" />
                        ) : (
                          <PlayCircle className="w-3 h-3" />
                        )}
                        <span>{a.status === 'active' ? 'Ativo' : 'Pausado'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. COMISSÕES RECENTES */}
      <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-4 sm:p-5 space-y-3">
        <h4 className="font-bold text-sm text-white">
          Comissões Recentes ({commissions.length})
        </h4>
        {commissions.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2">
            Nenhuma comissão registrada ainda.
          </p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {commissions.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-xl bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-bold text-white">
                    {c.affiliateCode} ← {c.buyerEmail}
                  </p>
                  <p className="text-slate-400">
                    {c.planId} · {c.commissionRate}% de {formatBRL(c.grossAmount)} · Pagamento{' '}
                    <span className="font-mono">{c.asaasPaymentId}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <strong className="text-amber-300">{formatBRL(c.commissionAmount)}</strong>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-[10px] font-bold">
                    {c.status}
                  </span>
                  {(c.status === 'available' || c.status === 'pending_d15') && (
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleMarkPaid(c.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Marcar PIX Pago
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
