import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

type SubjectKey = 'computacion' | 'programacion';
interface Rate {
  minutes: number;
  price: number;
}

interface RateTier extends Rate {
  minPeople: number;
}

interface SubjectOption {
  key: SubjectKey;
  name: string;
  command: string;
  icon: string;
  detail: string;
}

@Component({
  selector: 'app-it',
  templateUrl: './it.page.html',
  styleUrls: ['./it.page.scss'],
  standalone: false,
})
export class ItPage implements OnInit, AfterViewInit, OnDestroy {
  people = 1;
  subject: SubjectKey = 'computacion';

  readonly options: SubjectOption[] = [
    {
      key: 'computacion',
      name: 'Computación',
      command: 'run computacion',
      icon: 'desktop-outline',
      detail: 'Office, internet, archivos y uso de la PC',
    },
    {
      key: 'programacion',
      name: 'Programación',
      command: 'run programacion',
      icon: 'code-slash-outline',
      detail: 'Lógica, algoritmos y tu primer código',
    },
  ];

  private observer?: IntersectionObserver;
  private readonly whatsappNumber = '5491167997544';
  private readonly currency = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  });
  // Tramos ordenados por cantidad mínima de personas (de mayor a menor).
  private readonly pricing: Record<SubjectKey, RateTier[]> = {
    computacion: [
      { minPeople: 5, minutes: 60, price: 13000 },
      { minPeople: 2, minutes: 60, price: 15000 },
      { minPeople: 1, minutes: 45, price: 18000 },
    ],
    programacion: [
      { minPeople: 7, minutes: 60, price: 13500 },
      { minPeople: 1, minutes: 45, price: 18000 },
    ],
  };

  constructor(private readonly route: ActivatedRoute) {}

  get selected(): SubjectOption {
    return this.options.find((option) => option.key === this.subject)!;
  }

  get rate(): Rate {
    return this.pricing[this.subject].find(
      (tier) => this.people >= tier.minPeople,
    )!;
  }

  get discountHint(): string {
    return this.subject === 'computacion'
      ? '// descuento grupal: 2 a 4 personas $15.000 · 5 o más $13.000 (por hora)'
      : '// el descuento grupal se aplica desde 7 personas';
  }

  get total(): string {
    return this.formatPrice(this.rate.price * this.people);
  }

  get pricePerPerson(): string {
    return this.formatPrice(this.rate.price);
  }

  get subjectLabel(): string {
    return this.selected.name;
  }

  get summary(): string {
    return `${this.subjectLabel} · ${this.people} ${this.people === 1 ? 'persona' : 'personas'}`;
  }

  get whatsappUrl(): string {
    const message = [
      '¡Hola! Quiero consultar por este presupuesto de clases de informática:',
      `Materia: ${this.subjectLabel}`,
      `Personas: ${this.people}`,
      `Duración: ${this.rate.minutes} minutos`,
      `Valor por persona: ${this.pricePerPerson}`,
      `Total estimado: ${this.total}`,
    ].join('\n');

    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  ngOnInit(): void {
    const requested = this.route.snapshot.queryParamMap.get('materia');
    if (this.options.some((option) => option.key === requested)) {
      this.subject = requested as SubjectKey;
    }
  }

  ngAfterViewInit(): void {
    this.setupRevealAnimations();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  selectSubject(key: SubjectKey): void {
    this.subject = key;
  }

  changePeople(amount: number): void {
    this.people = this.normalizePeople(this.people + amount);
  }

  normalizeInput(): void {
    this.people = this.normalizePeople(this.people);
  }

  scrollTo(sectionId: string): void {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  }

  private normalizePeople(value: number): number {
    const parsedValue = Number(value);
    return Number.isFinite(parsedValue)
      ? Math.min(99, Math.max(1, Math.trunc(parsedValue)))
      : 1;
  }

  private formatPrice(value: number): string {
    return this.currency.format(value);
  }

  private setupRevealAnimations(): void {
    const elements = document.querySelectorAll<HTMLElement>('.it-page .reveal');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.observer?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 },
    );

    elements.forEach((element) => this.observer?.observe(element));
  }
}
