import { Component, signal } from '@angular/core';
import { RecentlyViewed } from './components/recently-viewed/recently-viewed';

@Component({
  selector: 'app-root',
  imports: [RecentlyViewed],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('subjects');
}
