import { EMPLOYMENT_TYPES, type EmploymentType, type Job } from './types';

export function employmentLabel(type: EmploymentType): string {
  return EMPLOYMENT_TYPES.find((t) => t.value === type)?.label ?? type;
}

export function salaryLabel(job: Pick<Job, 'salary_min' | 'salary_max'>): string | null {
  const { salary_min, salary_max } = job;
  if (!salary_min && !salary_max) return null;
  const fmt = (n: number) => `${n.toLocaleString('es-ES')} €`;
  if (salary_min && salary_max) return `${fmt(salary_min)} – ${fmt(salary_max)}`;
  return fmt((salary_min ?? salary_max) as number);
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  if (days < 30) return `Hace ${days} días`;
  const months = Math.floor(days / 30);
  if (months === 1) return 'Hace 1 mes';
  return `Hace ${months} meses`;
}
