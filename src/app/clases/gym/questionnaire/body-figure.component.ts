import {
  ChangeDetectorRef,
  Component,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  SimpleChanges,
} from '@angular/core';

import {
  Blob,
  BodyGeometry,
  BodyShape,
  Limb,
  Pose,
  buildBodyGeometry,
} from './body-figure.geometry';

export type { BodyShape } from './body-figure.geometry';

const SCAN_MS = 1100;
const MORPH_DELAY_MS = 380;
const MORPH_MS = 520;
const MORPH_BACK_MS = 360;

let nextId = 0;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ease-out con un leve rebote al final, para que la pose "encaje". */
const easeOutBack = (t: number) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Personaje en estilo ilustración plana (sin contornos, sin rostro, con
 * sombreado en dos tonos). Al activarse, un escáner lo recorre y el
 * personaje cambia de pose con una transición animada.
 * Colores configurables con variables CSS: --fig-skin, --fig-skin-shade,
 * --fig-hair, --fig-clothes, --fig-scan.
 */
@Component({
  selector: 'app-body-figure',
  standalone: false,
  template: `
    <svg
      viewBox="0 0 120 240"
      role="img"
      [attr.aria-label]="label"
      [class.is-scanning]="scanning"
    >
      <defs>
        <linearGradient [attr.id]="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="beam-stop" stop-opacity="0" />
          <stop offset="1" class="beam-stop" stop-opacity="0.45" />
        </linearGradient>
      </defs>

      <ng-container *ngIf="idle">
        <ellipse class="ground" cx="60" cy="230" rx="27" ry="4" />

        <g class="body">
          <!-- Pelo de atrás -->
          <path *ngIf="idle.hairBack" class="hair" [attr.d]="idle.hairBack" />
          <circle
            *ngFor="let c of idle.hairBackCircles"
            class="hair"
            [attr.cx]="c.cx"
            [attr.cy]="c.cy"
            [attr.r]="c.r"
          />

          <!-- Piernas y pies -->
          <path
            *ngFor="let leg of idle.legs"
            [class.skin]="!leg.shade"
            [class.shade]="leg.shade"
            [attr.d]="leg.d"
          />
          <ellipse
            *ngFor="let foot of idle.feet"
            [class.skin]="!foot.shade"
            [class.shade]="foot.shade"
            [attr.cx]="foot.cx"
            [attr.cy]="foot.cy"
            [attr.rx]="foot.rx"
            [attr.ry]="foot.ry"
          />

          <!-- Torso -->
          <path class="skin" [attr.d]="idle.torso" />
          <path class="shade" [attr.d]="idle.torsoShade" />
          <ellipse class="shade" cx="60" cy="38" rx="5" ry="3" />
          <path
            *ngFor="let line of idle.muscles"
            class="muscle"
            [attr.d]="line"
          />
          <ellipse
            *ngIf="!female || shape.bikini"
            class="muscle-fill"
            cx="60"
            cy="108"
            rx="0.9"
            ry="1.3"
          />

          <!-- Ropa -->
          <path
            *ngFor="let strap of idle.straps"
            class="strap"
            [attr.d]="strap"
          />
          <path
            *ngFor="let piece of idle.suit"
            class="clothes"
            [attr.d]="piece"
          />

          <!-- Brazos (interpolados entre la pose normal y la de selección) -->
          <line
            *ngFor="let arm of arms"
            class="limb"
            [class.limb--shade]="arm.shade"
            [attr.x1]="arm.x1"
            [attr.y1]="arm.y1"
            [attr.x2]="arm.x2"
            [attr.y2]="arm.y2"
            [attr.stroke-width]="arm.width"
          />
          <ellipse
            *ngFor="let b of idle.bulges"
            [class.skin]="!b.shade"
            [class.shade]="b.shade"
            [attr.opacity]="1 - progress"
            [attr.cx]="b.cx"
            [attr.cy]="b.cy"
            [attr.rx]="b.rx"
            [attr.ry]="b.ry"
          />
          <ellipse
            *ngFor="let b of posed?.bulges"
            [class.skin]="!b.shade"
            [class.shade]="b.shade"
            [attr.opacity]="progress"
            [attr.cx]="b.cx"
            [attr.cy]="b.cy"
            [attr.rx]="b.rx"
            [attr.ry]="b.ry"
          />
          <ellipse
            *ngFor="let hand of hands"
            [class.skin]="!hand.shade"
            [class.shade]="hand.shade"
            [attr.cx]="hand.cx"
            [attr.cy]="hand.cy"
            [attr.rx]="hand.rx"
            [attr.ry]="hand.ry"
          />

          <!-- Cabeza (sin rostro, como en la ilustración plana) -->
          <ellipse class="skin" cx="60" cy="24" rx="11" ry="13" />
          <path class="hair" [attr.d]="idle.hairFront" />
        </g>

        <!-- Escáner -->
        <g class="scanner" aria-hidden="true">
          <path
            class="bracket"
            d="M 8 20 L 8 4 L 24 4 M 96 4 L 112 4 L 112 20 M 112 220 L 112 236 L 96 236 M 24 236 L 8 236 L 8 220"
          />
          <g class="beam">
            <rect
              x="4"
              y="-34"
              width="112"
              height="34"
              [attr.fill]="'url(#' + gradientId + ')'"
            />
            <rect class="beam-line" x="4" y="-1.2" width="112" height="2.4" />
          </g>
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
        --fig-scan: #ff6b2c;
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
        stroke-width: 2.6;
        stroke-linecap: round;
        transition: stroke 0.3s ease;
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

      /* Escáner */
      .scanner {
        pointer-events: none;
      }
      .bracket {
        fill: none;
        stroke: var(--fig-scan);
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
        opacity: 0;
        transform-origin: 60px 120px;
        transform: scale(1.08);
      }
      .beam {
        opacity: 0;
      }
      .beam-stop {
        stop-color: var(--fig-scan);
      }
      .beam-line {
        fill: #ffd2bd;
        filter: drop-shadow(0 0 2px var(--fig-scan))
          drop-shadow(0 0 5px var(--fig-scan));
      }
      .is-scanning .bracket {
        animation: brackets ${SCAN_MS}ms ease both;
      }
      .is-scanning .beam {
        animation: sweep ${SCAN_MS}ms cubic-bezier(0.45, 0, 0.35, 1) both;
      }
      .is-scanning .body {
        animation: glow ${SCAN_MS}ms ease both;
      }
      @keyframes sweep {
        0% {
          opacity: 0;
          transform: translateY(0);
        }
        10% {
          opacity: 1;
        }
        85% {
          opacity: 1;
        }
        100% {
          opacity: 0;
          transform: translateY(242px);
        }
      }
      @keyframes brackets {
        0% {
          opacity: 0;
          transform: scale(1.08);
        }
        18%,
        75% {
          opacity: 1;
          transform: scale(1);
        }
        100% {
          opacity: 0;
          transform: scale(1);
        }
      }
      @keyframes glow {
        30%,
        70% {
          filter: drop-shadow(0 0 3px rgba(255, 107, 44, 0.55));
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .is-scanning .bracket,
        .is-scanning .beam,
        .is-scanning .body {
          animation: none;
        }
      }
    `,
  ],
})
export class BodyFigureComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) shape!: BodyShape;
  @Input() female = false;
  @Input() label = '';
  /** Al activarse: escaneo + cambio a la pose de selección. */
  @Input() active = false;

  readonly gradientId = `scan-beam-${nextId++}`;

  idle?: BodyGeometry;
  posed?: BodyGeometry;
  arms: Limb[] = [];
  hands: Blob[] = [];
  /** 0 = pose normal, 1 = pose de selección (valor ya suavizado). */
  progress = 0;
  scanning = false;

  private rawProgress = 0;
  private frame?: number;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor(
    private readonly zone: NgZone,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.idle = buildBodyGeometry(this.shape, this.female);
    this.posed = buildBodyGeometry(this.shape, this.female, this.selectedPose);

    const activeChange = changes['active'];
    if (activeChange && !activeChange.firstChange) {
      this.animateTo(this.active ? 1 : 0);
    } else {
      this.cancel();
      this.rawProgress = this.progress = this.active ? 1 : 0;
      this.applyProgress();
    }
  }

  ngOnDestroy(): void {
    this.cancel();
  }

  /** Pose al seleccionarlo: doble bíceps; si ya la tiene, festeja con los brazos arriba. */
  private get selectedPose(): Pose {
    return this.shape.pose === 'flex' ? 'raise' : 'flex';
  }

  private animateTo(target: 0 | 1): void {
    this.cancel();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this.rawProgress = this.progress = target;
      this.applyProgress();
      return;
    }

    if (target === 1) {
      // Reinicia la animación del escáner aunque se vuelva a seleccionar rápido.
      this.scanning = false;
      this.cdr.detectChanges();
      this.scanning = true;
      this.timers.push(
        setTimeout(() => {
          this.scanning = false;
          this.cdr.detectChanges();
        }, SCAN_MS),
      );
    } else {
      this.scanning = false;
    }

    const from = this.rawProgress;
    const duration = target === 1 ? MORPH_MS : MORPH_BACK_MS;
    const delay = target === 1 ? MORPH_DELAY_MS : 0;
    const ease = target === 1 ? easeOutBack : easeInOut;

    this.zone.runOutsideAngular(() => {
      this.timers.push(
        setTimeout(() => {
          const start = performance.now();
          const step = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            this.rawProgress = lerp(from, target, t);
            this.progress = lerp(from, target, ease(t));
            this.applyProgress();
            this.cdr.detectChanges();
            if (t < 1) {
              this.frame = requestAnimationFrame(step);
            }
          };
          this.frame = requestAnimationFrame(step);
        }, delay),
      );
    });
  }

  private applyProgress(): void {
    if (!this.idle || !this.posed) {
      return;
    }
    const t = this.progress;
    const a = this.idle;
    const b = this.posed;
    this.arms = a.arms.map((arm, i) => ({
      ...arm,
      x1: lerp(arm.x1, b.arms[i].x1, t),
      y1: lerp(arm.y1, b.arms[i].y1, t),
      x2: lerp(arm.x2, b.arms[i].x2, t),
      y2: lerp(arm.y2, b.arms[i].y2, t),
    }));
    this.hands = a.hands.map((hand, i) => ({
      ...hand,
      cx: lerp(hand.cx, b.hands[i].cx, t),
      cy: lerp(hand.cy, b.hands[i].cy, t),
      rx: lerp(hand.rx, b.hands[i].rx, t),
      ry: lerp(hand.ry, b.hands[i].ry, t),
    }));
    this.progress = Math.max(0, Math.min(1, t));
  }

  private cancel(): void {
    if (this.frame !== undefined) {
      cancelAnimationFrame(this.frame);
      this.frame = undefined;
    }
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers = [];
  }
}
