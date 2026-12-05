export interface GymService {
  key: string;
  name: string;
  detail: string;
  icon: string;
}

export interface Choice {
  key: string;
  name: string;
}

export const GYM_WHATSAPP_NUMBER = '5491167997544';

export const GYM_SERVICES: GymService[] = [
  {
    key: 'presencial',
    name: 'Asesoramiento presencial',
    detail: 'Entrenamos juntos, corrijo técnica y ajusto cargas en el momento.',
    icon: 'body-outline',
  },
  {
    key: 'distancia',
    name: 'Asesoramiento a distancia',
    detail: 'Plan online con videollamadas, revisión de videos y chat.',
    icon: 'videocam-outline',
  },
  {
    key: 'rutinas',
    name: 'Rutinas personalizadas',
    detail: 'Planificación según tu objetivo, nivel y días disponibles.',
    icon: 'clipboard-outline',
  },
  {
    key: 'grupal',
    name: 'Entrenamiento grupal',
    detail: 'Funcional en grupo: más energía, mejor precio, mismos objetivos.',
    icon: 'people-outline',
  },
  {
    key: 'nutricion',
    name: 'Orientación nutricional',
    detail: 'Pautas de alimentación deportiva para acompañar tu entrenamiento.',
    icon: 'nutrition-outline',
  },
  {
    key: 'deportiva',
    name: 'Preparación física deportiva',
    detail: 'Fuerza, potencia y resistencia para rendir en tu deporte.',
    icon: 'stopwatch-outline',
  },
  {
    key: 'seguimiento',
    name: 'Evaluación y seguimiento',
    detail: 'Mediciones periódicas y ajustes del plan según tu progreso.',
    icon: 'trending-up-outline',
  },
  {
    key: 'domicilio',
    name: 'A domicilio o al aire libre',
    detail: 'Entrenamos en tu casa, en una plaza o donde te quede cómodo.',
    icon: 'home-outline',
  },
];

export const GYM_GOALS: Choice[] = [
  { key: 'peso', name: 'Bajar de peso' },
  { key: 'masa', name: 'Ganar masa muscular' },
  { key: 'tonificar', name: 'Tonificar' },
  { key: 'fuerza', name: 'Ganar fuerza' },
  { key: 'rendimiento', name: 'Rendimiento deportivo' },
  { key: 'competir', name: 'Competir en alguna disciplina' },
  { key: 'salud', name: 'Salud y movilidad' },
];

export const GYM_LEVELS: Choice[] = [
  { key: 'inicial', name: 'Recién empiezo' },
  { key: 'intermedio', name: 'Entreno hace un tiempo' },
  { key: 'avanzado', name: 'Avanzado' },
];

export const GYM_FREQUENCIES = [1, 2, 3, 4, 5, 6];
