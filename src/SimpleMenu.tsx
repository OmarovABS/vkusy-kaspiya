import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Minus, Plus, ShoppingBag, X, MapPin, Clock3, MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '@/config/store';
import { products, type Product, type ProductUnitType } from '@/data/products';

type CategoryKey = 'all' | 'sets' | 'smoked' | 'dried' | 'fresh';
type CartLine = {
  id: string;
  productId: string;
  name: string;
  unitType: ProductUnitType;
  step: number;
  quantity: number;
  price: number;
};

const categories: { id: CategoryKey; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'sets', label: 'Сеты' },
  { id: 'smoked', label: 'Копчёное' },
  { id: 'dried', label: 'Вяленое' },
  { id: 'fresh', label: 'Свежая рыба' },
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
  const [cart, setCart] = useState<CartLine[]>(getStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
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

  const visible = useMemo(
    () => category === 'all' ? products : products.filter((item) => item.category === category),
    [category],
  );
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

  const submit = (event: FormEvent) => {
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

  return (
    <div className="simple-app">
      <header className="simple-header">
        <div className="header-inner">
          <img className="brand-logo" src={STORE_CONFIG.logoUrl} alt="Вкусы Каспия" />
          <div className="header-info">
            <div><MapPin size={15} /> {STORE_CONFIG.address}</div>
            <div><Clock3 size={15} /> 09:00—23:00</div>
          </div>
        </div>
      </header>

      <nav className="category-bar" aria-label="Категории">
        <div className="category-inner">
          {categories.map((item) => (
            <button key={item.id} type="button" onClick={() => setCategory(item.id)} className={category === item.id ? 'active' : ''}>
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="menu-main">
        <div className="menu-title">
          <h1>{categories.find((item) => item.id === category)?.label}</h1>
          <span>{visible.length} поз.</span>
        </div>
        <div className="product-grid">
          {visible.map((product) => {
            const line = cart.find((item) => item.productId === product.id);
            const qty = line?.quantity ?? 0;
            return (
              <article className="product-card" key={product.id}>
                <div className="product-photo">
                  <img src={product.image} alt={product.name} loading="lazy" />
                  {!product.inStock && <span className="sold-out">Нет в наличии</span>}
                </div>
                <div className="product-body">
                  <h2>{product.name}</h2>
                  <div className="product-bottom">
                    <p className="price">
                      {product.unitType === 'weight' ? `${money(product.price)} / кг` : money(product.price)}
                      {product.unitType !== 'weight' && <small> / {product.unitLabel}</small>}
                    </p>
                    {qty > 0 && line ? (
                      <div className="qty-control">
                        <button type="button" aria-label="Уменьшить" onClick={() => change(line.id, -product.step)}><Minus size={16} /></button>
                        <span>{quantityText(product.unitType, qty)}</span>
                        <button type="button" aria-label="Увеличить" onClick={() => change(line.id, product.step)}><Plus size={16} /></button>
                      </div>
                    ) : (
                      <button type="button" className="add-button" disabled={!product.inStock} onClick={() => add(product)}>
                        <Plus size={16} /> Добавить
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {cart.length > 0 && (
        <button type="button" className="floating-cart" onClick={() => setCartOpen(true)}>
          <span><ShoppingBag size={18} /> Корзина · {count}</span>
          <strong>{money(total)}</strong>
        </button>
      )}

      {cartOpen && (
        <div className="cart-overlay" onMouseDown={(event) => event.target === event.currentTarget && setCartOpen(false)}>
          <aside className="cart-panel">
            <div className="cart-head">
              <h2>Корзина</h2>
              <button type="button" aria-label="Закрыть" onClick={() => setCartOpen(false)}><X size={22} /></button>
            </div>
            <div className="cart-content">
              <div className="cart-lines">
                {cart.map((line) => (
                  <div className="cart-line" key={line.id}>
                    <div className="cart-line-top">
                      <h3>{line.name}</h3>
                      <button type="button" aria-label="Удалить" onClick={() => setCart((current) => current.filter((item) => item.id !== line.id))}><X size={16} /></button>
                    </div>
                    <div className="cart-line-bottom">
                      <div className="qty-control small">
                        <button type="button" onClick={() => change(line.id, -line.step)}><Minus size={14} /></button>
                        <span>{quantityText(line.unitType, line.quantity)}</span>
                        <button type="button" onClick={() => change(line.id, line.step)}><Plus size={14} /></button>
                      </div>
                      <strong>{money(lineTotal(line))}</strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-total"><span>Итого</span><strong>{money(total)}</strong></div>

              <form className="order-form" onSubmit={submit}>
                <label>Имя<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Как к вам обращаться" /></label>
                <label>Телефон<input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+7 ..." /></label>
                <div className="delivery-options">
                  <button type="button" className={!delivery ? 'selected' : ''} onClick={() => setDelivery(false)}>Самовывоз</button>
                  <button type="button" className={delivery ? 'selected' : ''} onClick={() => setDelivery(true)}>Доставка</button>
                </div>
                {delivery && <label>Адрес<input required value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Улица, дом" /></label>}
                <label>Комментарий<textarea rows={2} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Желаемое время или пожелания" /></label>
                <button type="submit" className="whatsapp-button"><MessageCircle size={18} /> Отправить в WhatsApp</button>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
