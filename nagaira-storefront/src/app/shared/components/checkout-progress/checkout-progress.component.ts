import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-checkout-progress',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav aria-label="Progreso de la compra">
      <ol>
        @for (step of steps; track step.label; let i = $index) {
          <li [class.current]="active === i" [class.reached]="i < active">
            @if (i === 0 && active !== 3) {
              <a routerLink="/cart" [attr.aria-current]="active === i ? 'step' : null">
                <span class="step-icon"><i [class]="step.icon" aria-hidden="true"></i></span>
                <span>{{ step.label }}</span>
              </a>
            } @else if (i === 1 && active === 0) {
              <a routerLink="/checkout">
                <span class="step-icon"><i [class]="step.icon" aria-hidden="true"></i></span>
                <span>{{ step.label }}</span>
              </a>
            } @else {
              <button type="button" [disabled]="i === 3 || active === 3 || active === 0"
                [attr.aria-current]="active === i ? 'step' : null" (click)="sectionSelected.emit(i)">
                <span class="step-icon"><i [class]="step.icon" aria-hidden="true"></i></span>
                <span>{{ step.label }}</span>
              </button>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styleUrl: './checkout-progress.component.css'
})
export class CheckoutProgressComponent {
  @Input() active = 0;
  @Output() sectionSelected = new EventEmitter<number>();
  readonly steps = [
    { label: 'Productos', icon: 'fa-solid fa-bag-shopping' },
    { label: 'Pedido', icon: 'fa-solid fa-truck-fast' },
    { label: 'Pago', icon: 'fa-regular fa-credit-card' },
    { label: 'Confirmación', icon: 'fa-regular fa-circle-check' }
  ];
}
