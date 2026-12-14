import { QuizQuestion, Scene } from '../types';

export interface EpisodeData {
  scenes: Scene[];
  meta: any;
  quiz: QuizQuestion[];
}

export const EPISODE_LOADERS: Record<string, () => Promise<EpisodeData>> = {
  t1e1: () => import('./creationScript').then((m) => ({ scenes: m.CREATION_SCENES, meta: m.EPISODE_META, quiz: m.CREATION_QUIZ })),
  t1e2: () => import('./adaoEvaScript').then((m) => ({ scenes: m.ADAO_EVA_SCENES, meta: m.EPISODE_META_2, quiz: m.ADAO_EVA_QUIZ })),
  t1e3: () => import('./noeScript').then((m) => ({ scenes: m.NOE_SCENES, meta: m.EPISODE_META_3, quiz: m.NOE_QUIZ })),
  t1e4: () => import('./babelScript').then((m) => ({ scenes: m.BABEL_SCENES, meta: m.EPISODE_META_4, quiz: m.BABEL_QUIZ })),
  t1e5: () => import('./abraaoScript').then((m) => ({ scenes: m.ABRAAO_SCENES, meta: m.EPISODE_META_5, quiz: m.ABRAAO_QUIZ })),
  t2e1: () => import('./joseScript').then((m) => ({ scenes: m.JOSE_SCENES, meta: m.EPISODE_META_T2E1, quiz: m.JOSE_QUIZ })),
  t2e2: () => import('./moisesScript').then((m) => ({ scenes: m.MOISES_SCENES, meta: m.EPISODE_META_T2E2, quiz: m.MOISES_QUIZ })),
  t2e3: () => import('./marVermelhoScript').then((m) => ({ scenes: m.MAR_VERMELHO_SCENES, meta: m.EPISODE_META_T2E3, quiz: m.MAR_VERMELHO_QUIZ })),
  t2e4: () => import('./josueScript').then((m) => ({ scenes: m.JOSUE_SCENES, meta: m.EPISODE_META_T2E4, quiz: m.JOSUE_QUIZ })),
  t2e5: () => import('./daviGoliasScript').then((m) => ({ scenes: m.DAVI_GOLIAS_SCENES, meta: m.EPISODE_META_T2E5, quiz: m.DAVI_GOLIAS_QUIZ })),
  t3e1: () => import('./jesusNascimentoScript').then((m) => ({ scenes: m.JESUS_NASCIMENTO_SCENES, meta: m.EPISODE_META_T3E1, quiz: m.JESUS_NASCIMENTO_QUIZ })),
  t3e2: () => import('./jesusTemploScript').then((m) => ({ scenes: m.JESUS_TEMPLO_SCENES, meta: m.EPISODE_META_T3E2, quiz: m.JESUS_TEMPLO_QUIZ })),
  t3e3: () => import('./jesusBatismoScript').then((m) => ({ scenes: m.JESUS_BATISMO_SCENES, meta: m.EPISODE_META_T3E3, quiz: m.JESUS_BATISMO_QUIZ })),
  t3e4: () => import('./osDiscipulosScript').then((m) => ({ scenes: m.OS_DISCIPULOS_SCENES, meta: m.EPISODE_META_T3E4, quiz: m.OS_DISCIPULOS_QUIZ })),
  t3e5: () => import('./osMilagresScript').then((m) => ({ scenes: m.OS_MILAGRES_SCENES, meta: m.EPISODE_META_T3E5, quiz: m.OS_MILAGRES_QUIZ })),
  t3e6: () => import('./asParabolasScript').then((m) => ({ scenes: m.AS_PARABOLAS_SCENES, meta: m.EPISODE_META_T3E6, quiz: m.AS_PARABOLAS_QUIZ })),
  t3e7: () => import('./aTempestadeNoMarScript').then((m) => ({ scenes: m.A_TEMPESTADE_NO_MAR_SCENES, meta: m.EPISODE_META_T3E7, quiz: m.A_TEMPESTADE_NO_MAR_QUIZ })),
  t3e8: () => import('./aMultiplicacaoScript').then((m) => ({ scenes: m.A_MULTIPLICACAO_SCENES, meta: m.EPISODE_META_T3E8, quiz: m.A_MULTIPLICACAO_QUIZ })),
  t3e9: () => import('./aRessurreicaoScript').then((m) => ({ scenes: m.A_RESSURREICAO_SCENES, meta: m.EPISODE_META_T3E9, quiz: m.A_RESSURREICAO_QUIZ })),
  t4e1: () => import('./pentecostesScript').then((m) => ({ scenes: m.PENTECOSTES_SCENES, meta: m.EPISODE_META_T4E1, quiz: m.PENTECOSTES_QUIZ })),
  t4e2: () => import('./pedroScript').then((m) => ({ scenes: m.PEDRO_SCENES, meta: m.EPISODE_META_T4E2, quiz: m.PEDRO_QUIZ })),
  t4e3: () => import('./estevaoScript').then((m) => ({ scenes: m.ESTEVAO_SCENES, meta: m.EPISODE_META_T4E3, quiz: m.ESTEVAO_QUIZ })),
  t4e4: () => import('./pauloScript').then((m) => ({ scenes: m.PAULO_SCENES, meta: m.EPISODE_META_T4E4, quiz: m.PAULO_QUIZ })),
  t4e5: () => import('./pauloSilasScript').then((m) => ({ scenes: m.PAULO_SILAS_SCENES, meta: m.EPISODE_META_T4E5, quiz: m.PAULO_SILAS_QUIZ })),
  t4e6: () => import('./pauloRomaScript').then((m) => ({ scenes: m.PAULO_ROMA_SCENES, meta: m.EPISODE_META_T4E6, quiz: m.PAULO_ROMA_QUIZ })),
  t4e7: () => import('./tempestadeScript').then((m) => ({ scenes: m.TEMPESTADE_SCENES, meta: m.EPISODE_META_T4E7, quiz: m.TEMPESTADE_QUIZ })),
  t4e8: () => import('./naufragioScript').then((m) => ({ scenes: m.NAUFRAGIO_SCENES, meta: m.EPISODE_META_T4E8, quiz: m.NAUFRAGIO_QUIZ })),
  t4e9: () => import('./maltaScript').then((m) => ({ scenes: m.MALTA_SCENES, meta: m.EPISODE_META_T4E9, quiz: m.MALTA_QUIZ })),
  t4e10: () => import('./romaScript').then((m) => ({ scenes: m.ROMA_SCENES, meta: m.EPISODE_META_T4E10, quiz: m.ROMA_QUIZ })),
  t5e0: () => import('./season5Opening').then((m) => ({ scenes: m.SEASON5_OPENING_SCENES, meta: m.EPISODE_META_T5E0, quiz: m.SEASON5_INTRO_QUIZ })),
  t5e1: () => import('./enochScript').then((m) => ({ scenes: m.ENOCH_SCENES, meta: m.EPISODE_META_T5E1, quiz: m.ENOCH_QUIZ })),
};

export function hasEpisodeScript(id: string): boolean {
  return id in EPISODE_LOADERS;
}

export async function loadEpisodeData(id: string): Promise<EpisodeData> {
  const loader = EPISODE_LOADERS[id] || EPISODE_LOADERS.t1e1;
  return loader();
}
