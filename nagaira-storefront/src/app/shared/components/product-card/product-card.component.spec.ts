import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ProductCardComponent } from './product-card.component';
import { CartService } from '../../../core/services/cart.service';
import { CartItem, Product } from '../../../core/models/models';

describe('Product card cart quantity', () => {
  const items = signal<CartItem[]>([]);
  const product = { id: 'one', availableQuantity: 5, hasVirtualStock: false } as Product;
  let component: ProductCardComponent;

  beforeEach(() => {
    items.set([]);
    TestBed.configureTestingModule({ providers: [{ provide: CartService, useValue: {
      cartItems: items,
      addToCart: (product: Product, quantity: number) => items.set([{ product, quantity }]),
      updateQuantity: (id: string, quantity: number) => items.set(quantity > 0 ? [{ product, quantity }] : [])
    } }] });
    component = TestBed.runInInjectionContext(() => new ProductCardComponent());
    component.product = product;
  });

  it('adds, adjusts and removes the product from the card', () => {
    component.setCartQuantity(1);
    expect(component.cartQuantity).toBe(1);
    component.setCartQuantity(3);
    expect(component.cartQuantity).toBe(3);
    component.setCartQuantity(0);
    expect(items()).toEqual([]);
  });

  it('limits physical stock and accepts only finite nonnegative whole quantities', () => {
    component.setCartQuantity(100);
    expect(component.cartQuantity).toBe(5);
    expect(component.canAddToCart).toBeFalse();
    component.setCartQuantity(NaN);
    expect(component.cartQuantity).toBe(5);
    component.setCartQuantity(2.8);
    expect(component.cartQuantity).toBe(2);
    component.setCartQuantity(-1);
    expect(component.cartQuantity).toBe(0);
  });

  it('allows virtual stock and restores an empty input to the current quantity', () => {
    component.product = { ...product, hasVirtualStock: true };
    component.setCartQuantity(20);
    expect(component.cartQuantity).toBe(20);
    const input = document.createElement('input');
    input.type = 'number';
    component.editCartQuantity({ target: input } as unknown as Event);
    expect(input.value).toBe('20');
  });
});
