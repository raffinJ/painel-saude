// Formato usado pela vitrine da página inicial (roleta top/bottom 15 +
// painel do município em foco). Os dados vêm da base real
// (ranking-composto-2023.json, ver ranking-real.ts); este módulo só define
// o formato e como derivá-lo.
import type { RankingMunicipioReal } from "@/lib/ranking-real";

export type Municipality = {
  ibge: string; // codibge de 6 dígitos, o mesmo do resto do site
  name: string;
  uf: string;
  region: string;
  composite: number;
  rank: number;
  totalMunicipalities: number;
  population: number | null;
};

export const RANKING_ANO = 2023;
export const VITRINE_TAMANHO = 15;

export function toMunicipality(
  r: RankingMunicipioReal,
  total: number,
): Municipality {
  return {
    ibge: r.codibge,
    name: r.name,
    uf: r.uf,
    region: r.region,
    composite: r.composite,
    rank: r.rank,
    totalMunicipalities: total,
    population: r.population,
  };
}

export type RankingVitrine = {
  top: Municipality[];
  /** Ordem crescente de posição: o último item é o pior colocado. */
  bottom: Municipality[];
  total: number;
  media: number;
  desvioPadrao: number;
  melhorValor: number;
  piorValor: number;
};

/** Monta o top/bottom 15 e as estatísticas do cabeçalho a partir da base
 * completa. A base já vem ordenada por posição (1 = melhor; o índice
 * composto é "menor é melhor"), mas ordenamos de novo por segurança. */
export function montarVitrine(
  base: RankingMunicipioReal[],
  n = VITRINE_TAMANHO,
): RankingVitrine {
  const ordenada = [...base].sort((a, b) => a.rank - b.rank);
  const total = ordenada.length;
  const valores = ordenada.map((r) => r.composite);
  const media = valores.reduce((s, v) => s + v, 0) / (total || 1);
  const variancia =
    valores.reduce((s, v) => s + (v - media) ** 2, 0) / (total || 1);
  const tam = Math.min(n, Math.floor(total / 2));
  return {
    top: ordenada.slice(0, tam).map((r) => toMunicipality(r, total)),
    bottom: ordenada.slice(total - tam).map((r) => toMunicipality(r, total)),
    total,
    media,
    desvioPadrao: Math.sqrt(variancia),
    melhorValor: ordenada[0]?.composite ?? 0,
    piorValor: ordenada[total - 1]?.composite ?? 0,
  };
}
