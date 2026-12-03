import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import PageFrame from '../../app/PageFrame';
import { products } from '../../data/products';

interface CatalogScreenProps { onHome: () => void }

export default function CatalogScreen({ onHome }: CatalogScreenProps) {
  const [category, setCategory] = useState('Tous');
  const [query, setQuery] = useState('');
  const categories = ['Tous', ...new Set(products.map((product) => product.category))];
  const visibleProducts = useMemo(() => products.filter((product) =>
    (category === 'Tous' || product.category === category)
      && product.name.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr')),
  ), [category, query]);

  return (
    <PageFrame eyebrow="LE CATALOGUE RAYA" title="À chacun son plaisir" description="Explorez les produits Raya et ouvrez leur fiche pour en savoir plus." onHome={onHome}>
      <section className="catalog-tools" aria-label="Filtres du catalogue">
        <label className="search-box"><Search size={19} /><span className="sr-only">Rechercher un produit</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un produit" /></label>
        <div className="filter-list">{categories.map((item) => <button key={item} className={`filter-chip ${category === item ? 'active' : ''}`} type="button" onClick={() => setCategory(item)}>{item}</button>)}</div>
      </section>
      <section className="product-grid" aria-live="polite">
        {visibleProducts.map((product) => <article className="product-card" key={product.id}>
          <div className="product-art" style={{ background: `linear-gradient(140deg, ${product.color}, #f4e4c9 92%)` }}>
            <span className="product-category">{product.category}</span><span className="product-number">RAYA · {String(product.id).padStart(2, '0')}</span>
            <span className="product-art-name">{product.shortName}</span>
          </div>
          <div className="product-card-copy"><span className="product-kicker">{product.category}</span><h2>{product.name}</h2><a href={product.productUrl} target="_blank" rel="noreferrer">Voir la fiche produit <ArrowUpRight size={17} /></a></div>
        </article>)}
        {visibleProducts.length === 0 && <p className="empty-state">Aucun produit ne correspond à cette recherche.</p>}
      </section>
    </PageFrame>
  );
}
