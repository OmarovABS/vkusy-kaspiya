import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Instagram,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  PackageCheck,
  Phone,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { STORE_CONFIG } from '@/config/store';
import { products, type Product, type ProductUnitType } from '@/data/products';

type CategoryKey = 'all' | 'sets' | 'smoked' | 'dried' | 'fresh';
type DeliveryType = 'pickup' | 'delivery';
type CartLine = {
  id: string;
  productId?: string;
  name: string;
  unitType: ProductUnitType;
  step: number;
  quantity: number;
  price: number;
  customWish?: string;
};

const categories: { id: CategoryKey; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'sets', label: 'Наборы и сеты' },
  { id: 'smoked', label: 'Копчёные деликатесы' },
  { id: 'dried', label: 'Вяленая и сушёная' },
  { id: 'fresh', label: 'Рыба и морепродукты' },
];

const budgetOptions = [800, 1500, 2500];
const preferenceOptions = ['Целиком', 'Почистить', 'Нарезать', 'В вакуум'];

const formatCurrency = (value: number) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;

const formatWeight = (grams: number) => {
  if (grams < 1000) return `${grams} г`;
  const kilos = grams / 1000;
  const formatted = kilos.toFixed(kilos % 1 === 0 ? 0 : 1).replace('.', ',');
  return `${formatted} кг`;
};

const formatQuantity = (unitType: ProductUnitType, quantity: number) => {
  if (unitType === 'weight') return formatWeight(quantity);
  return `${quantity} ${unitType === 'set' ? 'сет' : 'шт'}`;
};

const getLineTotal = (line: CartLine) =>
  line.unitType === 'weight' ? Math.round((line.price * line.quantity) / 1000) : line.price * line.quantity;

const getStoredCart = (): CartLine[] => {
  try {
    const storedCart = localStorage.getItem('vkusy-kaspiya-cart');
    if (!storedCart) return [];
    const parsedCart: unknown = JSON.parse(storedCart);
    if (!Array.isArray(parsedCart)) return [];
    return parsedCart as CartLine[];
  } catch {
    return [];
  }
};

function LogoLockup({ footer = false }: { footer?: boolean }) {
  return (
    <div className="inline-flex rounded-xl border border-[#dfd7c8] bg-white px-2.5 py-1.5">
      <img
        src={STORE_CONFIG.logoUrl}
        alt="Вкусы Каспия"
        className={`${footer ? 'h-14' : 'h-12 md:h-14'} w-auto object-contain`}
      />
    </div>
  );
}

function ProductCard({
  product,
  line,
  onAdd,
  onChange,
}: {
  product: Product;
  line?: CartLine;
  onAdd: (product: Product) => void;
  onChange: (id: string, delta: number) => void;
}) {
  const isWeight = product.unitType === 'weight';
  const quantity = line?.quantity ?? 0;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[14px] border border-[#dfd7c8] bg-white transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#e7e1d6]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-500 hover:scale-105 ${!product.inStock ? 'grayscale-[40%] opacity-55' : ''}`}
        />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className={`rounded-full px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] ${product.isDemo ? 'bg-white/90 text-[#59656e]' : 'bg-[#c25922] text-white'}`}>
              {product.badge}
            </span>
          )}
        </div>
        {!product.inStock && (
          <span className="absolute bottom-2 left-2 rounded-full bg-[#111c24]/90 px-2 py-1 text-[10px] font-bold text-white">
            Нет в наличии
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-2.5 md:p-3.5">
        <h3 className="line-clamp-2 min-h-[2.5rem] text-[13px] font-semibold leading-[1.25] text-[#111c24] md:text-[15px]">
          {product.name}
        </h3>
        <div className="mt-auto pt-3">
          {isWeight ? (
            <div className="mb-2">
              <p className="tabular-nums text-[14px] font-extrabold leading-tight text-[#c25922] md:text-[16px]">
                {formatCurrency(product.price)} / кг
              </p>
              <p className="tabular-nums text-[10px] leading-tight text-[#7c858a] md:text-[11px]">
                шаг {formatWeight(product.step)} · {formatCurrency(Math.round((product.price * product.step) / 1000))}
              </p>
            </div>
          ) : (
            <p className="mb-2 tabular-nums text-[16px] font-extrabold leading-tight text-[#c25922] md:text-[18px]">
              {formatCurrency(product.price)} <span className="text-[10px] font-semibold text-[#7c858a]">/ {product.unitLabel}</span>
            </p>
          )}
          {quantity > 0 && line ? (
            <div className="flex h-9 items-center justify-between rounded-lg bg-[#f3efe7] text-[#111c24]">
              <button
                type="button"
                aria-label={`Уменьшить количество: ${product.name}`}
                onClick={() => onChange(line.id, -product.step)}
                className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-[#e5ded2]"
              >
                <Minus size={15} strokeWidth={2.5} />
              </button>
              <span className="tabular-nums text-[11px] font-bold">{formatQuantity(product.unitType, quantity)}</span>
              <button
                type="button"
                aria-label={`Увеличить количество: ${product.name}`}
                onClick={() => onChange(line.id, product.step)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#c25922] text-white transition hover:bg-[#a34717]"
              >
                <Plus size={15} strokeWidth={2.5} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => onAdd(product)}
              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#c25922] text-[11px] font-bold text-white transition hover:bg-[#a34717] disabled:cursor-not-allowed disabled:bg-[#d5cec2] disabled:text-[#8d918f]"
            >
              <Plus size={14} strokeWidth={2.5} />
              {product.inStock ? 'Добавить' : 'Скоро'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [cart, setCart] = useState<CartLine[]>(getStoredCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [customBudget, setCustomBudget] = useState('1500');
  const [customWish, setCustomWish] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [preferences, setPreferences] = useState<string[]>([]);
  const [orderComment, setOrderComment] = useState('');

  useEffect(() => {
    localStorage.setItem('vkusy-kaspiya-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    document.body.style.overflow = isDrawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen]);

  const filteredProducts = useMemo(
    () => (activeCategory === 'all' ? products : products.filter((product) => product.category === activeCategory)),
    [activeCategory],
  );
  const cartCount = cart.reduce((sum, line) => sum + (line.unitType === 'weight' ? 1 : line.quantity), 0);
  const cartTotal = cart.reduce((sum, line) => sum + getLineTotal(line), 0);

  const addProduct = (product: Product) => {
    setCart((currentCart) => {
      const existingLine = currentCart.find((line) => line.productId === product.id);
      if (existingLine) {
        return currentCart.map((line) => (line.id === existingLine.id ? { ...line, quantity: line.quantity + product.step } : line));
      }
      return [
        ...currentCart,
        {
          id: `product-${product.id}`,
          productId: product.id,
          name: product.name,
          unitType: product.unitType,
          step: product.step,
          quantity: product.minQty,
          price: product.price,
        },
      ];
    });
  };

  const changeQuantity = (id: string, delta: number) => {
    setCart((currentCart) =>
      currentCart.flatMap((line) => {
        if (line.id !== id) return [line];
        const minimum = line.unitType === 'weight' ? products.find((product) => product.id === line.productId)?.minQty ?? line.step : 1;
        const nextQuantity = line.quantity + delta;
        return nextQuantity < minimum ? [] : [{ ...line, quantity: nextQuantity }];
      }),
    );
  };

  const removeLine = (id: string) => setCart((currentCart) => currentCart.filter((line) => line.id !== id));

  const addCustomSet = () => {
    const parsedBudget = Number(customBudget.replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(parsedBudget) || parsedBudget < 100) return;
    const budget = Math.round(parsedBudget);
    setCart((currentCart) => [
      ...currentCart,
      {
        id: `custom-set-${Date.now()}`,
        name: `Набор под бюджет ${formatCurrency(budget)}`,
        unitType: 'set',
        step: 1,
        quantity: 1,
        price: budget,
        customWish: customWish.trim(),
      },
    ]);
    setCustomWish('');
    setIsDrawerOpen(true);
  };

  const togglePreference = (preference: string) => {
    setPreferences((current) => (current.includes(preference) ? current.filter((item) => item !== preference) : [...current, preference]));
  };

  const submitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || cart.length === 0) return;
    const orderLines = cart
      .map((line) => `• ${line.name} — ${formatQuantity(line.unitType, line.quantity)} · ${formatCurrency(getLineTotal(line))}`)
      .join('\n');
    const customWishes = cart.filter((line) => line.customWish).map((line) => line.customWish).join('; ');
    const message = [
      `Здравствуйте! Хочу оформить заказ в «${STORE_CONFIG.name}».`,
      '',
      orderLines,
      '',
      `Итого ориентировочно: ${formatCurrency(cartTotal)}`,
      `Получение: ${deliveryType === 'pickup' ? `самовывоз, ${STORE_CONFIG.address}` : `доставка по Кизляру, ${deliveryAddress}`}`,
      `Имя: ${customerName}`,
      `Телефон: ${customerPhone}`,
      preferences.length > 0 ? `Пожелания: ${preferences.join(', ')}` : '',
      customWishes ? `Пожелания к набору: ${customWishes}` : '',
      orderComment.trim() ? `Комментарий: ${orderComment.trim()}` : '',
      '',
      'Точный вес и итоговую сумму подтвердим при сборке.',
    ]
      .filter(Boolean)
      .join('\n');
    window.open(`https://wa.me/${STORE_CONFIG.whatsappPhone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f3efe7] text-[#111c24]">
      <section aria-label="Верхняя плашка" className="w-full overflow-hidden bg-white">
        <img
          src="/photo_5301147120230409143_y.jpg"
          alt="Вкусы Каспия"
          className="h-[180px] w-full object-cover sm:h-[220px] md:h-[280px]"
        />
      </section>

      <header className="relative bg-[#0e1f29] text-white">
        <div className="pattern-lines absolute inset-0 opacity-60" />
        <div className="relative mx-auto flex min-h-[330px] max-w-[1320px] flex-col px-4 pb-8 pt-4 sm:px-6 md:min-h-[390px] md:px-10 md:pb-12 md:pt-6">
          <div className="flex items-center justify-between">
            <LogoLockup />
            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-[10px] font-bold tracking-[0.1em] text-white md:text-xs">
              <Clock3 size={13} className="text-[#dda06c]" />
              09:00–23:00
            </div>
          </div>
          <div className="mt-auto max-w-[800px]">
            <p className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.23em] text-[#dda06c] md:text-xs">
              <span className="h-px w-7 bg-[#dda06c]" />
              Локальная гастро-лавка
            </p>
            <h1 className="font-display text-[54px] font-bold leading-[0.8] tracking-[-0.04em] md:text-[88px]">Вкусы Каспия</h1>
            <p className="mt-5 max-w-[620px] text-[12px] leading-[1.55] text-white/70 md:text-[15px]">
              Рыба, морепродукты и копчёные деликатесы собственного производства · {STORE_CONFIG.city}, {STORE_CONFIG.address}
            </p>
            <button
              type="button"
              onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
              className="mt-5 inline-flex items-center gap-3 rounded-lg bg-[#c25922] px-4 py-3 text-[11px] font-extrabold text-white transition hover:bg-[#a34717] md:px-5 md:text-xs"
            >
              Смотреть витрину
              <ArrowDown size={15} />
            </button>
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-30 border-b border-[#dfd7c8] bg-[#f3efe7]/95 backdrop-blur-md" aria-label="Категории товаров">
        <div className="mx-auto flex max-w-[1320px] gap-1 overflow-x-auto px-4 py-2.5 scrollbar-none sm:px-6 md:px-10">
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-bold transition md:px-4 md:text-xs ${activeCategory === category.id ? 'bg-[#c25922] text-white' : 'text-[#59656e] hover:bg-white hover:text-[#111c24]'}`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </nav>

      <main>
        <section id="catalog" className="mx-auto max-w-[1320px] scroll-mt-14 px-4 py-10 sm:px-6 md:px-10 md:py-16">
          <div className="mb-6 flex items-end justify-between md:mb-8">
            <div>
              <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#c25922]">Витрина сегодня</p>
              <h2 className="font-display text-[40px] font-bold leading-none tracking-[-0.03em] md:text-[54px]">Выбирайте к столу</h2>
            </div>
            <span className="hidden items-center gap-1.5 text-[11px] font-semibold text-[#7c858a] md:flex">
              {filteredProducts.length} позиций <ArrowRight size={14} />
            </span>
          </div>
          <div className="grid grid-cols-2 items-stretch gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                line={cart.find((line) => line.productId === product.id)}
                onAdd={addProduct}
                onChange={changeQuantity}
              />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-4 pb-10 sm:px-6 md:px-10 md:pb-16">
          <div className="relative overflow-hidden rounded-[20px] bg-[#342a23] px-5 py-7 text-[#f9f4ec] md:px-10 md:py-9">
            <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-[#d6a071]/20" />
            <div className="absolute -right-4 -top-8 h-36 w-36 rounded-full border border-[#d6a071]/15" />
            <div className="relative grid gap-8 md:grid-cols-[1fr_1fr] md:items-end md:gap-12">
              <div>
                <div className="mb-4 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#dda06c]"><Sparkles size={14} /> На ваш вкус</div>
                <h2 className="max-w-[470px] font-display text-[40px] font-bold leading-[0.92] tracking-[-0.03em] md:text-[56px]">Собери свой набор под бюджет</h2>
                <p className="mt-4 max-w-[420px] text-[12px] leading-[1.6] text-white/60 md:text-sm">Соберём красивый набор к ужину, в подарок или к встрече с друзьями. Напишите, что положить — остальное мы сделаем сами.</p>
              </div>
              <div>
                <div className="mb-4 flex flex-wrap gap-2">
                  {budgetOptions.map((budget) => (
                    <button
                      type="button"
                      key={budget}
                      onClick={() => setCustomBudget(String(budget))}
                      className={`rounded-lg border px-4 py-2.5 text-xs font-bold transition ${customBudget === String(budget) ? 'border-[#dda06c] bg-[#dda06c] text-[#342a23]' : 'border-white/20 text-white hover:border-[#dda06c]'}`}
                    >
                      {formatCurrency(budget)}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-[1fr_1.7fr] gap-2">
                  <label className="block">
                    <span className="sr-only">Своя сумма</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={customBudget}
                      onChange={(event) => setCustomBudget(event.target.value)}
                      placeholder="Своя сумма"
                      className="h-11 w-full rounded-lg border border-white/15 bg-white/10 px-3 text-xs text-white outline-none transition placeholder:text-white/45 focus:border-[#dda06c]"
                    />
                  </label>
                  <label className="block">
                    <span className="sr-only">Пожелания к набору</span>
                    <input
                      type="text"
                      value={customWish}
                      onChange={(event) => setCustomWish(event.target.value)}
                      placeholder="Побольше вяленой, без острого..."
                      className="h-11 w-full rounded-lg border border-white/15 bg-white/10 px-3 text-xs text-white outline-none transition placeholder:text-white/45 focus:border-[#dda06c]"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={addCustomSet}
                  className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#dda06c] text-xs font-extrabold text-[#342a23] transition hover:bg-[#efbc8d]"
                >
                  Добавить набор в корзину <Plus size={15} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0e1f29] text-white">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr] md:px-10 md:py-14">
          <div>
            <LogoLockup footer />
            <p className="mt-5 max-w-[280px] text-xs leading-[1.7] text-white/55">Рыбные деликатесы собственного производства в Кизляре. Соберём к вашему столу.</p>
          </div>
          <div>
            <p className="mb-4 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#dda06c]">Заходите в гости</p>
            <div className="space-y-3 text-xs text-white/75">
              <a href={`tel:${STORE_CONFIG.phoneTel}`} className="flex items-center gap-2 transition hover:text-white"><Phone size={15} /> {STORE_CONFIG.phoneDisplay}</a>
              <p className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0" /> {STORE_CONFIG.city}, {STORE_CONFIG.address}</p>
              <p className="flex items-center gap-2"><Clock3 size={15} /> 09:00–23:00, ежедневно</p>
            </div>
          </div>
          <div>
            <p className="mb-4 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#dda06c]">Мы на связи</p>
            <div className="flex flex-col items-start gap-3">
              <a href="https://yandex.ru/maps/?text=Кизляр%20ул.%20Победы%2056%2F2" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2.5 text-xs font-bold transition hover:border-[#dda06c] hover:text-[#dda06c]"><Navigation size={15} /> Маршрут на Яндекс Картах</a>
              <a href={STORE_CONFIG.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-white/75 transition hover:text-white"><Instagram size={15} /> {STORE_CONFIG.instagramHandle}</a>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-[10px] text-white/35">Вкусы Каспия · Кизляр</div>
      </footer>

      {cart.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 md:hidden">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="flex w-full items-center justify-between rounded-xl bg-[#0e1f29] px-4 py-3.5 text-white shadow-[0_8px_28px_rgba(14,31,41,0.25)]"
          >
            <span className="flex items-center gap-2 text-xs font-bold"><ShoppingBag size={17} /> Корзина <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c25922] px-1.5 text-[10px]">{cartCount}</span></span>
            <span className="flex items-center gap-2 text-xs font-extrabold tabular-nums">{formatCurrency(cartTotal)} <ArrowRight size={15} /></span>
          </button>
        </div>
      )}

      {cart.length > 0 && (
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="fixed bottom-6 right-6 z-30 hidden items-center gap-2 rounded-full bg-[#0e1f29] px-4 py-3 text-xs font-bold text-white shadow-[0_8px_28px_rgba(14,31,41,0.2)] transition hover:bg-[#1a3442] md:flex"
        >
          <ShoppingBag size={16} /> Корзина · {formatCurrency(cartTotal)}
        </button>
      )}

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#0e1f29]/65 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)}>
          <aside
            className="absolute inset-x-0 bottom-0 flex max-h-[92vh] flex-col overflow-hidden rounded-t-[22px] bg-[#f3efe7] text-[#111c24] md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[500px] md:rounded-none md:rounded-l-[22px]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#dfd7c8] px-5 py-4 md:px-7">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#c25922]">Оформление</p>
                <h2 className="font-display text-[32px] font-bold leading-none">Ваша корзина</h2>
              </div>
              <button type="button" onClick={() => setIsDrawerOpen(false)} aria-label="Закрыть корзину" className="rounded-full p-2 text-[#59656e] transition hover:bg-white hover:text-[#111c24]"><X size={20} /></button>
            </div>
            <div className="overflow-y-auto px-5 py-5 md:px-7">
              <div className="space-y-3">
                {cart.map((line) => (
                  <div key={line.id} className="rounded-xl border border-[#dfd7c8] bg-white p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold leading-[1.35]">{line.name}</p>
                        <p className="mt-1 text-[10px] text-[#7c858a]">{formatCurrency(line.price)} {line.unitType === 'weight' ? '/ кг' : `/ ${line.unitType === 'set' ? 'сет' : 'шт'}`}</p>
                        {line.customWish && <p className="mt-1 text-[10px] text-[#c25922]">Пожелание: {line.customWish}</p>}
                      </div>
                      <button type="button" onClick={() => removeLine(line.id)} aria-label={`Удалить ${line.name}`} className="p-1 text-[#a0a5a5] transition hover:text-[#c25922]"><X size={15} /></button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex h-8 items-center rounded-lg bg-[#f3efe7]">
                        <button type="button" onClick={() => changeQuantity(line.id, -line.step)} className="flex h-8 w-8 items-center justify-center text-[#59656e] hover:text-[#c25922]"><Minus size={13} /></button>
                        <span className="min-w-[52px] text-center text-[11px] font-bold tabular-nums">{formatQuantity(line.unitType, line.quantity)}</span>
                        <button type="button" onClick={() => changeQuantity(line.id, line.step)} className="flex h-8 w-8 items-center justify-center text-[#c25922]"><Plus size={13} /></button>
                      </div>
                      <span className="text-sm font-extrabold tabular-nums">{formatCurrency(getLineTotal(line))}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="my-5 border-t border-dashed border-[#cfc5b5] pt-4">
                <div className="flex items-end justify-between">
                  <div><p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#7c858a]">Итого ориентировочно</p><p className="mt-1 text-[10px] text-[#7c858a]">Точный вес и итоговую сумму подтвердим при сборке</p></div>
                  <span className="text-xl font-extrabold tabular-nums text-[#c25922]">{formatCurrency(cartTotal)}</span>
                </div>
              </div>

              <form onSubmit={submitOrder} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-[#59656e]">Ваше имя</span><input required value={customerName} onChange={(event) => setCustomerName(event.target.value)} className="h-11 w-full rounded-lg border border-[#dfd7c8] bg-white px-3 text-xs outline-none transition focus:border-[#c25922]" placeholder="Как к вам обращаться" /></label>
                  <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-[#59656e]">Телефон</span><input required type="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} className="h-11 w-full rounded-lg border border-[#dfd7c8] bg-white px-3 text-xs outline-none transition focus:border-[#c25922]" placeholder="+7 ..." /></label>
                </div>
                <div>
                  <span className="mb-1.5 block text-[10px] font-bold text-[#59656e]">Как получить заказ</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setDeliveryType('pickup')} className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-3 text-[10px] font-bold transition ${deliveryType === 'pickup' ? 'border-[#c25922] bg-[#fff8f2] text-[#c25922]' : 'border-[#dfd7c8] bg-white text-[#59656e]'}`}><PackageCheck size={14} /> Самовывоз</button>
                    <button type="button" onClick={() => setDeliveryType('delivery')} className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-3 text-[10px] font-bold transition ${deliveryType === 'delivery' ? 'border-[#c25922] bg-[#fff8f2] text-[#c25922]' : 'border-[#dfd7c8] bg-white text-[#59656e]'}`}><Truck size={14} /> Доставка</button>
                  </div>
                  <p className="mt-2 text-[10px] text-[#7c858a]">{deliveryType === 'pickup' ? `Самовывоз · ${STORE_CONFIG.address}` : 'Доставка по Кизляру'}</p>
                </div>
                {deliveryType === 'delivery' && <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-[#59656e]">Адрес и ориентир</span><input required value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} className="h-11 w-full rounded-lg border border-[#dfd7c8] bg-white px-3 text-xs outline-none transition focus:border-[#c25922]" placeholder="Улица, дом, ориентир" /></label>}
                <div>
                  <span className="mb-1.5 block text-[10px] font-bold text-[#59656e]">Как подготовить</span>
                  <div className="flex flex-wrap gap-1.5">{preferenceOptions.map((preference) => <button type="button" key={preference} onClick={() => togglePreference(preference)} className={`rounded-full border px-3 py-2 text-[10px] font-bold transition ${preferences.includes(preference) ? 'border-[#c25922] bg-[#c25922] text-white' : 'border-[#dfd7c8] bg-white text-[#59656e] hover:border-[#c25922]'}`}>{preferences.includes(preference) && <Check size={12} className="mr-1 inline" />}{preference}</button>)}</div>
                </div>
                <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-[#59656e]">Комментарий или удобное время</span><textarea value={orderComment} onChange={(event) => setOrderComment(event.target.value)} rows={3} className="w-full resize-none rounded-lg border border-[#dfd7c8] bg-white px-3 py-3 text-xs outline-none transition focus:border-[#c25922]" placeholder="Например, подготовить к 18:00" /></label>
                <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1d8a4e] text-xs font-extrabold text-white transition hover:bg-[#166e3e]"><MessageCircle size={17} /> Отправить заказ в WhatsApp</button>
                <p className="flex items-start gap-2 pb-2 text-[10px] leading-[1.5] text-[#7c858a]"><ChevronDown size={13} className="mt-0.5 shrink-0" /> После отправки мы свяжемся с вами, уточним наличие, точный вес и время готовности.</p>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
