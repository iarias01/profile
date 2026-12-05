import { AfterViewInit, Component, OnDestroy } from '@angular/core';

import {
  GYM_FREQUENCIES,
  GYM_GOALS,
  GYM_LEVELS,
  GYM_SERVICES,
  GYM_WHATSAPP_NUMBER,
} from './gym.data';

@Component({
  selector: 'app-gym',
  templateUrl: './gym.page.html',
  styleUrls: ['./gym.page.scss'],
  standalone: false,
})
export class GymPage implements AfterViewInit, OnDestroy {
  readonly services = GYM_SERVICES;
  readonly goals = GYM_GOALS;
  readonly levels = GYM_LEVELS;
  readonly frequencies = GYM_FREQUENCIES;

  // Texto repetido un número par de veces para que la cinta haga loop sin cortes.
  readonly tapeText = Array(16)
    .fill('FUERZA · TÉCNICA · CONSTANCIA ·')
    .join(' ');

  readonly steps = [
    {
      title: 'Evaluación inicial',
      detail: 'Charlamos sobre tus objetivos, historial y disponibilidad.',
    },
    {
      title: 'Plan a medida',
      detail: 'Armo tu rutina según tu nivel, tiempos y modalidad.',
    },
    {
      title: 'Entrenamiento',
      detail: 'Entrenamos presencial, online o en grupo, con técnica cuidada.',
    },
    {
      title: 'Seguimiento',
      detail: 'Medimos el progreso y ajustamos el plan para seguir avanzando.',
    },
  ];

  readonly credentials = [
    'Personal Trainer y Musculación',
    'Preparación Física Deportiva',
    'Instructor de Fitness Grupal / Máster en Funcional',
    'Nutrición Deportiva',
  ];

  selectedServices = new Set<string>(['rutinas']);
  goal = 'masa';
  level = 'inicial';
  daysPerWeek = 3;

  private observer?: IntersectionObserver;
  private readonly whatsappNumber = GYM_WHATSAPP_NUMBER;

  get selectedServiceNames(): string[] {
    return this.services
      .filter((service) => this.selectedServices.has(service.key))
      .map((service) => service.name);
  }

  get goalName(): string {
    return this.goals.find((goal) => goal.key === this.goal)?.name ?? '';
  }

  get levelName(): string {
    return this.levels.find((level) => level.key === this.level)?.name ?? '';
  }

  get daysLabel(): string {
    return `${this.daysPerWeek} ${this.daysPerWeek === 1 ? 'día' : 'días'} por semana`;
  }

  get questionnaireParams(): Record<string, string | number> {
    return {
      goal: this.goal,
      level: this.level,
      days: this.daysPerWeek,
      services: [...this.selectedServices].join(','),
    };
  }

  get whatsappUrl(): string {
    const services = this.selectedServiceNames;
    const message = [
      '¡Hola! Quiero consultar por entrenamiento personalizado:',
      `Servicios: ${services.length ? services.join(', ') : 'A definir'}`,
      `Objetivo: ${this.goalName}`,
      `Nivel: ${this.levelName}`,
      `Frecuencia: ${this.daysLabel}`,
    ].join('\n');

    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  ngAfterViewInit(): void {
    this.setupRevealAnimations();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  toggleService(key: string): void {
    if (this.selectedServices.has(key)) {
      this.selectedServices.delete(key);
    } else {
      this.selectedServices.add(key);
    }
  }

  scrollTo(sectionId: string): void {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  }

  private setupRevealAnimations(): void {
    const elements = document.querySelectorAll<HTMLElement>(
      '.gym-page .reveal',
    );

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
