import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RecentlyViewed } from './components/recently-viewed/recently-viewed';
import { ShopService } from './services/shop-service';

@Component({
  selector: 'app-root',
  imports: [RecentlyViewed],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('subjects');
  protected shopService = inject(ShopService);

  public cart = toSignal(this.shopService.cart$, { requireSync: true });
  public products = this.shopService.products;
  public isCartOpen = signal(false);
  public showRecentlyViewed = signal(false);

  public cartCount = computed(() => this.cart().length);
  public totalPrice = computed(() =>
    this.cart().reduce((sum, item) => sum + item.price, 0),
  );
}
