import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ConciergeBell, Fish, Heart, Home, LayoutGrid, MapPin, MessageCircle, Minus,
  Plus, ShoppingCart, Snowflake, UserRound, Waves, X, Clock3,
} from 'lucide-react';
import { STORE_CONFIG } from '@/config/store';
import { products, type Product, type ProductUnitType } from '@/data/products';

type CategoryKey = 'all' | 'sets' | 'smoked' | 'dried' | 'fresh';
type TabKey = 'home' | 'catalog' | 'favorites' | 'profile';
type CartLine = {
  id: string;
  productId: string;
  name: string;
  unitType: ProductUnitType;
  step: number;
  quantity: number;
  price: number;
};

const categories: { id: CategoryKey; label: string; icon: typeof Fish }[] = [
  { id: 'all', label: 'Все', icon: ConciergeBell },
  { id: 'sets', label: 'Сеты', icon: Fish },
  { id: 'smoked', label: 'Копчёное', icon: Snowflake },
  { id: 'dried', label: 'Вяленое', icon: Fish },
  { id: 'fresh', label: 'Свежая рыба', icon: Waves },
];

const money = (value: number) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
const weight = (grams: number) => grams < 1000 ? `${grams} г` : `${(grams / 1000).toLocaleString('ru-RU')} кг`;
const quantityText = (type: ProductUnitType, quantity: number) =>
  type === 'weight' ? weight(quantity) : `${quantity} ${type === 'set' ? 'сет' : 'шт'}`;
const lineTotal = (line: CartLine) =>
  line.unitType === 'weight' ? Math.round(line.price * line.quantity / 1000) : line.price * line.quantity;

function getStoredCart(): CartLine[] {
  try {
    const value = JSON.parse(localStorage.getItem('vkusy-kaspiya-cart') || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function SimpleMenu() {
  const [category, setCategory] = useState<CategoryKey>('all');
  const [tab, setTab] = useState<TabKey>('home');
  const [cart, setCart] = useState<CartLine[]>(getStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [delivery, setDelivery] = useState(false);
  const [comment, setComment] = useState('');

  useEffect(() => localStorage.setItem('vkusy-kaspiya-cart', JSON.stringify(cart)), [cart]);
  useEffect(() => {
    document.body.style.overflow = cartOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [cartOpen]);

  const visible = useMemo(() => {
    const byCategory = category === 'all' ? products : products.filter((item) => item.category === category);
    return tab === 'favorites' ? byCategory.filter((item) => favorites.includes(item.id)) : byCategory;
  }, [category, favorites, tab]);
  const total = cart.reduce((sum, line) => sum + lineTotal(line), 0);
  const count = cart.reduce((sum, line) => sum + (line.unitType === 'weight' ? 1 : line.quantity), 0);

  const add = (product: Product) => setCart((current) => {
    const existing = current.find((line) => line.productId === product.id);
    if (existing) return current.map((line) => line.id === existing.id
      ? { ...line, quantity: line.quantity + product.step }
      : line);
    return [...current, {
      id: `product-${product.id}`,
      productId: product.id,
      name: product.name,
      unitType: product.unitType,
      step: product.step,
      quantity: product.minQty,
      price: product.price,
    }];
  });

  const change = (id: string, delta: number) => setCart((current) => current.flatMap((line) => {
    if (line.id !== id) return [line];
    const product = products.find((item) => item.id === line.productId);
    const minimum = line.unitType === 'weight' ? product?.minQty ?? line.step : 1;
    const next = line.quantity + delta;
    return next < minimum ? [] : [{ ...line, quantity: next }];
  }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim() || !cart.length) return;
    const lines = cart.map((line) => `• ${line.name} — ${quantityText(line.unitType, line.quantity)} · ${money(lineTotal(line))}`).join('\n');
    const text = [
      `Здравствуйте! Хочу оформить заказ в «${STORE_CONFIG.name}».`, '', lines, '',
      `Итого: ${money(total)}`,
      `Получение: ${delivery ? `доставка, ${address.trim() || 'адрес уточнить'}` : `самовывоз, ${STORE_CONFIG.address}`}`,
      `Имя: ${name.trim()}`,
      `Телефон: ${phone.trim()}`,
      comment.trim() ? `Комментарий: ${comment.trim()}` : '',
      '', 'Точный вес и сумму подтвердим при сборке.',
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${STORE_CONFIG.whatsappPhone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const openCatalog = () => {
    setTab('catalog');
    window.setTimeout(() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };
  const toggleFavorite = (id: string) => setFavorites((current) =>
    current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const heading = tab === 'favorites' ? 'Избранное' : tab === 'profile' ? 'Профиль' :
    category === 'all' ? 'Все товары' : categories.find((item) => item.id === category)?.label ?? 'Все товары';

  return (
    <div className="reference-menu">
      <header className="reference-header">
        <div className="reference-brand">
          <div className="reference-logo"><img src={STORE_CONFIG.logoUrl} alt="" /></div>
          <div className="reference-brand-copy"><strong>Вкусы<br />Каспия</strong><span>Свежая рыбная продукция</span></div>
        </div>
        <button type="button" className="reference-cart-button" aria-label="Открыть корзину" onClick={() => setCartOpen(true)}>
          <ShoppingCart size={25} strokeWidth={2.2} />
          {count > 0 && <span>{count}</span>}
        </button>
      </header>

      {tab === 'home' && (
        <section className="fish-hero" aria-label="Наша продукция">
          <img src={products.find((item) => item.id === 'smoked-balyk')?.image} alt="Рыбные деликатесы" />
          <div className="hero-shade" />
          <div className="hero-dots"><span className="selected" /><span /><span /></div>
        </section>
      )}

      {tab !== 'profile' && (
        <>
          <nav className="reference-categories" aria-label="Категории товаров">
            {categories.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.id} type="button" onClick={() => { setCategory(item.id); setTab(tab === 'favorites' ? 'favorites' : 'catalog'); }} className={category === item.id ? 'selected' : ''}>
                  <Icon size={22} strokeWidth={2.1} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <main className="reference-main" id="catalog">
            <div className="reference-heading"><h1>{heading}</h1><span>{visible.length} позиций <ChevronRightIcon /></span></div>
            {visible.length ? (
              <div className="reference-grid">
                {visible.map((product) => {
                  const line = cart.find((item) => item.productId === product.id);
                  const qty = line?.quantity ?? 0;
                  const liked = favorites.includes(product.id);
                  const badge = product.id === 'ready-set' || product.id === 'smoked-balyk' ? 'Хит' : product.id === 'fresh-fish' ? 'Свежая' : '';
                  return (
                    <article className="reference-product" key={product.id}>
                      <div className="reference-photo">
                        <img src={product.image} alt={product.name} loading="lazy" />
                        {badge && <span className={`product-badge ${badge === 'Свежая' ? 'fresh' : ''}`}>
                          {badge === 'Свежая' ? <Waves size={14} /> : <Snowflake size={14} />} {badge}
                        </span>}
                        <button type="button" className={`favorite-button ${liked ? 'liked' : ''}`} aria-label={liked ? 'Убрать из избранного' : 'В избранное'} onClick={() => toggleFavorite(product.id)}>
                          <Heart size={25} fill={liked ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <div className="reference-product-body">
                        <h2>{product.name}</h2>
                        <p className="reference-price">{money(product.price)} <span>/ {product.unitType === 'weight' ? 'кг' : product.unitLabel}</span></p>
                        {qty > 0 && line ? (
                          <div className="reference-quantity">
                            <button type="button" aria-label="Уменьшить количество" onClick={() => change(line.id, -product.step)}><Minus size={17} /></button>
                            <span>{quantityText(product.unitType, qty)}</span>
                            <button type="button" aria-label="Увеличить количество" onClick={() => change(line.id, product.step)}><Plus size={17} /></button>
                          </div>
                        ) : (
                          <button type="button" className="reference-add" disabled={!product.inStock} onClick={() => add(product)}>
                            <Plus size={20} /> {product.inStock ? 'Добавить' : 'Нет в наличии'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : <div className="reference-empty"><Heart size={30} /><p>Пока ничего не добавлено</p><button type="button" onClick={() => { setTab('catalog'); setCategory('all'); }}>Открыть каталог</button></div>}
          </main>
        </>
      )}

      {tab === 'profile' && (
        <main className="reference-profile">
          <h1>Профиль</h1>
          <div className="profile-card"><h2>Вкусы Каспия</h2><p><MapPin size={17} /> {STORE_CONFIG.city}, {STORE_CONFIG.address}</p><p><Clock3 size={17} /> Ежедневно, 09:00—23:00</p><a href={`tel:${STORE_CONFIG.phoneTel}`}>{STORE_CONFIG.phoneDisplay}</a></div>
        </main>
      )}

      <nav className="reference-bottom-nav" aria-label="Основная навигация">
        <button type="button" className={tab === 'home' ? 'active' : ''} onClick={() => { setTab('home'); setCategory('all'); }}><Home size={25} fill={tab === 'home' ? 'currentColor' : 'none'} /><span>Главная</span></button>
        <button type="button" className={tab === 'catalog' ? 'active' : ''} onClick={openCatalog}><LayoutGrid size={25} /><span>Каталог</span></button>
        <button type="button" className={tab === 'favorites' ? 'active' : ''} onClick={() => setTab('favorites')}><Heart size={27} /><span>Избранное</span></button>
        <button type="button" className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}><UserRound size={25} /><span>Профиль</span></button>
      </nav>

      {cartOpen && (
        <div className="cart-overlay" onMouseDown={(event) => event.target === event.currentTarget && setCartOpen(false)}>
          <aside className="cart-panel">
            <div className="cart-head"><h2>Корзина</h2><button type="button" aria-label="Закрыть" onClick={() => setCartOpen(false)}><X size={22} /></button></div>
            <div className="cart-content">
              {cart.length ? <div className="cart-lines">{cart.map((line) => (
                <div className="cart-line" key={line.id}>
                  <div className="cart-line-top"><h3>{line.name}</h3><button type="button" aria-label="Удалить" onClick={() => setCart((current) => current.filter((item) => item.id !== line.id))}><X size={16} /></button></div>
                  <div className="cart-line-bottom"><div className="qty-control small"><button type="button" onClick={() => change(line.id, -line.step)}><Minus size={14} /></button><span>{quantityText(line.unitType, line.quantity)}</span><button type="button" onClick={() => change(line.id, line.step)}><Plus size={14} /></button></div><strong>{money(lineTotal(line))}</strong></div>
                </div>
              ))}</div> : <p className="empty-cart">Корзина пока пустая</p>}
              {!!cart.length && <>
                <div className="cart-total"><span>Итого</span><strong>{money(total)}</strong></div>
                <form className="order-form" onSubmit={submit}>
                  <label>Имя<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Как к вам обращаться" /></label>
                  <label>Телефон<input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+7 ..." /></label>
                  <div className="delivery-options"><button type="button" className={!delivery ? 'selected' : ''} onClick={() => setDelivery(false)}>Самовывоз</button><button type="button" className={delivery ? 'selected' : ''} onClick={() => setDelivery(true)}>Доставка</button></div>
                  {delivery && <label>Адрес<input required value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Улица, дом" /></label>}
                  <label>Комментарий<textarea rows={2} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Желаемое время или пожелания" /></label>
                  <button type="submit" className="whatsapp-button"><MessageCircle size={18} /> Отправить в WhatsApp</button>
                </form>
              </>}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function ChevronRightIcon() {
  return <span aria-hidden="true" className="chevron-right">›</span>;
}
