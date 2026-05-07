# Ascensão Financeira — Modernização Premium (Plano Modular)

Este é um trabalho enorme (10 blocos, dezenas de subsistemas). Vou executar em **rodadas modulares**, sem quebrar nada do que já existe. Cada rodada termina com o jogo 100% jogável e os saves intactos.

## Estratégia geral

- **Compatibilidade**: nenhum campo existente em `GameState` será removido. Novos campos sempre opcionais com fallback (migração suave no `loadCloud`).
- **Banco**: schema atual de `game_saves` já é JSONB — não precisa migration nesta fase. Novas tabelas (rankings, temporadas) entram só quando os blocos sociais começarem.
- **Arquitetura**: novos sistemas em `src/game/systems/*` (idle, market, events, ai, social) e UI em `src/components/game/premium/*`.
- **Performance**: tick central já existe no engine; vou adicionar um *idle loop* leve (requestAnimationFrame com throttle) só quando o usuário está na tela do jogo.

## Rodadas planejadas

### Rodada 1 — Fundação visual premium + Dashboard reformulado (BLOCOS 1 e 2)
- Refinar design tokens em `index.css`: novos gradientes (neon sutil, vidro), sombras premium, partículas CSS leves.
- Componentes novos: `PremiumCard`, `LiveNumber` (contador animado), `Sparkline`, `PulseBadge`, `MoneyParticles`, `NewsTicker`.
- HUD topo com indicadores em tempo real: patrimônio, renda/h, lucro do dia, score, risco, disciplina.
- Nova **Tela Principal** com botão central "Trabalhar / Gerar receita" + combos, streaks, multiplicador, boost temporário, partículas de dinheiro, som premium.
- Widgets: notícias econômicas rolando, oportunidades relâmpago, alertas.

### Rodada 2 — Empresas evolutivas + Investimentos realistas (BLOCOS 3 e 4)
- Empresas ganham: faturamento, despesas, funcionários, eficiência, satisfação, valuation, tier visual (loja → rede → multinacional → conglomerado).
- Ações de empresa: contratar, marketing, expandir, inovar, lidar com crise.
- Investimentos: gráfico candlestick animado (Recharts), book simplificado, volatilidade dinâmica, notícias por ativo, novas categorias (cripto, startups, commodities).
- Ciclos econômicos: euforia / pânico / inflação / recessão influenciando todos os ativos.

### Rodada 3 — Distrações psicológicas + Eventos + IA comportamental (BLOCOS 5, 8, 9)
- Sistema de tentações: pop-ups de luxo, FOMO, "todos estão comprando", cassino, day-trade impulsivo, golpes.
- Eventos globais: crise, bolha, boom tech, guerra comercial — afetam mercado e empresas.
- IA comportamental: rastreia impulsividade/ganância/disciplina e ajusta anúncios, ofertas e eventos.

### Rodada 4 — Social, rankings, luxo visual e retenção (BLOCOS 6, 7, 10)
- Tabelas Supabase novas: `leaderboard_entries`, `seasons`, `daily_rewards`.
- Feed social com NPCs ostentando patrimônio, provocações, gurus fictícios.
- Showroom de luxo (mansões, jatos, hipercarros) com vitrine 3D-like (CSS tilt + brilho).
- Login diário, streaks, missões diárias/semanais, temporadas, progressão infinita (milionário → trilionário).

## Detalhes técnicos (Rodada 1 — o que entra agora)

**Arquivos novos**
- `src/components/game/premium/LiveNumber.tsx` — anima qualquer valor monetário.
- `src/components/game/premium/MoneyParticles.tsx` — partículas ao ganhar dinheiro.
- `src/components/game/premium/NewsTicker.tsx` — manchete rolando no topo.
- `src/components/game/premium/PulseCard.tsx` — card com glow pulsante para oportunidades.
- `src/game/systems/idle.ts` — loop idle (renda passiva por hora calculada e creditada continuamente, com hooks de combo/streak/boost).
- `src/game/systems/news.ts` — gerador de manchetes econômicas leves (sem afetar economia ainda na R1).
- `src/components/game/screens/Hub.tsx` — nova tela "Hub" (centro de comando) substituindo o conteúdo do Dashboard atual; o Dashboard antigo é mantido como aba "Resumo".

**Edições**
- `src/index.css`: novos gradientes (`--grad-neon`, `--grad-glass-premium`), keyframes (`money-pop`, `glow-pulse-strong`, `ticker-scroll`).
- `src/game/store.ts`: adicionar `comboMultiplier`, `streakDays`, `lastWorkClickAt`, `boostUntil` (todos opcionais, default 0). Migração: ao carregar save antigo, preencher defaults.
- `src/game/types.ts`: estender `GameState` com os campos opcionais acima.
- `src/pages/Game.tsx`: trocar tela inicial de `dashboard` para `hub`; manter `dashboard` no menu.
- `src/components/game/screens/Dashboard.tsx`: usar `LiveNumber` nos números principais.

**Compatibilidade de save**
- `loadCloud` faz `state = { ...defaults, ...stateFromDB }` — saves antigos ganham os campos novos com 0/false.

**Performance**
- Loop idle usa `setInterval(1000)` simples (não rAF) para evitar custo em background.
- Partículas limitadas a 12 ativas por vez.

## O que NÃO entra na Rodada 1

- Mudanças de schema no Supabase.
- Sistema social, rankings, feed (Rodada 4).
- Candlestick / book de ofertas (Rodada 2).
- IA comportamental (Rodada 3).

Após a Rodada 1, peço aprovação para seguir para a Rodada 2.
