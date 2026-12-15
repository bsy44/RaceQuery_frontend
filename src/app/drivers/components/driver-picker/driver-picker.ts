import { Component, computed, ElementRef, HostListener, inject, input, output, signal } from '@angular/core';
import { DriverModel } from '../../models/driver.model';

export interface TeamGroup {
  id: string;
  name: string;
  color: string;
  drivers: DriverModel[];
}

/** Menu déroulant de choix d'un pilote, groupé par écurie, au style du sélecteur d'années. */
@Component({
  selector: 'app-driver-picker',
  standalone: true,
  templateUrl: './driver-picker.html',
  styleUrl: './driver-picker.css'
})
export class DriverPicker {
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  readonly teams = input.required<TeamGroup[]>();
  readonly selectedId = input.required<string>();
  readonly label = input.required<string>();
  readonly selectedIdChange = output<string>();

  readonly isOpen = signal(false);
  readonly selectedName = computed(() =>
    this.teams().flatMap(team => team.drivers).find(d => d.driverId === this.selectedId())?.fullName
  );

  choose(driverId: string) {
    this.isOpen.set(false);
    if (driverId !== this.selectedId()) {
      this.selectedIdChange.emit(driverId);
    }
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: Event) {
    if (!event.composedPath().includes(this.host.nativeElement)) {
      this.isOpen.set(false);
    }
  }

  @HostListener('keydown.escape')
  close() {
    this.isOpen.set(false);
  }
}
