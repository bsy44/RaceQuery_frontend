import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface FeatureShortcut {
  title: string;
  desc: string;
  route: string;
  iconPath: string;
  enabled: boolean;
}

@Component({
  selector: 'app-feature-shortcuts',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './feature-shortcuts.html',
  styleUrls: ['./feature-shortcuts.css']
})
export class FeatureShortcuts {
  features: FeatureShortcut[] = [
    {
      title: 'Évolution du championnat',
      desc: 'Suivez la progression des points round par round.',
      route: '/standings/evolution',
      iconPath: 'M22 12 L18 12 L15 21 L9 3 L6 12 L2 12',
      enabled: true,
    },
    {
      title: 'Face à face',
      desc: 'Comparez deux pilotes sur une saison.',
      route: '/pilotes/face-to-face',
      iconPath: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M23 21v-2a4 4 0 0 1 0-3.87 M16 3.13a4 4 0 0 1 0 7.75 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
      enabled: false,
    },
  ];
}
