import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: 'img[appImgFallback]',
  standalone: true
})
export class ImgFallbackDirective {
  /** Image de repli, ou plusieurs à essayer dans l'ordre. */
  @Input() appImgFallback: string | string[] = '';

  constructor(private el: ElementRef) {}

  @HostListener('error')
  onError() {
    const picture = this.el.nativeElement.closest('picture');
    if (picture) {
      picture.querySelectorAll('source').forEach((source: HTMLSourceElement) => {
        source.removeAttribute('srcset');
      });
    }

    const fallbacks = [this.appImgFallback].flat();
    const next = fallbacks[fallbacks.indexOf(this.el.nativeElement.getAttribute('src')) + 1];
    if (next) {
      this.el.nativeElement.src = next;
    }
  }
}
