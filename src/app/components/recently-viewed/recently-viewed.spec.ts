import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, ReplaySubject, Subject } from 'rxjs';
import { vi } from 'vitest';

import { RecentlyViewed } from './recently-viewed';
import { Product, ShopService } from '../../services/shop-service';

describe('RecentlyViewed', () => {
  let component: RecentlyViewed;
  let fixture: ComponentFixture<RecentlyViewed>;
  let checkout$: Subject<string>;
  let mockShopService: Pick<ShopService, 'cart$' | 'notify$' | 'viewed$' | 'checkout'>;

  beforeEach(async () => {
    checkout$ = new Subject<string>();
    mockShopService = {
      cart$: new BehaviorSubject<Product[]>([]),
      notify$: new Subject<string>(),
      viewed$: new ReplaySubject<Product>(3),
      checkout: vi.fn(() => checkout$ as never),
    };

    await TestBed.configureTestingModule({
      imports: [RecentlyViewed],
      providers: [{ provide: ShopService, useValue: mockShopService }],
    }).compileComponents();

    fixture = TestBed.createComponent(RecentlyViewed);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display "pending" in button while checkout is pending', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.textContent?.trim()).toBe('purchase');
    expect(button.disabled).toBe(false);

    button.click();
    fixture.detectChanges();

    expect(mockShopService.checkout).toHaveBeenCalledTimes(1);
    expect(button.textContent?.trim()).toBe('pending');
    expect(button.disabled).toBe(true);

    checkout$.next('order--123');
    checkout$.complete();
    fixture.detectChanges();

    expect(button.textContent?.trim()).toBe('purchase');
    expect(button.disabled).toBe(false);

    const toast: HTMLElement | null = fixture.nativeElement.querySelector('.toast-container');
    expect(toast?.textContent?.trim()).toBe('Purchase successful! (order--123)');
  });
});
