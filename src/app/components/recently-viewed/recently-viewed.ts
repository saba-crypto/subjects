import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ShopService } from '../../services/shop-service';
import { scan } from 'rxjs';
@Component({
  imports: [],
  selector: 'app-recently-viewed',
  styleUrl: './recently-viewed.scss',
  templateUrl: './recently-viewed.html',
})
export class RecentlyViewed {
  private shopService = inject(ShopService);

  public cart = toSignal(this.shopService.cart$, { requireSync: true });
  public count = computed(() => {
    this.cart().length;
  });
  items = toSignal(
    inject(ShopService).viewed$.pipe(scan((all, p) => [...all, p], [] as { name: string }[])),
    {
      initialValue: [] as { name: string }[],
    },
  );
}
