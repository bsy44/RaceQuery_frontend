import { Component, DOCUMENT, inject } from '@angular/core';
import {Header} from './core/components/header/header';
import {NavigationEnd, Router, RouterOutlet} from '@angular/router';
import {Footer} from './core/components/footer/footer';
import {filter} from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [
    Header,
    RouterOutlet,
    Footer,

  ],
  standalone: true,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  constructor() {
    // index.html sert toutes les routes : l'URL canonique suit la page affichée (/home = l'accueil)
    const canonical = inject(DOCUMENT).querySelector('link[rel="canonical"]');
    inject(Router).events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      const path = e.urlAfterRedirects.split(/[?#]/)[0];
      canonical?.setAttribute('href', 'https://racequery.fr' + (path === '/home' ? '/' : path));
    });
  }
}
