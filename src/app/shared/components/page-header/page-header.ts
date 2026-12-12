import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectorYears } from '../selector-years/selector-years';
import { GoBackButton } from '../go-back-button/go-back-button';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule, FormsModule, SelectorYears, GoBackButton],
  templateUrl: './page-header.html',
  styleUrls: ['./page-header.css']
})
export class PageHeader {
  @Input() title!: string;
  @Input() subtitle?: string;
  @Input() years: number[] = [];
  @Input() selectedYear!: number;
  @Input() isInline!: boolean;
  @Input() showBackButton = false;
  @Output() selectedYearChange = new EventEmitter<number>();

  onYearChange(year: number) {
    this.selectedYearChange.emit(year);
  }
}
