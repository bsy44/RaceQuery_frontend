import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-tyre',
  templateUrl: './tyre.html',
  styleUrls: ['../../styles/tyre-colors.css', './tyre.css'],
  host: { '[title]': 'compound' }
})
export class Tyre {
  @Input() compound = '';

  get letter(): string {
    const t = this.compound?.toUpperCase() ?? '';
    if (t.includes('SOFT')) return 'S';
    if (t.includes('MEDIUM')) return 'M';
    if (t.includes('HARD')) return 'H';
    if (t.includes('INTER')) return 'I';
    if (t.includes('WET')) return 'W';
    if (t.includes('TEST_UNKNOWN')) return 'T';
    return '?';
  }
}
