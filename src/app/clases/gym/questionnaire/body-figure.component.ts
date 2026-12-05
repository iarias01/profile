import { Component, Input, OnChanges } from '@angular/core';

import {
  BodyGeometry,
  BodyShape,
  buildBodyGeometry,
} from './body-figure.geometry';

export type { BodyShape } from './body-figure.geometry';

/**
 * Personaje en estilo ilustración plana (sin contornos, sin rostro, con
 * sombreado en dos tonos), generado a partir de las medidas del cuerpo.
 * Colores configurables con variables CSS: --fig-skin, --fig-skin-shade,
 * --fig-hair, --fig-clothes.
 */
@Component({
  selector: 'app-body-figure',
  standalone: false,
  template: `
    <svg
      viewBox="0 0 120 240"
      role="img"
      [attr.aria-label]="label"
      [class.is-active]="active"
    >
      <ng-container *ngIf="g">
        <ellipse class="ground" cx="60" cy="230" rx="27" ry="4" />
        <g class="body">

        <!-- Pelo de atrás -->
        <path *ngIf="g.hairBack" class="hair" [attr.d]="g.hairBack" />
        <circle
          *ngFor="let c of g.hairBackCircles"
          class="hair"
          [attr.cx]="c.cx"
          [attr.cy]="c.cy"
          [attr.r]="c.r"
        />

        <!-- Piernas y pies -->
        <path
          *ngFor="let leg of g.legs"
          [class.skin]="!leg.shade"
          [class.shade]="leg.shade"
          [attr.d]="leg.d"
        />
        <ellipse
          *ngFor="let foot of g.feet"
          [class.skin]="!foot.shade"
          [class.shade]="foot.shade"
          [attr.cx]="foot.cx"
          [attr.cy]="foot.cy"
          [attr.rx]="foot.rx"
          [attr.ry]="foot.ry"
        />

        <!-- Torso -->
        <path class="skin" [attr.d]="g.torso" />
        <path class="shade" [attr.d]="g.torsoShade" />
        <ellipse class="shade" cx="60" cy="38" rx="5" ry="3" />
        <path *ngFor="let line of g.muscles" class="muscle" [attr.d]="line" />
        <ellipse
          *ngIf="!female || shape.bikini"
          class="muscle-fill"
          cx="60"
          cy="108"
          rx="0.9"
          ry="1.3"
        />

        <!-- Ropa -->
        <path *ngFor="let strap of g.straps" class="strap" [attr.d]="strap" />
        <path *ngFor="let piece of g.suit" class="clothes" [attr.d]="piece" />

        <!-- Brazos -->
        <path
          *ngFor="let arm of g.arms"
          class="limb"
          [class.limb--shade]="arm.shade"
          [attr.d]="arm.d"
          [attr.stroke-width]="arm.width"
        />
        <ellipse
          *ngFor="let b of g.bulges.concat(g.hands)"
          [class.skin]="!b.shade"
          [class.shade]="b.shade"
          [attr.cx]="b.cx"
          [attr.cy]="b.cy"
          [attr.rx]="b.rx"
          [attr.ry]="b.ry"
        />

        <!-- Cabeza (sin rostro, como en la ilustración plana) -->
        <ellipse class="skin" cx="60" cy="24" rx="11" ry="13" />
        <path class="hair" [attr.d]="g.hairFront" />
        </g>
      </ng-container>
    </svg>
  `,
  styles: [
    `
      :host {
        --fig-skin: #fbd8b6;
        --fig-skin-shade: #efbd95;
        --fig-hair: #1d4b5a;
        display: block;
        height: 100%;
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .skin {
        fill: var(--fig-skin);
      }
      .shade {
        fill: var(--fig-skin-shade);
      }
      .limb {
        fill: none;
        stroke: var(--fig-skin);
        stroke-linecap: round;
      }
      .limb--shade {
        stroke: var(--fig-skin-shade);
      }
      .hair {
        fill: var(--fig-hair);
      }
      .clothes {
        fill: var(--fig-clothes, #ee7b6d);
        transition: fill 0.3s ease;
      }
      .strap {
        fill: none;
        stroke: var(--fig-clothes, #ee7b6d);
        transition: stroke 0.3s ease;
        stroke-width: 2.6;
        stroke-linecap: round;
      }
      .muscle {
        fill: none;
        stroke: #dc9f78;
        stroke-width: 1.25;
        stroke-linecap: round;
      }
      .muscle-fill {
        fill: #dc9f78;
      }
      .ground {
        fill: #000;
        opacity: 0.28;
      }
      .body,
      .ground {
        transform-origin: 60px 230px;
      }
      .is-active .body {
        animation: hop 0.62s cubic-bezier(0.3, 0.7, 0.4, 1) both;
      }
      .is-active .ground {
        animation: ground 0.62s cubic-bezier(0.3, 0.7, 0.4, 1) both;
      }
      @keyframes hop {
        0% {
          transform: none;
        }
        16% {
          transform: scale(1.06, 0.92);
        }
        45% {
          transform: translateY(-16px) scale(0.96, 1.05);
        }
        72% {
          transform: scale(1.05, 0.94);
        }
        86% {
          transform: scale(0.98, 1.02);
        }
        100% {
          transform: none;
        }
      }
      @keyframes ground {
        45% {
          transform: scale(0.6);
          opacity: 0.12;
        }
        72% {
          transform: scale(1.06);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .is-active .body,
        .is-active .ground {
          animation: none;
        }
      }
    `,
  ],
})
export class BodyFigureComponent implements OnChanges {
  @Input({ required: true }) shape!: BodyShape;
  @Input() female = false;
  @Input() label = '';
  /** Al pasar a true el personaje da un saltito. */
  @Input() active = false;

  g?: BodyGeometry;

  ngOnChanges(): void {
    this.g = buildBodyGeometry(this.shape, this.female);
  }
}
