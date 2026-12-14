import type { DiaSemana, GrupoMuscular } from '../types/constants';

export interface FichaExtraida {
  dias: {
    dia_semana: DiaSemana;
    nome_treino: string;
    exercicios: {
      nome: string;
      series: number | null;
      repeticoes: number | null;
      peso: number | null;
      grupo_muscular: GrupoMuscular | null;
    }[];
  }[];
}

export class ExtracaoFalhouError extends Error {}

const NAO_RECONHECIDO =
  'PDF não reconhecido. A importação aceita apenas o "Protocolo Heavy Duty & Delavier — 5 Dias".';

const DIA_POR_PREFIXO: Record<string, DiaSemana> = {
  SEGUNDA: 'Segunda',
  TERÇA: 'Terça',
  QUARTA: 'Quarta',
  QUINTA: 'Quinta',
  SEXTA: 'Sexta',
  SÁBADO: 'Sábado',
  DOMINGO: 'Domingo',
};

// Ordem importa: "Remada Alta" (ombros) antes de "Remada" (costas), "Rosca Inversa" antes de "Rosca".
const GRUPO_POR_NOME: [RegExp, GrupoMuscular][] = [
  [/Panturrilha/i, 'PANTURRILHA'],
  [/Mesa Flexora|Terra Romeno|RDL|Cadeira Flexora/i, 'POSTERIOR_COXA'],
  [/Leg Press|Agachamento/i, 'QUADRICEPS'],
  [/Peck Deck|Supino|Paralelas/i, 'PEITO'],
  [/Elevação Lateral|Desenvolvimento|Remada Alta|Crucifixo Inverso/i, 'OMBROS'],
  [/Tríceps/i, 'TRICEPS'],
  [/Rosca Inversa/i, 'ANTEBRACO'],
  [/Rosca/i, 'BICEPS'],
  [/Remada|Puxada|Pullover|Barra Fixa|Encolhimento|Lombar/i, 'COSTAS'],
];

function grupoDoExercicio(nome: string): GrupoMuscular | null {
  return GRUPO_POR_NOME.find(([re]) => re.test(nome))?.[1] ?? null;
}

function nomeDoTreino(titulo: string): string {
  return titulo
    .replace(/\s*\([^)]*\)/g, '')
    .toLowerCase()
    .replace(/(^|\s)(\p{L}{3,})/gu, (_, e, p) => e + p[0].toUpperCase() + p.slice(1))
    .replace(/\b(i{1,3})\b/g, (m) => m.toUpperCase());
}

// reps ("6 - 8") e cadência ("4-1-X-2") saem coladas pelo pdf-parse, ex: "6 - 84-1-X-2".
const REPS_E_CADENCIA = /(\d+) - (\d+?)\d-\d-X-\d/;

export function extrairFichaDeTreino(texto: string): FichaExtraida {
  if (!/PROTOCOLO HEAVY DUTY/.test(texto)) throw new ExtracaoFalhouError(NAO_RECONHECIDO);

  const linhas = texto.split('\n').map((l) => l.trim());
  const dias: FichaExtraida['dias'] = [];

  for (let i = 0; i < linhas.length; i++) {
    const cab = linhas[i].match(/^DIA \d \(([A-ZÇÁ]+)-FEIRA\):\s*(.*)$/) ?? linhas[i].match(/^DIA \d \((SÁBADO|DOMINGO)\):\s*(.*)$/);
    if (!cab) continue;
    const dia = DIA_POR_PREFIXO[cab[1]];
    if (!dia) throw new ExtracaoFalhouError(NAO_RECONHECIDO);

    let titulo = cab[2];
    while (++i < linhas.length && !linhas[i].startsWith('Estratégia')) titulo += ` ${linhas[i]}`;

    // Tabela: do cabeçalho "EXERCÍCIO..." até "JUSTIFICATIVA"; cada linha começa em "N. Nome (...)".
    const exercicios: FichaExtraida['dias'][number]['exercicios'] = [];
    while (++i < linhas.length && !linhas[i].startsWith('EXERCÍCIO')) if (linhas[i].startsWith('DIA ')) break;
    let nome = '';
    let dados = '';
    const fechar = () => {
      if (!nome) return;
      const m = dados.match(REPS_E_CADENCIA);
      if (!m) throw new ExtracaoFalhouError(NAO_RECONHECIDO);
      exercicios.push({
        nome,
        series: 1, // protocolo: 1 série de trabalho (0 RIR) por exercício
        repeticoes: Number(m[2]), // teto da faixa; é ele que se supera para progredir
        peso: null,
        grupo_muscular: grupoDoExercicio(nome),
      });
      nome = dados = '';
    };
    for (i++; i < linhas.length && !linhas[i].startsWith('JUSTIFICATIVA'); i++) {
      const l = linhas[i];
      const abre = l.match(/^\d+\. (.*)$/);
      if (abre) {
        fechar();
        nome = abre[1];
      } else if (!nome) {
        continue; // resto do cabeçalho da tabela
      } else if (!dados && !/^\d/.test(l)) {
        nome += ` ${l}`; // o nome quebra em linhas; os dados da linha começam com dígito
      } else {
        dados += ` ${l}`;
      }
    }
    fechar();
    if (exercicios.length === 0) throw new ExtracaoFalhouError(NAO_RECONHECIDO);
    dias.push({ dia_semana: dia, nome_treino: nomeDoTreino(titulo), exercicios });
  }

  if (dias.length === 0) throw new ExtracaoFalhouError(NAO_RECONHECIDO);
  return { dias };
}
