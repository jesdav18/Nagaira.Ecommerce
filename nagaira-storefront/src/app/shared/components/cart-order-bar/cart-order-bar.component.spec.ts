import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartOrderBarComponent } from './cart-order-bar.component';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { AppSettingsService } from '../../../core/services/app-settings.service';
import { CartItem, Product } from '../../../core/models/models';

describe('CartOrderBarComponent', () => {
  const items = signal<CartItem[]>([]);
  const product = {
    id: '1', name: 'Jabón & crema', offerPrice: 80,
    prices: [{ price: 100, minQuantity: 1, isActive: true }]
  } as Product;

  beforeEach(() => {
    items.set([]);
    TestBed.configureTestingModule({
      imports: [CartOrderBarComponent],
      providers: [
        provideRouter([]),
        { provide: CartService, useValue: {
          cartItems: items,
          itemCount: computed(() => items().reduce((sum, item) => sum + item.quantity, 0))
        } },
        { provide: AuthService, useValue: { isAuthenticated: signal(false) } },
        { provide: AppSettingsService, useValue: {
          currencySymbol: signal('Lps'), currencyPosition: signal('before')
        } }
      ]
    });
  });

  it('appears when adding an item and disappears when clearing the cart', () => {
    const fixture = TestBed.createComponent(CartOrderBarComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.cart-order-bar')).toBeNull();
    items.set([{ product, quantity: 1 }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.cart-order-bar')).not.toBeNull();
    items.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.cart-order-bar')).toBeNull();
  });

  it('keeps the displayed total and encoded WhatsApp order in sync with discounted quantities', () => {
    items.set([{ product, quantity: 1 }]);
    const fixture = TestBed.createComponent(CartOrderBarComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.total()).toBe(80);
    items.set([{ product, quantity: 3 }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('strong').textContent).toContain('Lps 240.00');
    const link = fixture.nativeElement.querySelector('.whatsapp-order') as HTMLAnchorElement;
    const message = new URL(link.href).searchParams.get('text');
    expect(message).toContain('3x Jabón & crema (Lps 240.00)');
    expect(message).toContain('Total de productos: Lps 240.00');
  });
});
