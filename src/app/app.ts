import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './shared/components/header/header';
import { OfflineBanner } from './shared/components/offline-banner/offline-banner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, OfflineBanner],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
