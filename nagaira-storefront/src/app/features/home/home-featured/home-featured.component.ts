import { Component, OnInit, OnDestroy, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppCurrencyPipe } from '../../../core/pipes/currency.pipe';
import { CartService } from '../../../core/services/cart.service';
import { getPrimaryImage, getProductPrice, getProductOfferPrice, hasProductStock } from '../../../core/utils/product.utils';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/models';

@Component({
  selector: 'app-home-featured',
  standalone: true,
  imports: [CommonModule, RouterLink, AppCurrencyPipe],
  templateUrl: './home-featured.component.html',
  styleUrls: ['./home-featured.component.css']
})
export class HomeFeaturedComponent implements OnInit, OnDestroy {
  private readonly productLimit = 6;
  private productService = inject(ProductService);

  featuredProducts = signal<Product[]>([]);
  loading = signal(true);
  activeIndex = signal(0);
  activeProduct = computed(() => this.featuredProducts()[this.activeIndex()]);
  addedProductId = signal<string | null>(null);
  readonly imageFor = getPrimaryImage;
  readonly priceFor = getProductPrice;
  readonly offerFor = getProductOfferPrice;
  readonly inStock = hasProductStock;
  private cartService = inject(CartService);
  private pointerStart: { id: number; x: number; y: number } | null = null;
  private suppressClick = false;
  private wheelTime = 0;
  private addedTimer?: ReturnType<typeof setTimeout>;

  offset(index: number): number {
    const count = this.featuredProducts().length;
    return count ? ((index - this.activeIndex() + count + Math.floor(count / 2)) % count) - Math.floor(count / 2) : 0;
  }

  move(direction: number): void {
    const count = this.featuredProducts().length;
    if (count > 1) this.activeIndex.update(index => (index + direction + count) % count);
  }

  select(index: number): void {
    if (!this.suppressClick) this.activeIndex.set(index);
  }

  onPointerDown(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0) return;
    this.suppressClick = false;
    this.pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  onPointerUp(event: PointerEvent): void {
    const start = this.pointerStart;
    this.pointerStart = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(event.clientY - start.y)) return;
    this.suppressClick = true;
    this.move(dx < 0 ? 1 : -1);
  }

  cancelPointer(): void {
    this.pointerStart = null;
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.move(event.key === 'ArrowRight' ? 1 : -1);
  }

  onWheel(event: WheelEvent): void {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || this.featuredProducts().length < 2) return;
    event.preventDefault();
    if (Math.abs(event.deltaX) < 10 || Date.now() - this.wheelTime < 650) return;
    this.wheelTime = Date.now();
    this.move(event.deltaX > 0 ? 1 : -1);
  }

  addToCart(product: Product): void {
    if (!hasProductStock(product)) return;
    this.cartService.addToCart(product, 1);
    this.addedProductId.set(product.id);
    clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => this.addedProductId.set(null), 1500);
  }

  ngOnDestroy(): void {
    clearTimeout(this.addedTimer);
  }

  ngOnInit(): void {
    this.loadFeaturedProducts();
  }

  private loadFeaturedProducts(): void {
    this.loading.set(true);
    this.productService.getFeatured().subscribe({
      next: (products) => {
        const featured = products ?? [];
        if (featured.length >= this.productLimit) {
          this.featuredProducts.set(featured.slice(0, this.productLimit));
          this.loading.set(false);
          return;
        }

        this.productService.getAll().subscribe({
          next: (allProducts) => {
            this.featuredProducts.set(this.completeProductList(featured, allProducts));
            this.loading.set(false);
          },
          error: (error) => {
            console.error('Error loading products:', error);
            this.featuredProducts.set(featured.slice(0, this.productLimit));
            this.loading.set(false);
          }
        });
      },
      error: (error) => {
        console.error('Error loading featured products:', error);
        this.productService.getAll().subscribe({
          next: (allProducts) => {
            this.featuredProducts.set(allProducts.slice(0, this.productLimit));
            this.loading.set(false);
          },
          error: (fallbackError) => {
            console.error('Error loading products:', fallbackError);
            this.loading.set(false);
          }
        });
      }
    });
  }

  private completeProductList(featured: Product[], allProducts: Product[]): Product[] {
    const productsById = new Map<string, Product>();

    [...featured, ...allProducts].forEach(product => productsById.set(product.id, product));

    return Array.from(productsById.values()).slice(0, this.productLimit);
  }
}
