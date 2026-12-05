import { Component, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent } from '@ionic/angular';

import {
  Choice,
  GYM_FREQUENCIES,
  GYM_GOALS,
  GYM_LEVELS,
  GYM_SERVICES,
  GYM_WHATSAPP_NUMBER,
} from '../gym.data';
import { BodyShape } from './body-figure.component';

type Sex = 'hombre' | 'mujer';
type YesNo = 'si' | 'no';

type StepId =
  | 'name'
  | 'age'
  | 'weight'
  | 'height'
  | 'sex'
  | 'build'
  | 'periodRegularity'
  | 'lastPeriod'
  | 'periodFeeling'
  | 'active'
  | 'inactiveSince'
  | 'activeSince'
  | 'activeFrequency'
  | 'activityType'
  | 'injuries'
  | 'disability'
  | 'goal'
  | 'level'
  | 'days'
  | 'services'
  | 'summary';

interface StepGroup {
  key: string;
  title: string;
  steps: StepId[];
}

interface BuildOption extends Choice {
  detail: string;
  shape: BodyShape;
}

const MOBILE_QUERY = '(max-width: 767px)';

@Component({
  selector: 'app-gym-questionnaire',
  templateUrl: './questionnaire.page.html',
  styleUrls: ['./questionnaire.page.scss'],
  standalone: false,
})
export class QuestionnairePage implements OnInit, OnDestroy {
  @ViewChild(IonContent) private content?: IonContent;

  readonly services = GYM_SERVICES;
  readonly goals = GYM_GOALS;
  readonly levels = GYM_LEVELS;
  readonly frequencies = GYM_FREQUENCIES;
  readonly weekDays = [1, 2, 3, 4, 5, 6, 7];

  readonly sexes: Choice[] = [
    { key: 'hombre', name: 'Hombre' },
    { key: 'mujer', name: 'Mujer' },
  ];

  readonly yesNo: Choice[] = [
    { key: 'si', name: 'Sí' },
    { key: 'no', name: 'No' },
  ];

  readonly inactiveRanges: Choice[] = [
    { key: 'menos6m', name: 'Menos de 6 meses' },
    { key: '6a12m', name: 'Entre 6 meses y 1 año' },
    { key: '1a3a', name: 'Entre 1 y 3 años' },
    { key: 'mas3a', name: 'Más de 3 años' },
    { key: 'nunca', name: 'Nunca hice' },
  ];

  readonly activeRanges: Choice[] = [
    { key: 'menos6m', name: 'Menos de 6 meses' },
    { key: '6a12m', name: 'Entre 6 meses y 1 año' },
    { key: '1a3a', name: 'Entre 1 y 3 años' },
    { key: 'mas3a', name: 'Más de 3 años' },
  ];

  readonly periodRegularities: Choice[] = [
    { key: 'regular', name: 'Regular' },
    { key: 'irregular', name: 'Irregular' },
  ];

  readonly periodFeelings: Choice[] = [
    { key: 'bien', name: 'Bien, puedo entrenar' },
    { key: 'molestias', name: 'Con molestias, pero puedo entrenar un poco' },
    { key: 'no', name: 'No puedo entrenar' },
  ];

  readonly builds: Record<Sex, BuildOption[]> = {
    hombre: [
      {
        key: 'delgada',
        name: 'Delgada',
        detail: 'Huesos finos, poca grasa y poco músculo.',
        shape: { neck: 5, shoulders: 21, chest: 16.5, waist: 13.5, hips: 15.5, upperArm: 7, forearm: 6, calf: 8.5, hair: 'side' },
      },
      {
        key: 'media',
        name: 'Media',
        detail: 'Proporciones promedio, algo de grasa en el abdomen.',
        shape: { neck: 6, shoulders: 24, chest: 20.5, waist: 19, hips: 19, upperArm: 9, forearm: 7.5, calf: 10.5, hair: 'short' },
      },
      {
        key: 'atletica',
        name: 'Atlética',
        detail: 'Espalda ancha, cintura marcada, músculo visible.',
        shape: { neck: 7, shoulders: 28, chest: 24.5, waist: 17.5, hips: 18.5, upperArm: 11, forearm: 8.5, calf: 11.5, muscle: 1, hair: 'quiff', pose: 'hip' },
      },
      {
        key: 'musculosa',
        name: 'Musculosa',
        detail: 'Mucho volumen y músculos bien marcados.',
        shape: { neck: 8.5, shoulders: 32, chest: 28.5, waist: 19, hips: 20.5, upperArm: 14, forearm: 10.5, calf: 13.5, muscle: 2, pose: 'flex', hair: 'buzz' },
      },
      {
        key: 'robusta',
        name: 'Robusta',
        detail: 'Estructura grande, más grasa en abdomen y cintura.',
        shape: { neck: 8, shoulders: 28, chest: 28, waist: 29, hips: 27, upperArm: 12.5, forearm: 10, calf: 13.5, belly: true, hair: 'short' },
      },
    ],
    mujer: [
      {
        key: 'delgada',
        name: 'Delgada',
        detail: 'Huesos finos, poca grasa y poco músculo.',
        shape: { neck: 4.5, shoulders: 18.5, chest: 15.5, waist: 12, hips: 17, upperArm: 6, forearm: 5, calf: 8, hair: 'long', bikini: true },
      },
      {
        key: 'media',
        name: 'Media',
        detail: 'Proporciones promedio, algo de grasa en abdomen y cadera.',
        shape: { neck: 5, shoulders: 20.5, chest: 19, waist: 16, hips: 22, upperArm: 7.5, forearm: 6, calf: 9.5, hair: 'bob', pose: 'hip' },
      },
      {
        key: 'atletica',
        name: 'Atlética',
        detail: 'Hombros firmes, cintura marcada, músculo visible.',
        shape: { neck: 5.5, shoulders: 23, chest: 20, waist: 14.5, hips: 21, upperArm: 9, forearm: 7, calf: 10.5, muscle: 1, hair: 'ponytail', bikini: true, pose: 'hip' },
      },
      {
        key: 'musculosa',
        name: 'Musculosa',
        detail: 'Mucho volumen y músculos bien marcados.',
        shape: { neck: 6.5, shoulders: 26.5, chest: 22.5, waist: 16, hips: 22.5, upperArm: 11.5, forearm: 8.5, calf: 12, muscle: 2, pose: 'flex', hair: 'ponytail', bikini: true },
      },
      {
        key: 'curvilinea',
        name: 'Curvilínea',
        detail: 'Cintura fina con cadera y piernas más anchas.',
        shape: { neck: 5, shoulders: 20.5, chest: 21, waist: 14.5, hips: 27, upperArm: 8, forearm: 6.5, calf: 11, hair: 'wavy', pose: 'hip' },
      },
      {
        key: 'robusta',
        name: 'Robusta',
        detail: 'Estructura grande, más grasa en abdomen y cadera.',
        shape: { neck: 6.5, shoulders: 24.5, chest: 25.5, waist: 25.5, hips: 29, upperArm: 10.5, forearm: 8.5, calf: 12.5, belly: true, hair: 'curly' },
      },
    ],
  };

  // Respuestas -------------------------------------------------
  name = '';
  age: number | null = null;
  weight: number | null = null;
  height: number | null = null;
  sex: Sex | '' = '';
  build = '';
  periodRegularity = '';
  lastPeriod = '';
  periodFeeling = '';
  active: YesNo | '' = '';
  inactiveSince = '';
  activeSince = '';
  activeFrequency: number | null = null;
  activityType = '';
  hasInjuries: YesNo | '' = '';
  injuries = '';
  hasDisability: YesNo | '' = '';
  disability = '';
  goal = '';
  discipline = '';
  level = '';
  days: number | null = null;
  selectedServices = new Set<string>();

  // Estado de la UI --------------------------------------------
  isMobile = false;
  currentId: StepId = 'name';
  direction: 'forward' | 'back' = 'forward';
  touched = new Set<StepId>();
  readonly today = new Date().toISOString().slice(0, 10);

  private mediaQuery?: MediaQueryList;
  private readonly onMediaChange = (event: MediaQueryListEvent) =>
    this.zone.run(() => (this.isMobile = event.matches));

  constructor(
    private readonly route: ActivatedRoute,
    private readonly zone: NgZone,
  ) {}

  ngOnInit(): void {
    this.mediaQuery = window.matchMedia(MOBILE_QUERY);
    this.isMobile = this.mediaQuery.matches;
    this.mediaQuery.addEventListener('change', this.onMediaChange);
    this.prefillFromPlanner();
  }

  ngOnDestroy(): void {
    this.mediaQuery?.removeEventListener('change', this.onMediaChange);
  }

  // Pasos ------------------------------------------------------
  get groups(): StepGroup[] {
    const groups: StepGroup[] = [
      { key: 'about', title: 'Sobre vos', steps: ['name', 'age', 'weight', 'height', 'sex'] },
      { key: 'body', title: 'Tu contextura', steps: ['build'] },
    ];

    if (this.sex === 'mujer') {
      groups.push({
        key: 'cycle',
        title: 'Ciclo menstrual',
        steps: ['periodRegularity', 'lastPeriod', 'periodFeeling'],
      });
    }

    const activity: StepId[] = ['active'];
    if (this.active === 'no') {
      activity.push('inactiveSince');
    } else if (this.active === 'si') {
      activity.push('activeSince', 'activeFrequency', 'activityType');
    }

    groups.push(
      { key: 'activity', title: 'Actividad física', steps: activity },
      { key: 'health', title: 'Salud', steps: ['injuries', 'disability'] },
      { key: 'plan', title: 'Tu plan', steps: ['goal', 'level', 'days', 'services'] },
    );

    return groups;
  }

  get steps(): StepId[] {
    const steps: StepId[] = [];
    this.groups.forEach((group) => steps.push(...group.steps));
    return [...steps, 'summary'];
  }

  get stepIndex(): number {
    return Math.max(0, this.steps.indexOf(this.currentId));
  }

  get questionCount(): number {
    return this.steps.length - 1;
  }

  get progress(): number {
    return Math.round((this.stepIndex / this.questionCount) * 100);
  }

  get currentGroupTitle(): string {
    return (
      this.groups.find((group) => group.steps.includes(this.currentId))?.title ??
      'Revisá y enviá'
    );
  }

  /** Número de pregunta (1-based) para mostrar en escritorio. */
  numberOf(id: StepId): number {
    return this.steps.indexOf(id) + 1;
  }

  /** En escritorio se ven todas las preguntas; en mobile solo la actual. */
  show(id: StepId): boolean {
    if (this.isMobile) {
      return this.currentId === id;
    }
    return id !== 'summary' && this.steps.includes(id);
  }

  showGroup(key: string): boolean {
    const group = this.groups.find((item) => item.key === key);
    return !!group && (!this.isMobile || group.steps.includes(this.currentId));
  }

  next(): void {
    if (!this.isValid(this.currentId)) {
      this.touched.add(this.currentId);
      return;
    }
    this.goTo(this.steps[this.stepIndex + 1], 'forward');
  }

  back(): void {
    if (this.stepIndex > 0) {
      this.goTo(this.steps[this.stepIndex - 1], 'back');
    }
  }

  onEnter(event: Event): void {
    if (this.isMobile) {
      event.preventDefault();
      this.next();
    }
  }

  // Validación -------------------------------------------------
  isValid(id: StepId): boolean {
    switch (id) {
      case 'name':
        return this.name.trim().split(/\s+/).filter(Boolean).length >= 2;
      case 'age':
        return this.inRange(this.age, 10, 100);
      case 'weight':
        return this.inRange(this.weight, 25, 300);
      case 'height':
        return this.inRange(this.height, 100, 230);
      case 'sex':
        return !!this.sex;
      case 'active':
        return !!this.active;
      default:
        return true;
    }
  }

  showError(id: StepId): boolean {
    return this.touched.has(id) && !this.isValid(id);
  }

  markTouched(id: StepId): void {
    this.touched.add(id);
  }

  // Selecciones ------------------------------------------------
  setSex(sex: string): void {
    this.sex = sex as Sex;
    if (!this.buildOptions.some((option) => option.key === this.build)) {
      this.build = '';
    }
  }

  get buildOptions(): BuildOption[] {
    return this.sex ? this.builds[this.sex] : [];
  }

  toggleService(key: string): void {
    if (this.selectedServices.has(key)) {
      this.selectedServices.delete(key);
    } else {
      this.selectedServices.add(key);
    }
  }

  // Envío ------------------------------------------------------
  send(): void {
    const firstInvalid = this.steps.find((id) => !this.isValid(id));
    if (firstInvalid) {
      this.steps.forEach((id) => this.touched.add(id));
      if (this.isMobile) {
        this.goTo(firstInvalid, 'back');
      } else {
        document
          .getElementById(`q-${firstInvalid}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    window.open(this.whatsappUrl, '_blank', 'noopener');
  }

  get missingCount(): number {
    return this.steps.filter((id) => !this.isValid(id)).length;
  }

  get summary(): { label: string; value: string }[] {
    const rows: { label: string; value: string }[] = [
      { label: 'Nombre', value: this.name.trim() },
      { label: 'Edad', value: this.age ? `${this.age} años` : '' },
      { label: 'Peso', value: this.weight ? `${this.weight} kg` : '' },
      { label: 'Altura', value: this.height ? `${this.height} cm` : '' },
      { label: 'Sexo', value: this.nameOf(this.sexes, this.sex) },
      { label: 'Contextura', value: this.nameOf(this.buildOptions, this.build) },
    ];

    if (this.sex === 'mujer') {
      rows.push(
        { label: 'Ciclo', value: this.nameOf(this.periodRegularities, this.periodRegularity) },
        { label: 'Última menstruación', value: this.formatDate(this.lastPeriod) },
        { label: 'Durante el período', value: this.nameOf(this.periodFeelings, this.periodFeeling) },
      );
    }

    if (this.active === 'no') {
      rows.push({
        label: 'Actividad física',
        value: `No. ${this.inactiveSince === 'nunca' ? 'Nunca hizo' : `Sin actividad hace: ${this.nameOf(this.inactiveRanges, this.inactiveSince) || 'sin especificar'}`}`,
      });
    } else if (this.active === 'si') {
      const parts = [
        this.activityType.trim() || 'Sí',
        this.activeSince ? `hace ${this.nameOf(this.activeRanges, this.activeSince).toLowerCase()}` : '',
        this.activeFrequency ? `${this.activeFrequency} ${this.activeFrequency === 1 ? 'vez' : 'veces'} por semana` : '',
      ];
      rows.push({ label: 'Actividad física', value: parts.filter(Boolean).join(' · ') });
    }

    rows.push(
      { label: 'Lesiones', value: this.yesNoDetail(this.hasInjuries, this.injuries) },
      { label: 'Discapacidad / impedimento', value: this.yesNoDetail(this.hasDisability, this.disability) },
      {
        label: 'Objetivo',
        value:
          this.goal === 'competir' && this.discipline.trim()
            ? `Competir en ${this.discipline.trim()}`
            : this.nameOf(this.goals, this.goal),
      },
      { label: 'Nivel', value: this.nameOf(this.levels, this.level) },
      { label: 'Días por semana', value: this.days ? `${this.days}` : '' },
      {
        label: 'Servicios',
        value: this.services
          .filter((service) => this.selectedServices.has(service.key))
          .map((service) => service.name)
          .join(', '),
      },
    );

    return rows.map((row) => ({ ...row, value: row.value || 'Sin responder' }));
  }

  get whatsappUrl(): string {
    const message = [
      '¡Hola! Completé el cuestionario de entrenamiento:',
      '',
      ...this.summary.map((row) => `*${row.label}:* ${row.value}`),
    ].join('\n');

    return `https://wa.me/${GYM_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  // Helpers ----------------------------------------------------
  private goTo(id: StepId | undefined, direction: 'forward' | 'back'): void {
    if (!id) {
      return;
    }
    this.direction = direction;
    this.currentId = id;
    this.content?.scrollToTop(0);
  }

  private inRange(value: number | null, min: number, max: number): boolean {
    return value !== null && value >= min && value <= max;
  }

  private nameOf(options: Choice[], key: string): string {
    return options.find((option) => option.key === key)?.name ?? '';
  }

  private yesNoDetail(answer: YesNo | '', detail: string): string {
    if (answer === 'no') {
      return 'No';
    }
    if (answer === 'si') {
      return detail.trim() ? `Sí: ${detail.trim()}` : 'Sí';
    }
    return '';
  }

  private formatDate(value: string): string {
    if (!value) {
      return '';
    }
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }

  private prefillFromPlanner(): void {
    const params = this.route.snapshot.queryParamMap;
    const goal = params.get('goal');
    const level = params.get('level');
    const days = Number(params.get('days'));
    const services = params.get('services');

    if (goal && this.goals.some((item) => item.key === goal)) {
      this.goal = goal;
    }
    if (level && this.levels.some((item) => item.key === level)) {
      this.level = level;
    }
    if (this.frequencies.includes(days)) {
      this.days = days;
    }
    services
      ?.split(',')
      .filter((key) => this.services.some((service) => service.key === key))
      .forEach((key) => this.selectedServices.add(key));
  }
}
