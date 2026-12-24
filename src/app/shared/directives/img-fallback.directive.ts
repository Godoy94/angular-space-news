import { Directive, ElementRef, inject } from '@angular/core';

const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 800 450\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#1a2140\"/><stop offset=\"1\" stop-color=\"#0b0f22\"/></linearGradient></defs><rect width=\"800\" height=\"450\" fill=\"url(#g)\"/><circle cx=\"400\" cy=\"215\" r=\"70\" fill=\"#6d5efc\" opacity=\".55\"/><ellipse cx=\"400\" cy=\"215\" rx=\"130\" ry=\"28\" fill=\"none\" stroke=\"#38d6ff\" stroke-width=\"8\" opacity=\".7\" transform=\"rotate(-18 400 215)\"/><text x=\"400\" y=\"350\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"30\" fill=\"#9aa4c4\">Imagem indisponível</text></svg>");

/** Alguns veículos bloqueiam hotlink das imagens; troca por um placeholder quando o carregamento falha. */
@Directive({
  selector: 'img[appImgFallback]',
  host: { '(error)': 'onError()' },
})
export class ImgFallbackDirective {
  private readonly el = inject<ElementRef<HTMLImageElement>>(ElementRef);

  onError(): void {
    const img = this.el.nativeElement;
    if (img.src.startsWith('data:')) return;
    img.src = PLACEHOLDER;
    img.classList.add('img-fallback');
  }
}
