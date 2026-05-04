
# Riqueza Real — Atualização Fase 1

Objetivo: portar o jogo HTML existente (1848 linhas, todas funcionalidades preservadas) para o app React do projeto, com UI moderna estilo dashboard fintech, e adicionar 3 novos sistemas: cartões de crédito + score, avatar customizável e login real.

## Princípios

- **Preservar 100% da lógica de jogo**: economia, eventos, conquistas, mercado, empréstimos, negócios, investimentos, imóveis, loja, vida, estudos, freelance, carreira — tudo migrado mantendo as fórmulas, valores e regras.
- **Save antigo do HTML não é portado** (mudança de plataforma) — usuário começa novo jogo, mas a estrutura de save no novo formato é robusta.
- **Tudo em português**.
- **Mobile-first**: layout responsivo já que viewport atual é 647×1713.

## Estrutura técnica

```text
src/
├── pages/
│   ├── Index.tsx              → tela inicial (menu)
│   ├── Auth.tsx               → login/cadastro
│   ├── CharacterCreate.tsx    → criação de avatar
│   └── Game.tsx               → shell do jogo (sidebar + hud + outlet)
├── game/
│   ├── data.ts                → JOBS, COURSES, BUSINESSES, INVEST_TYPES, PROPERTIES, GOODS, LIFE_ACTIONS, EVENTS, ACHIEVEMENTS, LEVELS, CARDS (novo), AVATAR_PARTS (novo)
│   ├── engine.ts              → createState, processDay, processMonth, updateMarket, triggerEvent, getNetWorth, getLevel, getMonthlyIncome/Expenses, etc.
│   ├── store.ts               → zustand store com state + ações (doWork, applyForJob, invest, buyProperty, takeLoan, useCard, payCard...) + persistência Cloud
│   └── types.ts
├── components/game/
│   ├── Sidebar.tsx, TopHud.tsx
│   ├── Avatar.tsx             → SVG modular (camadas: pele, cabelo, roupa, acessório)
│   ├── StatBar.tsx, Card.tsx, ToastHost.tsx
│   └── screens/
│       ├── Dashboard.tsx, Career.tsx, Education.tsx, Freelance.tsx,
│       │   Business.tsx, Investments.tsx, Properties.tsx, Shop.tsx,
│       │   Life.tsx, Stats.tsx, Achievements.tsx, Settings.tsx
│       └── Bank.tsx           → empréstimos (existente) + Cartões + Score + Fatura
└── integrations/supabase/...   (já existe)
```

## 1. Modernização do layout

- Design system novo em `index.css` + `tailwind.config.ts`: paleta dark fintech (deep navy, cyan, emerald), tokens semânticos (`--surface`, `--surface-elevated`, `--accent-glow`, gradientes).
- Sidebar shadcn (`collapsible="icon"`) com ícones lucide-react, rotas internas via state (`currentScreen`).
- Top HUD: dinheiro grande, renda/despesas, status (energia, saúde, felicidade, conhecimento, reputação, estresse), data, botões +1d / +7d / +30d.
- Cards com glow no hover, transições suaves, microanimações (`fade-in`, `scale-in`, `slide-in`).
- Toast (sonner) para feedback de ganhos/perdas.
- Imagens ilustrativas geradas (1 por aba: Carreira, Banco, Investimentos, Imóveis, Loja, Perfil) em `src/assets/`.

## 2. Sistema bancário avançado (na aba Banco)

Mantém empréstimos atuais. Adiciona:

**Cartões de crédito** (5 níveis):
| Cartão | Limite base | Juros mês | Anuidade | Cashback | Score mín. |
|---|---|---|---|---|---|
| Básico | R$ 500 + 30% renda | 14% | 0 | 0% | 0 |
| Standard | R$ 2.000 + 50% renda | 12% | R$ 30/mês | 0,5% | 300 |
| Gold | R$ 8.000 + 1× renda | 9% | R$ 80/mês | 1% | 550 |
| Platinum | R$ 30.000 + 2× renda | 7% | R$ 200/mês | 1,5% | 750 |
| Black | ilimitado | 5% | R$ 600/mês | 2% | 900 |

Mecânicas:
- `state.cards`: array de `{id, type, limit, balance, dueDay, blocked}`.
- Compras na Loja e Vida ganham toggle "Pagar com cartão" (consumo de limite).
- Fatura mensal em `processMonth`: cobra fatura do saldo. Se saldo < fatura → pagamento mínimo (10%) + juros sobre o restante; estresse +5; score −20.
- Pagamento total em dia → score +5.
- 3 inadimplências consecutivas → `blocked=true` (cartão bloqueado, precisa quitar para reativar).
- Score 0–1000 calculado de: histórico (60%), utilização média do limite (25%), nº cartões ativos sem inadimplência (15%).
- Aumento automático de limite a cada 6 meses sem inadimplência.

**UI**: aba Banco ganha tabs: `Empréstimos | Cartões | Score | Fatura`. Score mostrado como gauge.

## 3. Avatar SVG modular

- Tela `CharacterCreate` exibida uma vez (ou via botão no Perfil): escolhas de gênero, tom de pele (5), penteado (6), cor de cabelo (5), estilo inicial (3).
- Componente `<Avatar parts={...} size={...} />` desenha camadas SVG: cabeça → pele → cabelo → roupa → acessório.
- `state.avatar = {gender, skin, hair, hairColor, outfit, accessory, watch}`.
- Itens equipáveis: roupas/relógios/acessórios da Loja passam a ter `equipSlot` (`outfit`, `watch`, `accessory`) e podem ser equipados na nova aba **Perfil**, alterando o avatar em tempo real.
- Reputação ganha bônus por equipar itens (+5 a +20 conforme raridade).
- Avatar aparece no sidebar (mini), no Dashboard (grande, junto com nível) e em destaque no Perfil.

## 4. Login real (Lovable Cloud / Supabase)

- Tela `/auth` com tabs Login / Cadastro (email + senha; nome no cadastro).
- `supabase.auth` com `onAuthStateChange` configurado antes de `getSession`.
- Tabela `profiles` (user_id, display_name, avatar JSON) + tabela `game_saves` (user_id PK, state JSONB, market JSONB, updated_at). RLS: usuário só lê/edita o próprio.
- Save automático debounced (1s) para `game_saves` após qualquer mudança.
- Menu inicial: se logado → "Continuar" (carrega da nuvem) + "Novo Jogo"; se não logado → "Entrar" / "Criar conta".
- Redirect URLs configuradas para `window.location.origin`.
- Logout no menu Configurações.

## 5. Itens preservados sem mudança visual de comportamento

- Tutorial (modal de boas-vindas, 6 passos).
- Sistema de tempo: `advanceTime`, `processDay`, `processMonth`, mercado, eventos aleatórios.
- Sons via Web Audio API (mantidos, toggle em Configurações).
- Conquistas (lista existente) + 4 novas: "Primeiro Cartão", "Score 900+", "Black Card", "Bem Vestido (5 itens equipados)".

## Fora desta Fase 1 (próximas rodadas)

- Cenários dinâmicos (quarto → mansão).
- Múltiplos perfis no mesmo navegador (login real já cobre o caso real).
- Loading screen mais sofisticado, transições entre telas, gráficos extras.
- Assistente financeiro automático, metas inteligentes.
- Eventos mais dinâmicos / sons opcionais expandidos.

Após sua aprovação, executo Fase 1 inteira: migração + design system + banco/cartões + avatar + login + persistência cloud, em uma sequência de edições.
