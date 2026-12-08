import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { AppCurrencyPipe } from '../../../core/pipes/currency.pipe';
import { getProductDisplayPriceByQuantity, getProductOfferPrice } from '../../../core/utils/product.utils';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-cart-order-bar',
  standalone: true,
  imports: [RouterLink, AppCurrencyPipe],
  providers: [AppCurrencyPipe],
  templateUrl: './cart-order-bar.component.html',
  styleUrl: './cart-order-bar.component.css'
})
export class CartOrderBarComponent {
  readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly currency = inject(AppCurrencyPipe);

  private readonly orderLines = computed(() => {
    const items = this.cart.cartItems();
    const basePrices = items.map(item => getProductDisplayPriceByQuantity(
      item.product, item.quantity, undefined, this.auth.isAuthenticated()
    ));
    const baseTotal = items.reduce((total, item, index) => total + basePrices[index] * item.quantity, 0);
    return items.map((item, index) => {
      const offer = getProductOfferPrice(item.product, item.quantity, baseTotal);
      const price = offer === null ? basePrices[index] : Math.min(basePrices[index], offer);
      return { ...item, total: price * item.quantity };
    });
  });

  readonly total = computed(() => this.orderLines().reduce((sum, item) => sum + item.total, 0));
  readonly whatsappUrl = computed(() => {
    const message = [
      'Hola, quiero completar mi pedido por WhatsApp.',
      '',
      'Productos:',
      ...this.orderLines().map(item => `- ${item.quantity}x ${item.product.name} (${this.currency.transform(item.total)})`),
      '',
      `Total de productos: ${this.currency.transform(this.total())}`,
      'Envío por confirmar.'
    ].join('\n');
    return `https://wa.me/${environment.whatsappCheckoutPhone}?text=${encodeURIComponent(message)}`;
  });
}
