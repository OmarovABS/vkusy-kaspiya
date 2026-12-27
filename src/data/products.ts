export type ProductCategory = 'sets' | 'smoked' | 'dried' | 'fresh';
export type ProductUnitType = 'weight' | 'piece' | 'set';

export interface Product {
  id: string;
  category: ProductCategory;
  name: string;
  image: string;
  badge?: string;
  inStock: boolean;
  unitType: ProductUnitType;
  price: number;
  step: number;
  minQty: number;
  unitLabel: string;
  isDemo: boolean;
}

export const products: Product[] = [
  {
    id: 'ready-set',
    category: 'sets',
    name: 'Готовый сет',
    image: 'https://images.pexels.com/photos/5605711/pexels-photo-5605711.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Хит',
    inStock: true,
    unitType: 'set',
    price: 800,
    step: 1,
    minQty: 1,
    unitLabel: 'сет',
    isDemo: false,
  },
  {
    id: 'smoked-balyk',
    category: 'smoked',
    name: 'Балык холодного копчения',
    image: 'https://images.pexels.com/photos/31043029/pexels-photo-31043029.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Пример',
    inStock: true,
    unitType: 'weight',
    price: 1800,
    step: 200,
    minQty: 200,
    unitLabel: 'кг',
    isDemo: true,
  },
  {
    id: 'salted-slices',
    category: 'fresh',
    name: 'Нарезка слабосолёная',
    image: 'https://images.pexels.com/photos/36734954/pexels-photo-36734954.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Пример',
    inStock: true,
    unitType: 'weight',
    price: 1600,
    step: 300,
    minQty: 300,
    unitLabel: 'кг',
    isDemo: true,
  },
  {
    id: 'fresh-fish',
    category: 'fresh',
    name: 'Свежая рыба',
    image: 'https://images.pexels.com/photos/20121107/pexels-photo-20121107.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Пример',
    inStock: false,
    unitType: 'weight',
    price: 900,
    step: 500,
    minQty: 500,
    unitLabel: 'кг',
    isDemo: true,
  },
  {
    id: 'dried-fish',
    category: 'dried',
    name: 'Вяленая рыба',
    image: 'https://images.pexels.com/photos/30688209/pexels-photo-30688209.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Пример',
    inStock: true,
    unitType: 'weight',
    price: 1400,
    step: 500,
    minQty: 500,
    unitLabel: 'кг',
    isDemo: true,
  },
  {
    id: 'hot-smoked-mackerel',
    category: 'smoked',
    name: 'Скумбрия горячего копчения',
    image: 'https://images.pexels.com/photos/20121102/pexels-photo-20121102.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Пример',
    inStock: true,
    unitType: 'piece',
    price: 450,
    step: 1,
    minQty: 1,
    unitLabel: 'шт',
    isDemo: true,
  },
  {
    id: 'shrimp-pack',
    category: 'fresh',
    name: 'Креветки в упаковке',
    image: 'https://images.pexels.com/photos/5604826/pexels-photo-5604826.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Пример',
    inStock: true,
    unitType: 'piece',
    price: 780,
    step: 1,
    minQty: 1,
    unitLabel: 'шт',
    isDemo: true,
  },
  {
    id: 'caviar-jar',
    category: 'sets',
    name: 'Икра в баночке',
    image: 'https://images.pexels.com/photos/8599604/pexels-photo-8599604.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Пример',
    inStock: true,
    unitType: 'piece',
    price: 1200,
    step: 1,
    minQty: 1,
    unitLabel: 'шт',
    isDemo: true,
  },
];
