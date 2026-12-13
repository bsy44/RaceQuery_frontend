import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Card } from '../../shared/card/card';

interface FeatureShortcut {
  title: string;
  desc: string;
  route: string;
  /** Classe Font Awesome. */
  icon: string;
  enabled: boolean;
}

@Component({
  selector: 'app-feature-shortcuts',
  standalone: true,
  imports: [RouterLink, Card],
  templateUrl: './feature-shortcuts.html',
  styleUrls: ['./feature-shortcuts.css']
})
export class FeatureShortcuts {
  features: FeatureShortcut[] = [
    {
      title: 'Évolution du championnat',
      desc: 'Suivez la progression des points round par round.',
      route: '/standings/evolution',
      icon: 'fa-chart-line',
      enabled: true,
    },
    {
      title: 'Face à face',
      desc: 'Comparez deux pilotes sur une saison.',
      route: '/pilotes/face-to-face',
      icon: 'fa-user-group',
      enabled: true,
    },
  ];
}
