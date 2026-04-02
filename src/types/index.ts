export interface Food {
  id: string;
  name: string;
  portion: string;
  calories: number;
}

export interface Meal {
  id: string;
  name: string;
  time: string;
  foods: Food[];
}

export interface MealPlan {
  id: string;
  patientId: string;
  patientName: string;
  planName: string;
  calories: number;
  objective: string;
  restrictions: string[];
  meals: Meal[];
  notes: string;
  status: 'ativo' | 'inativo';
  createdAt: string;
  updatedAt: string;
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  weight: string;
  height: string;
  plan: string;
  status: 'Ativo' | 'Pendente' | 'Inativo';
  lastVisit: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  phone: string;
  time: string;
  duration: number;
  type: 'consulta' | 'retorno' | 'avaliacao';
  status: 'confirmado' | 'pendente' | 'cancelado';
  notes: string;
}

export const OBJECTIVES = [
  'Perda de peso',
  'Ganho de massa muscular',
  'Manutenção do peso',
  'Controle glicêmico',
  'Melhora da saúde geral',
  'Recomposição corporal',
] as const;

export const RESTRICTIONS = [
  'Glúten',
  'Lactose',
  'Açúcar',
  'Frutos do mar',
  'Vegetariano',
  'Vegano',
  'Halal',
  'Kosher',
] as const;

export const MEAL_TIMES = [
  '06:00',
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
] as const;

export const DEFAULT_MEALS = [
  'Café da Manhã',
  'Lanche da Manhã',
  'Almoço',
  'Lanche da Tarde',
  'Jantar',
  'Ceia',
] as const;
