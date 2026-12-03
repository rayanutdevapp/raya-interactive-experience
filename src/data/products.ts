export interface Product {
  id: number;
  name: string;
  shortName: string;
  category: string;
  productUrl: string;
  color: string;
}

export const products: Product[] = [
  { id: 1, name: 'Mix Gold', shortName: 'Mix Gold', category: 'Mix Premium', productUrl: 'https://raya-foods.com/fr/produits/mix-gold', color: '#d4af37' },
  { id: 2, name: 'Mix Classic', shortName: 'Classic', category: 'Mix Premium', productUrl: 'https://raya-foods.com/fr/produits/mix-classic', color: '#c5a059' },
  { id: 3, name: 'Mix Energy', shortName: 'Energy', category: 'Mix Premium', productUrl: 'https://raya-foods.com/fr/produits/mix-energy', color: '#e67e22' },
  { id: 4, name: 'Amandes Grillées', shortName: 'Amandes', category: 'Fruits secs', productUrl: 'https://raya-foods.com/fr/produits/amandes', color: '#a0522d' },
  { id: 5, name: 'Noix de Cajou', shortName: 'Cajou', category: 'Fruits secs', productUrl: 'https://raya-foods.com/fr/produits/noix-de-cajou', color: '#edc9af' },
  { id: 6, name: 'Pistaches Grillées', shortName: 'Pistache', category: 'Fruits secs', productUrl: 'https://raya-foods.com/fr/produits/pistache', color: '#93c572' },
  { id: 7, name: 'Chocas Clusters', shortName: 'Clusters', category: 'Snacks', productUrl: 'https://raya-foods.com/fr/produits/clusters', color: '#8b4513' },
  { id: 8, name: 'Cluster Boîte', shortName: 'Cluster Box', category: 'Snacks', productUrl: 'https://raya-foods.com/fr/produits/cluster-boite', color: '#d2691e' },
  { id: 9, name: 'Nutsy Amandes', shortName: 'Nutsy Amande', category: 'Barres', productUrl: 'https://raya-foods.com/fr/produits/nutsy-amandes', color: '#deb887' },
  { id: 10, name: 'Nutsy Noisettes', shortName: 'Nutsy Noisette', category: 'Barres', productUrl: 'https://raya-foods.com/fr/produits/nutsy-noisettes', color: '#cd853f' },
  { id: 11, name: 'Nutsy Raisin Sec', shortName: 'Nutsy Raisin', category: 'Barres', productUrl: 'https://raya-foods.com/fr/produits/nutsy-raisin-sec', color: '#704080' },
  { id: 12, name: 'Cajou Sans Sel', shortName: 'Cajou Doux', category: 'Sans sel', productUrl: 'https://raya-foods.com/fr/produits/noix-de-cajou-sans-sel', color: '#f4a460' },
  { id: 13, name: 'Amandes Sans Sel', shortName: 'Amande Doux', category: 'Sans sel', productUrl: 'https://raya-foods.com/fr/produits/amandes-sans-sel', color: '#bc8f8f' },
  { id: 14, name: 'Pistaches Sans Sel', shortName: 'Pistache Doux', category: 'Sans sel', productUrl: 'https://raya-foods.com/fr/produits/pistaches-sans-sel', color: '#7ba05b' },
  { id: 15, name: 'Graines de Tournesol', shortName: 'Tournesol', category: 'Graines', productUrl: 'https://raya-foods.com/fr/produits/graines-de-tournesol', color: '#e0b326' },
  { id: 16, name: 'Pop Corn Caramel', shortName: 'Pop Corn', category: 'Snacks', productUrl: 'https://raya-foods.com/fr/produits/pop-corn-caramel', color: '#ffa500' },
  { id: 17, name: 'Chocas au Lait', shortName: 'Chocas Lait', category: 'Chocolats', productUrl: 'https://raya-foods.com/fr/produits/chocas-au-lait', color: '#704214' },
  { id: 18, name: 'Chocas Noir', shortName: 'Chocas Noir', category: 'Chocolats', productUrl: 'https://raya-foods.com/fr/produits/chocas-noir', color: '#3b2219' },
];
