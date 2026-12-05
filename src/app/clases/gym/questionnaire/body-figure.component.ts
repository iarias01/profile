import { Component, Input, OnChanges } from '@angular/core';

import {
  BodyGeometry,
  BodyShape,
  buildBodyGeometry,
} from './body-figure.geometry';

export type { BodyShape } from './body-figure.geometry';

@Component({
  selector: 'app-body-figure',
  standalone: false,
  template: `
    <svg viewBox="0 0 120 240" role="img" [attr.aria-label]="label">
      <g *ngIf="geometry" fill="currentColor" stroke-linecap="round">
        <circle *ngIf="female" cx="60" cy="9" r="6.5" />
        <ellipse cx="60" cy="24" rx="11.5" ry="13.5" />
        <path [attr.d]="geometry.torso" />
        <path *ngFor="let leg of geometry.legs" [attr.d]="leg" />
        <path
          *ngFor="let arm of geometry.arms"
          [attr.d]="arm.d"
          [attr.stroke-width]="arm.width"
          stroke="currentColor"
          fill="none"
        />
        <circle
          *ngFor="let hand of geometry.hands"
          [attr.cx]="hand.cx"
          [attr.cy]="hand.cy"
          [attr.r]="hand.r"
        />
        <ellipse
          *ngFor="let foot of geometry.feet"
          [attr.cx]="foot"
          cy="229"
          rx="6.5"
          ry="3.2"
        />
      </g>
    </svg>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
      }
    `,
  ],
})
export class BodyFigureComponent implements OnChanges {
  @Input({ required: true }) shape!: BodyShape;
  @Input() female = false;
  @Input() label = '';

  geometry?: BodyGeometry;

  ngOnChanges(): void {
    this.geometry = buildBodyGeometry(this.shape);
  }
}
