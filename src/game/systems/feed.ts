// Feed social com NPCs ostentando, gurus, provocações.
const NAMES = ["Lucas Magnata", "Bia Investidora", "Coach Diego", "Renata VIP", "Téo Trader", "Camila Cripto", "Rafa Imobi", "Sr. Patrimônio", "Mila Luxo", "Pedro Hustle"];
const POSTS = [
  (n: string, m: string) => `${n}: acabei de bater ${m} de patrimônio. E você?`,
  (n: string) => `${n}: comprei mais um imóvel essa semana. Trabalhar pra outros é pra os fracos.`,
  (n: string) => `${n}: cripto vai a 1M, marquem esse post.`,
  (n: string) => `${n}: ninguém fica rico dormindo. #mindset`,
  (n: string) => `${n}: meu novo relógio chegou 🤤`,
  (n: string) => `${n}: vendi tudo no topo. Sorte? Não. Estratégia.`,
  (n: string) => `${n}: enquanto você lê isso, eu lucro.`,
  (n: string, m: string) => `${n}: rendimento mensal: ${m}. Liberdade financeira.`,
];

export interface FeedItem { id: string; author: string; text: string; ts: number; }

const fmtMoney = (n: number) => "R$ " + (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : (n / 1e3).toFixed(0) + "K");

export function generateFeed(playerNetWorth: number, count = 12): FeedItem[] {
  const items: FeedItem[] = [];
  for (let i = 0; i < count; i++) {
    const n = NAMES[Math.floor(Math.random() * NAMES.length)];
    const tpl = POSTS[Math.floor(Math.random() * POSTS.length)];
    const m = fmtMoney(Math.max(50_000, playerNetWorth * (1 + Math.random() * 4)));
    items.push({ id: Math.random().toString(36).slice(2), author: n, text: tpl(n, m), ts: Date.now() - i * 3600_000 });
  }
  return items;
}
