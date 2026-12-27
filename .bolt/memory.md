# Project memory

## Product intent & audience

- Single-page mobile-first storefront for «Вкусы Каспия» — a seafood/smoked delicacies shop in Kizlyar (ул. Победы, 56/2, daily 09:00–23:00).
- Core flows: browse category catalog → add items (weight/step-based) → build custom set under a budget → cart drawer → order submitted via WhatsApp (no accounts, search, reviews, or online payment by design).
- Audience: local mobile shoppers ordering via WhatsApp; pickup or delivery within Kizlyar.

## Brand personality & voice

- Editorial craft, local gastro-boutique feel — confident, artisanal, not a generic template landing.
- Russian-language copy; prices and weights use `tabular-nums`, decimal comma (e.g. `1,2 кг`).

## Visual design & UX direction

- Dark hero + footer (`#0E1F29`) with faint white line grid (10% white); warm linen catalog background `#F3EFE7`; white cards, `1px solid #DFD7C8` borders, crisp lines instead of heavy shadows.
- Accent copper-amber `#C25922` (hover `#A34717`) for CTAs/active states; WhatsApp submit green `#1D8A4E` (hover `#166E3E`).
- Type: Cormorant Garamond or Playfair Display (headings, bold), Manrope for UI/prices — both from Google Fonts with Cyrillic.
- Logo `/logo.png` (white-background asset) must sit only on a pure white plate (rounded 12px, padding 6px 10px, border `#DFD7C8`), rendered via `<img>` with `object-contain`, fixed height (h-12 mobile / h-14 desktop+footer), no crop, filters, overlays, or transparency.
- Hero ≤360px tall on phones; sticky category strip (horizontal scroll tabs) on linen bg; catalog grid `grid-cols-2` mobile, `md:grid-cols-3 lg:grid-cols-4`.
- Card pattern: `flex flex-col h-full rounded-[14px]` white card, `aspect-[4/3]` image, 2-line clamped name with min-height, price block + button pinned bottom (`mt-auto`, `h-9`) so row baselines align; weight items show price as two lines (₽/kg large, step price small).
- Stepper replaces add button after add; changes exactly by `step` grams; weight formatting: `<1000` → grams, `≥1000` → `X,X кг`. Weight cost: `Math.round(price * grams / 1000)`.
- Out-of-stock: don't hide — dim image (`opacity-55 grayscale-[40%]`), show «Нет в наличии» badge, disable button.
- Sticky bottom cart bar (mobile) + bottom drawer with per-line edit, estimated total + note that exact weight/sum confirmed at assembly; delivery fields (address/landmark) only when delivery chosen; wish chips («Целиком», «Почистить», «Нарезать», «В вакуум»).
- Custom set builder: quick budgets 800/1500/2500 ₽ + custom amount, wishes field, adds as a separate cart line.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind + lucide-react only; `@/` path alias.
- Config centralized in `src/config/store.ts` (name, city, address — note comment re: possibly 58/2, hours, phones, Instagram). Products in `src/data/products.ts`.
- One confirmed real product: «Готовый сет» 800 ₽ (`set`, in stock, not demo); 7 demo items flagged `isDemo: true` covering weight (steps 200/300/500 g) and piece types; prices are per-kg for weight items.
- Cart persisted in `localStorage`.
- WhatsApp number is currently a test (`+7 989 885-10-80`); to be replaced with the shop number (`79898851181`-style — final: `79281148111`). Keep number only in config, never hardcoded.
- Logo file was actually JPEG with a `.png` extension — fixed/re-encoded to true PNG without altering the mark.
- Real product photos sourced from the internet (not placeholders); images should be easily replaceable.

## Open questions & assumptions

- Confirm the correct address (56/2 vs 58/2).
- Replace test WhatsApp number with the shop's real number `79281148111` before launch.
- Verify licenses/approval for using sourced internet photos; replace with own product photography long-term.
- Demo items need real prices, steps, and stock status from the shop.
- Yandex Maps route link and Instagram handle (`@vkusy_kaspiya`) assumed current.