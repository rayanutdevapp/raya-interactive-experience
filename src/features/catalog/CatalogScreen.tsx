import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, TouchEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import PageFrame from '../../app/PageFrame';

interface CatalogScreenProps { onHome: () => void }

const catalogPdf = `${import.meta.env.BASE_URL}catalogues/catalogue-rayanuts-2026.pdf`;
GlobalWorkerOptions.workerSrc = workerUrl;

export default function CatalogScreen({ onHome }: CatalogScreenProps) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const task = getDocument({ url: catalogPdf });
    let active = true;
    task.promise.then((document) => {
      if (!active) return;
      setPdf(document);
      setPageCount(document.numPages);
      setLoading(false);
    }).catch(() => {
      if (active) {
        setLoading(false);
        setPageError(true);
      }
    });
    return () => {
      active = false;
      void task.destroy();
    };
  }, []);

  useEffect(() => {
    const container = viewerRef.current;
    if (!container) return;
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(Math.floor(entries[0]?.contentRect.width ?? 0));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pdf || !containerWidth || !canvasRef.current) return;
    const document = pdf;
    let active = true;
    let renderTask: ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | undefined;
    setLoading(true);
    setPageError(false);

    async function drawPage() {
      const page = await document.getPage(pageNumber);
      if (!active || !canvasRef.current) return;
      const naturalViewport = page.getViewport({ scale: 1 });
      const fitScale = Math.min(containerWidth / naturalViewport.width, 1.5);
      const outputScale = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: fitScale * outputScale });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas indisponible');

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.style.width = `${Math.ceil(viewport.width / outputScale)}px`;
      canvas.style.height = `${Math.ceil(viewport.height / outputScale)}px`;
      renderTask = page.render({ canvas, canvasContext: context, viewport });
      await renderTask.promise;
      if (active) setLoading(false);
    }

    drawPage().catch((error: unknown) => {
      if (!active || (error instanceof Error && error.name === 'RenderingCancelledException')) return;
      setLoading(false);
      setPageError(true);
    });

    return () => {
      active = false;
      renderTask?.cancel();
    };
  }, [pdf, pageNumber, containerWidth]);

  function goToPage(nextPage: number) {
    setPageNumber(Math.max(1, Math.min(pageCount, nextPage)));
  }

  function onCarouselKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowLeft') goToPage(pageNumber - 1);
    if (event.key === 'ArrowRight') goToPage(pageNumber + 1);
  }

  function onTouchEnd(event: TouchEvent<HTMLElement>) {
    if (touchStartX.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX.current;
    if (distance > 45) goToPage(pageNumber - 1);
    if (distance < -45) goToPage(pageNumber + 1);
    touchStartX.current = null;
  }

  return (
    <PageFrame eyebrow="CATALOGUE RAYA · ÉDITION 2026" title="Découvrez nos produits" description="Feuilletez le catalogue officiel, page par page." onHome={onHome}>
      <div className="pdf-actions">
        <span>Catalogue original · {pageCount || '…'} pages</span>
        <div className="pdf-action-links">
          <a href={catalogPdf} target="_blank" rel="noreferrer">Ouvrir le PDF <ArrowUpRight size={17} /></a>
          <a href={catalogPdf} download>Télécharger <Download size={17} /></a>
        </div>
      </div>
      <section className="pdf-carousel" aria-roledescription="carrousel" aria-label="Catalogue officiel Raya">
        <div
          className="pdf-page-stage"
          ref={viewerRef}
          tabIndex={0}
          onKeyDown={onCarouselKeyDown}
          onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX; }}
          onTouchEnd={onTouchEnd}
        >
          {loading && <div className="pdf-loading" role="status">Préparation de la page…</div>}
          {pageError
            ? <div className="pdf-loading pdf-error" role="alert">Le PDF ne peut pas être affiché. Ouvrez-le ou téléchargez-le avec les boutons ci-dessus.</div>
            : <canvas className="pdf-page-canvas" ref={canvasRef} aria-label={`Page ${pageNumber} sur ${pageCount}`} />}
        </div>
        <div className="pdf-carousel-controls">
          <button type="button" onClick={() => goToPage(pageNumber - 1)} disabled={pageNumber <= 1 || pageCount === 0}><ArrowLeft size={18} /><span>Précédente</span></button>
          <span className="pdf-page-count">Page <strong>{pageNumber}</strong> sur <strong>{pageCount || '…'}</strong></span>
          <button type="button" onClick={() => goToPage(pageNumber + 1)} disabled={pageNumber >= pageCount || pageCount === 0}><span>Suivante</span><ArrowRight size={18} /></button>
        </div>
        {pageCount > 1 && <nav className="pdf-page-dots" aria-label="Choisir une page">{Array.from({ length: pageCount }, (_, index) => index + 1).map((page) =>
          <button key={page} className={page === pageNumber ? 'active' : ''} type="button" onClick={() => goToPage(page)} aria-label={`Aller à la page ${page}`} aria-current={page === pageNumber ? 'page' : undefined} />,
        )}</nav>}
      </section>
    </PageFrame>
  );
}

