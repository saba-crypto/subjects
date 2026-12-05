import { Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Product, ShopService } from '../../services/shop-service';
import { concat, finalize, map, of, scan, switchMap, timer } from 'rxjs';
@Component({
  imports: [],
  selector: 'app-recently-viewed',
  styleUrl: './recently-viewed.scss',
  templateUrl: './recently-viewed.html',
})
export class RecentlyViewed {
  private shopService = inject(ShopService);
  private destroyRef = inject(DestroyRef);

  public isPending = signal(false);

  public cart = toSignal(this.shopService.cart$, { requireSync: true });
  public notify = toSignal(this.shopService.notify$);
  public count = computed(() => {
    return this.cart().length;
  });

  public totalItems = computed(() => {
    let total = 0;
    this.cart().forEach((product) => {
      total += product.quantity;
    });
    return total;
  });

  //for toast testing
  constructor() {
    setTimeout(() => {
      this.shopService.notify$.next('hello there, this is toastMessage');
    }, 7000);
  }

  public toastMessage = toSignal(
    this.shopService.notify$.pipe(
      switchMap((message) => {
        return concat(of(message), timer(2000).pipe(map(() => undefined)));
      }),
    ),
    { initialValue: undefined },
  );

  items = toSignal(
    inject(ShopService).viewed$.pipe(scan((all, p) => [...all, p], [] as { name: string }[])),
    {
      initialValue: [] as { name: string }[],
    },
  );

  onPurchase() {
    if (this.isPending()) {
      return;
    }

    this.isPending.set(true);
    this.shopService
      .checkout()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isPending.set(false)),
      )
      .subscribe((orderId) => {
        console.log(orderId);
        this.shopService.notify$.next(`Purchase successful! (${orderId})`);
      });
  }
}
