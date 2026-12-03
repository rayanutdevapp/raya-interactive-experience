import { ArrowUpRight, Download } from 'lucide-react';
import PageFrame from '../../app/PageFrame';

interface CatalogScreenProps { onHome: () => void }

const catalogPdf = '/catalogues/catalogue-rayanuts-2026.pdf';

export default function CatalogScreen({ onHome }: CatalogScreenProps) {
  return (
    <PageFrame eyebrow="CATALOGUE RAYA · ÉDITION 2026" title="Découvrez nos produits" description="Consultez le catalogue officiel Raya directement sur cette page." onHome={onHome}>
      <div className="pdf-actions">
        <span>Catalogue produits original · format PDF</span>
        <div className="pdf-action-links">
          <a href={catalogPdf} target="_blank" rel="noreferrer">Ouvrir séparément <ArrowUpRight size={17} /></a>
          <a href={catalogPdf} download>Télécharger <Download size={17} /></a>
        </div>
      </div>
      <section className="pdf-viewer-shell" aria-label="Catalogue officiel Raya">
        <iframe className="pdf-viewer" title="Catalogue produits Raya 2026" src={catalogPdf} />
      </section>
    </PageFrame>
  );
}
