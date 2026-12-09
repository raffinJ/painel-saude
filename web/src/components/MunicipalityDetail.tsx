import { useEffect, useState } from "react";
import type { Municipality } from "@/lib/ranking-data";
import { downloadCsv } from "@/lib/csv";
import { fetchRankingReal } from "@/lib/ranking-real";
import type { IndicadorDataSimples, SeriePonto } from "@/lib/indicadores-data";
import {
  COMPARADOR_MAX,
  addToComparador,
  removeFromComparador,
  useComparador,
} from "@/lib/comparador";

type Props = { m: Municipality };

// Série histórica real do índice composto por município, do mesmo JSON que
// alimenta a página Indicadores. Carregada uma vez e reaproveitada.
const SERIE_ANOS = 6;
let serieCache: Promise<Map<string, SeriePonto[]>> | null = null;
function fetchSeriesComposto(): Promise<Map<string, SeriePonto[]>> {
  if (!serieCache) {
    serieCache = fetch(
      `${import.meta.env.BASE_URL}data/indicadores/indicador_composto.json`,
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(
        (d: IndicadorDataSimples) =>
          new Map(d.municipios.map((mu) => [mu.codibge, mu.serie])),
      )
      .catch((err) => {
        serieCache = null;
        throw err;
      });
  }
  return serieCache;
}

export function MunicipalityDetail({ m }: Props) {
  const [baixando, setBaixando] = useState(false);

  const [series, setSeries] = useState<Map<string, SeriePonto[]> | null>(null);
  const [serieErro, setSerieErro] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetchSeriesComposto()
      .then((s) => {
        if (!cancelled) setSeries(s);
      })
      .catch(() => {
        if (!cancelled) setSerieErro(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const trend = (series?.get(m.ibge) ?? [])
    .filter((p) => Number.isFinite(p.valor))
    .sort((a, b) => a.ano - b.ano)
    .slice(-SERIE_ANOS);
  const maxTrend = Math.max(0, ...trend.map((p) => p.valor));

  const comparador = useComparador();
  const noComparador = comparador.includes(m.ibge);
  const comparadorCheio = !noComparador && comparador.length >= COMPARADOR_MAX;

  const handleToggleComparador = () => {
    if (noComparador) {
      removeFromComparador(m.ibge);
      return;
    }
    const ok = addToComparador(m.ibge);
    if (!ok) {
      alert(
        `Você pode comparar até ${COMPARADOR_MAX} municípios por vez. Remova um antes de adicionar outro.`,
      );
    }
  };

  const handleDownloadCsv = async () => {
    setBaixando(true);
    try {
      const municipios = await fetchRankingReal();
      downloadCsv(
        "indicador_composto_dados_brutos.csv",
        [
          "rank",
          "codibge",
          "municipio",
          "uf",
          "regiao",
          "indice_composto",
          "populacao",
        ],
        municipios.map((r) => [
          r.rank,
          r.codibge,
          r.name,
          r.uf,
          r.region,
          r.composite,
          r.population ?? "",
        ]),
      );
    } catch {
      alert(
        "Não foi possível carregar os dados para download. Tente novamente.",
      );
    } finally {
      setBaixando(false);
    }
  };

  return (
    <div className="grid gap-6">
      {/* Header card */}
      <div
        className="p-8 text-background relative overflow-hidden"
        style={{ backgroundColor: "var(--color-brand-dark)" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-70">
              Munícipio em foco · {m.region}
            </div>
            <h2 className="font-display text-5xl md:text-6xl mt-2 leading-[0.95]">
              {m.name}
            </h2>
            <div className="mt-1 text-sm opacity-80">
              {m.uf}
              {m.population != null &&
                ` · ${m.population.toLocaleString("pt-BR")} hab`}{" "}
              · IBGE {m.ibge}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-70">
              Índice Composto
            </div>
            <div className="font-display text-7xl leading-none tabular-nums">
              {m.composite.toFixed(1)}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-70 mt-1">
              {m.rank}º de {m.totalMunicipalities.toLocaleString("pt-BR")}
            </div>
          </div>
        </div>

        {/* Temporal trend (menor é melhor: barra mais baixa = melhor) */}
        <div className="mt-8">
          <div className="flex items-end justify-between mb-2">
            <span className="font-mono text-[10px] uppercase tracking-widest opacity-70">
              {trend.length > 1
                ? `Série ${trend[0].ano}–${trend[trend.length - 1].ano}`
                : "Série histórica"}
            </span>
            {trend.length > 1 && (
              <span className="font-mono text-[10px] opacity-70">
                Δ {(trend[trend.length - 1].valor - trend[0].valor).toFixed(1)}{" "}
                pts
              </span>
            )}
          </div>
          {trend.length > 0 ? (
            <div className="h-16 flex items-end gap-1">
              {trend.map((p, i) => (
                <div
                  key={p.ano}
                  className="flex-1 h-full flex flex-col justify-end items-center gap-1"
                  title={`${p.ano}: ${p.valor.toFixed(1)}`}
                >
                  <div
                    className="w-full"
                    style={{
                      height: `${maxTrend > 0 ? (p.valor / maxTrend) * 100 : 0}%`,
                      backgroundColor:
                        i === trend.length - 1
                          ? "white"
                          : "rgba(255,255,255,0.45)",
                    }}
                  />
                  <span className="font-mono text-[9px] opacity-60">
                    {p.ano}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-16 flex items-center font-mono text-[10px] opacity-60">
              {serieErro
                ? "Não foi possível carregar a série histórica."
                : series
                  ? "Sem série histórica para este município."
                  : "Carregando série histórica…"}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleToggleComparador}
          disabled={comparadorCheio}
          className={`px-4 py-2 border text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 ${
            noComparador
              ? "border-brand-dark bg-brand-soft text-brand-dark hover:bg-brand-soft/70"
              : "border-border bg-card hover:bg-brand-soft"
          }`}
        >
          {noComparador ? "Remover do comparador" : "Adicionar ao comparador"}
        </button>
        <button
          onClick={handleDownloadCsv}
          disabled={baixando}
          className="px-4 py-2 border border-border bg-card text-xs font-bold uppercase tracking-wider hover:bg-brand-soft transition-colors disabled:opacity-50"
        >
          {baixando ? "Baixando…" : "Baixar CSV"}
        </button>
      </div>
    </div>
  );
}
