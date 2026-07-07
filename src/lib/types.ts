// Tipos del dominio de la plataforma de empleo.

export type Role = 'company' | 'candidate';

export type Profile = {
  id: string;
  email: string;
  role: Role;
  full_name: string;
  // Campos de empresa
  company_name?: string | null;
  company_website?: string | null;
  // Campos de candidato
  headline?: string | null; // p.ej. "Desarrolladora Frontend"
  bio?: string | null;
  location?: string | null;
  created_at: string;
};

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'internship' | 'remote';

export const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: 'full_time', label: 'Jornada completa' },
  { value: 'part_time', label: 'Media jornada' },
  { value: 'contract', label: 'Por contrato' },
  { value: 'internship', label: 'Prácticas' },
  { value: 'remote', label: 'Remoto' },
];

export type Job = {
  id: string;
  company_id: string; // profile.id de la empresa
  title: string;
  description: string;
  location: string;
  employment_type: EmploymentType;
  salary_min?: number | null;
  salary_max?: number | null;
  created_at: string;
  // Desnormalizado para mostrar en listados
  company_name?: string | null;
};

export type ApplicationStatus = 'pending' | 'reviewing' | 'accepted' | 'rejected';

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  pending: 'Pendiente',
  reviewing: 'En revisión',
  accepted: 'Aceptada',
  rejected: 'Rechazada',
};

export type Application = {
  id: string;
  job_id: string;
  candidate_id: string;
  cover_letter?: string | null;
  status: ApplicationStatus;
  created_at: string;
  // Desnormalizado
  job?: Job | null;
  candidate?: Profile | null;
};
