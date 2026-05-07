// Gera manchetes leves para o ticker. Sem efeito econômico (Rodada 1).
const POOL = [
  "Bolsa abre em alta com euforia em techs",
  "Bitcoin oscila e atinge nova máxima do mês",
  "Selic mantida; juros futuros recuam",
  "Imóveis residenciais valorizam 1,8% no trimestre",
  "Inflação surpreende para baixo e impulsiona varejo",
  "Startup de IA capta US$ 200M em rodada série C",
  "Petróleo cai 2% após acordo internacional",
  "Dólar recua frente ao real com fluxo estrangeiro",
  "Bancos digitais ampliam crédito para PJ",
  "Commodities agrícolas batem recorde histórico",
  "Mercado de luxo cresce 12% entre milionários",
  "Ouro renova máxima histórica em meio à incerteza",
  "Fintechs lideram captação de novos investidores",
  "Empresas de energia limpa atraem capital institucional",
  "Hedge funds reduzem exposição a small caps",
  "IPO de varejista é precificado no topo da faixa",
  "Cripto altcoins disparam após upgrade técnico",
  "Mercado imobiliário comercial mostra recuperação",
  "Investidores buscam refúgio em renda fixa",
  "Bolsa registra maior volume diário do ano",
];

export function generateHeadlines(n = 6): string[] {
  const arr = [...POOL].sort(() => Math.random() - 0.5);
  return arr.slice(0, n);
}
