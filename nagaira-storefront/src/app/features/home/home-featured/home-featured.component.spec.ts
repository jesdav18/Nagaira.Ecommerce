import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HomeFeaturedComponent } from './home-featured.component';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { Product } from '../../../core/models/models';

describe('HomeFeaturedComponent carousel', () => {
  let component: HomeFeaturedComponent;
  const cart = { addToCart: jasmine.createSpy('addToCart') };
  const products = Array.from({ length: 6 }, (_, i) => ({
    id: String(i), name: `Producto ${i}`, availableQuantity: 2, hasVirtualStock: false
  } as Product));

  beforeEach(() => {
    cart.addToCart.calls.reset();
    TestBed.configureTestingModule({ providers: [
      { provide: ProductService, useValue: { getFeatured: () => of(products) } },
      { provide: CartService, useValue: cart }
    ] });
    component = TestBed.runInInjectionContext(() => new HomeFeaturedComponent());
    component.ngOnInit();
  });

  afterEach(() => component.ngOnDestroy());

  it('wraps in both directions while keeping the selected product in the center', () => {
    component.move(-1);
    expect(component.activeProduct().id).toBe('5');
    expect(component.offset(5)).toBe(0);
    expect(component.offset(0)).toBe(1);
    component.move(1);
    expect(component.activeProduct().id).toBe('0');
  });

  it('ignores vertical gestures and prevents selecting a product after a swipe', () => {
    const down = { isPrimary: true, button: 0, pointerId: 1, clientX: 200, clientY: 100 } as PointerEvent;
    component.onPointerDown(down);
    component.onPointerUp({ pointerId: 1, clientX: 190, clientY: 200 } as PointerEvent);
    expect(component.activeIndex()).toBe(0);
    component.onPointerDown(down);
    component.onPointerUp({ pointerId: 1, clientX: 100, clientY: 110 } as PointerEvent);
    component.select(4);
    expect(component.activeIndex()).toBe(1);
    component.onPointerDown(down);
    component.onPointerUp(down);
    component.select(4);
    expect(component.activeIndex()).toBe(4);
  });

  it('leaves vertical wheel scrolling available', () => {
    const event = { deltaX: 2, deltaY: 100, preventDefault: jasmine.createSpy() };
    component.onWheel(event as unknown as WheelEvent);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(component.activeIndex()).toBe(0);
  });

  it('handles empty and single-product lists', () => {
    component.featuredProducts.set([]);
    component.move(1);
    expect(component.activeIndex()).toBe(0);
    component.featuredProducts.set([products[0]]);
    component.move(-1);
    expect(component.activeProduct()).toBe(products[0]);
  });

  it('adds available products but rejects sold-out products', () => {
    component.addToCart({ ...products[0], availableQuantity: 0 });
    expect(cart.addToCart).not.toHaveBeenCalled();
    component.addToCart(products[1]);
    expect(cart.addToCart).toHaveBeenCalledOnceWith(products[1], 1);
    expect(component.addedProductId()).toBe('1');
  });
});
