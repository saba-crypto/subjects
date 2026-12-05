import { Injectable } from '@angular/core';
import { AsyncSubject, BehaviorSubject, ReplaySubject, skip, Subject } from 'rxjs';
export interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

const products = [
  {
    id: 1,
    name: 'Scamsung S24 Ultra Pro Max',
    price: 9999,
    quantity: 10,
  },
  {
    id: 2,
    name: 'apple iPhone 101 ',
    price: 30,
    quantity: 2,
  },
  {
    id: 3,
    name: 'banana',
    price: 200,
    quantity: 1,
  },
  {
    id: 4,
    name: 'tap water 0.5L',
    price: 4000,
    quantity: 5,
  },
];
@Injectable({
  providedIn: 'root',
})
export class ShopService {
  readonly products: Product[] = products;
  cart$ = new BehaviorSubject<Product[]>(JSON.parse(localStorage.getItem('cart') ?? '[]'));
  notify$ = new Subject<string>();
  viewed$ = new ReplaySubject<Product>(3);

  constructor() {
    this.cart$.pipe(skip(1)).subscribe((cart) => {
      localStorage.setItem('cart', JSON.stringify(cart));
    });
  }

  add(p: Product) {
    this.cart$.next([...this.cart$.value, p]);
    this.notify$.next(`${p.name} დაემატა კალათაში`);
  }

  remove(index: number) {
    this.cart$.next(this.cart$.value.filter((_, i) => i !== index));
  }
  view(p: Product) {
    this.viewed$.next(p);
  }
  checkout() {
    const result$ = new AsyncSubject<string>();
    result$.next('PENDING');

    setTimeout(() => {
      result$.next('order--' + Math.floor(Math.random() * 700 + 20));
      result$.complete();
      this.cart$.next([]);
    }, 1500);
    return result$;
  }
}
