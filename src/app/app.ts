import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { concat, finalize, map, of, switchMap, timer } from 'rxjs';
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
  private destroyRef = inject(DestroyRef);

  public cart = toSignal(this.shopService.cart$, { requireSync: true });
  public products = this.shopService.products;
  public isCartOpen = signal(false);
  public showRecentlyViewed = signal(false);
  public isPaying = signal(false);

  public cartCount = computed(() => this.cart().length);
  public totalPrice = computed(() =>
    this.cart().reduce((sum, item) => sum + item.price, 0),
  );

  public toastMessage = toSignal(
    this.shopService.notify$.pipe(
      switchMap((message) => concat(of(message), timer(2000).pipe(map(() => undefined)))),
    ),
    { initialValue: undefined },
  );

  public onCheckout() {
    if (this.isPaying() || this.cart().length === 0) {
      return;
    }

    this.isPaying.set(true);
    this.shopService
      .checkout()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isPaying.set(false)),
      )
      .subscribe((orderId) => {
        this.shopService.notify$.next(`გადახდა წარმატებით დასრულდა! (${orderId})`);
      });
  }
}
