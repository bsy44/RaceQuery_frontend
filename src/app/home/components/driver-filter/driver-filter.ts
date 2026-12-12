import { Component, computed, ElementRef, HostListener, inject, input, model, signal } from '@angular/core';

export interface DriverOption {
  id: string;
  name: string;
  team: string;
  color: string;
}

/** Menu déroulant multi-sélection. Une sélection vide signifie « tous les pilotes ». */
@Component({
  selector: 'app-driver-filter',
  standalone: true,
  templateUrl: './driver-filter.html',
  styleUrl: './driver-filter.css'
})
export class DriverFilter {
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  readonly options = input.required<DriverOption[]>();
  readonly selected = model<string[]>([]);

  readonly isOpen = signal(false);
  readonly selectedOptions = computed(() => this.options().filter(o => this.selected().includes(o.id)));
  readonly label = computed(() => {
    const count = this.selectedOptions().length;
    if (count === 0) return 'Tous les pilotes';
    return count === 1 ? this.selectedOptions()[0].name : `${count} pilotes`;
  });

  toggle(id: string) {
    this.selected.update(ids => ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]);
  }

  clear() {
    this.selected.set([]);
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: Event) {
    // composedPath : la cible a pu être retirée du DOM par le clic (puce supprimée)
    if (!event.composedPath().includes(this.host.nativeElement)) {
      this.isOpen.set(false);
    }
  }

  @HostListener('keydown.escape')
  close() {
    this.isOpen.set(false);
  }
}
