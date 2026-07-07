// Backend DEMO: persiste en AsyncStorage y simula auth + base de datos.
// Se usa automáticamente cuando no hay credenciales de Supabase configuradas.
// NO usar en producción (las contraseñas se guardan en texto plano, solo es demo).

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Application, ApplicationStatus, Job, Profile, Role } from '../types';

type MockUser = { id: string; email: string; password: string };

type DB = {
  users: MockUser[];
  profiles: Profile[];
  jobs: Job[];
  applications: Application[];
  sessionUserId: string | null;
};

const KEY = 'demo_db_v1';

// ---- Utilidades ----------------------------------------------------------
let counter = 1000;
function id(prefix: string) {
  counter += 1;
  return `${prefix}_${Date.now()}_${counter}`;
}
const now = () => new Date().toISOString();

// ---- Datos semilla -------------------------------------------------------
function seed(): DB {
  const nova: Profile = {
    id: 'company_nova',
    email: 'empresa@demo.com',
    role: 'company',
    full_name: 'Ana Ríos',
    company_name: 'TechNova',
    company_website: 'https://technova.example',
    created_at: now(),
  };
  const green: Profile = {
    id: 'company_green',
    email: 'green@demo.com',
    role: 'company',
    full_name: 'Luis Prado',
    company_name: 'GreenLogistics',
    company_website: 'https://greenlog.example',
    created_at: now(),
  };
  const candidate: Profile = {
    id: 'candidate_demo',
    email: 'candidato@demo.com',
    role: 'candidate',
    full_name: 'Marta Gómez',
    headline: 'Desarrolladora Frontend',
    location: 'Madrid',
    bio: 'Apasionada de React y las buenas interfaces.',
    created_at: now(),
  };

  const jobs: Job[] = [
    {
      id: 'job_1',
      company_id: nova.id,
      company_name: nova.company_name,
      title: 'Desarrollador/a React Native',
      description:
        'Buscamos una persona para construir nuestra app móvil multiplataforma con Expo. Trabajarás con TypeScript, Expo Router y APIs REST.',
      location: 'Madrid (híbrido)',
      employment_type: 'full_time',
      salary_min: 32000,
      salary_max: 45000,
      created_at: now(),
    },
    {
      id: 'job_2',
      company_id: nova.id,
      company_name: nova.company_name,
      title: 'Diseñador/a UX/UI',
      description:
        'Diseña experiencias para nuestros productos digitales. Manejo de Figma y sistemas de diseño.',
      location: 'Remoto',
      employment_type: 'remote',
      salary_min: 28000,
      salary_max: 38000,
      created_at: now(),
    },
    {
      id: 'job_3',
      company_id: green.id,
      company_name: green.company_name,
      title: 'Coordinador/a de Logística',
      description:
        'Gestión de rutas y proveedores para operaciones sostenibles. Se valora experiencia previa en el sector.',
      location: 'Valencia',
      employment_type: 'full_time',
      salary_min: 26000,
      salary_max: 34000,
      created_at: now(),
    },
  ];

  return {
    users: [
      { id: nova.id, email: nova.email, password: 'demo1234' },
      { id: green.id, email: green.email, password: 'demo1234' },
      { id: candidate.id, email: candidate.email, password: 'demo1234' },
    ],
    profiles: [nova, green, candidate],
    jobs,
    applications: [],
    sessionUserId: null,
  };
}

// ---- Carga / guardado ----------------------------------------------------
let cache: DB | null = null;

async function load(): Promise<DB> {
  if (cache) return cache;
  const raw = await AsyncStorage.getItem(KEY);
  if (raw) {
    cache = JSON.parse(raw) as DB;
  } else {
    cache = seed();
    await persist();
  }
  return cache!;
}

async function persist() {
  if (cache) await AsyncStorage.setItem(KEY, JSON.stringify(cache));
}

// Notificación de cambios de sesión (equivalente a onAuthStateChange).
type Listener = (userId: string | null) => void;
const listeners = new Set<Listener>();
function emit(userId: string | null) {
  listeners.forEach((l) => l(userId));
}

// =========================================================================
// API pública del backend demo
// =========================================================================
export const mockBackend = {
  onAuthChange(cb: Listener) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },

  async getSessionUserId(): Promise<string | null> {
    const db = await load();
    return db.sessionUserId;
  },

  async signIn(email: string, password: string): Promise<void> {
    const db = await load();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      throw new Error('Email o contraseña incorrectos.');
    }
    db.sessionUserId = user.id;
    await persist();
    emit(user.id);
  },

  async signUp(input: {
    email: string;
    password: string;
    role: Role;
    fullName: string;
    companyName?: string;
  }): Promise<void> {
    const db = await load();
    if (db.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
      throw new Error('Ya existe una cuenta con ese email.');
    }
    const uid = id('user');
    db.users.push({ id: uid, email: input.email, password: input.password });
    db.profiles.push({
      id: uid,
      email: input.email,
      role: input.role,
      full_name: input.fullName,
      company_name: input.role === 'company' ? input.companyName ?? '' : null,
      created_at: now(),
    });
    db.sessionUserId = uid;
    await persist();
    emit(uid);
  },

  async signOut(): Promise<void> {
    const db = await load();
    db.sessionUserId = null;
    await persist();
    emit(null);
  },

  async getProfile(userId: string): Promise<Profile | null> {
    const db = await load();
    return db.profiles.find((p) => p.id === userId) ?? null;
  },

  async updateProfile(userId: string, patch: Partial<Profile>): Promise<Profile> {
    const db = await load();
    const p = db.profiles.find((x) => x.id === userId);
    if (!p) throw new Error('Perfil no encontrado.');
    Object.assign(p, patch);
    await persist();
    return p;
  },

  async listJobs(search?: string): Promise<Job[]> {
    const db = await load();
    let jobs = [...db.jobs].sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (search?.trim()) {
      const q = search.toLowerCase();
      jobs = jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          (j.company_name ?? '').toLowerCase().includes(q),
      );
    }
    return jobs;
  },

  async getJob(jobId: string): Promise<Job | null> {
    const db = await load();
    return db.jobs.find((j) => j.id === jobId) ?? null;
  },

  async listCompanyJobs(companyId: string): Promise<Job[]> {
    const db = await load();
    return db.jobs
      .filter((j) => j.company_id === companyId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async createJob(input: Omit<Job, 'id' | 'created_at'>): Promise<Job> {
    const db = await load();
    // Denormaliza el nombre de la empresa para mostrarlo en los listados.
    const company = db.profiles.find((p) => p.id === input.company_id);
    const job: Job = {
      ...input,
      company_name: input.company_name ?? company?.company_name ?? null,
      id: id('job'),
      created_at: now(),
    };
    db.jobs.push(job);
    await persist();
    return job;
  },

  async updateJob(jobId: string, patch: Partial<Job>): Promise<Job> {
    const db = await load();
    const j = db.jobs.find((x) => x.id === jobId);
    if (!j) throw new Error('Oferta no encontrada.');
    Object.assign(j, patch);
    await persist();
    return j;
  },

  async deleteJob(jobId: string): Promise<void> {
    const db = await load();
    db.jobs = db.jobs.filter((j) => j.id !== jobId);
    db.applications = db.applications.filter((a) => a.job_id !== jobId);
    await persist();
  },

  async hasApplied(jobId: string, candidateId: string): Promise<boolean> {
    const db = await load();
    return db.applications.some((a) => a.job_id === jobId && a.candidate_id === candidateId);
  },

  async applyToJob(input: {
    jobId: string;
    candidateId: string;
    coverLetter?: string;
  }): Promise<Application> {
    const db = await load();
    if (db.applications.some((a) => a.job_id === input.jobId && a.candidate_id === input.candidateId)) {
      throw new Error('Ya has aplicado a esta oferta.');
    }
    const app: Application = {
      id: id('app'),
      job_id: input.jobId,
      candidate_id: input.candidateId,
      cover_letter: input.coverLetter ?? null,
      status: 'pending',
      created_at: now(),
    };
    db.applications.push(app);
    await persist();
    return app;
  },

  async listCandidateApplications(candidateId: string): Promise<Application[]> {
    const db = await load();
    return db.applications
      .filter((a) => a.candidate_id === candidateId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((a) => ({ ...a, job: db.jobs.find((j) => j.id === a.job_id) ?? null }));
  },

  async listCompanyApplications(companyId: string): Promise<Application[]> {
    const db = await load();
    const jobIds = new Set(db.jobs.filter((j) => j.company_id === companyId).map((j) => j.id));
    return db.applications
      .filter((a) => jobIds.has(a.job_id))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((a) => ({
        ...a,
        job: db.jobs.find((j) => j.id === a.job_id) ?? null,
        candidate: db.profiles.find((p) => p.id === a.candidate_id) ?? null,
      }));
  },

  async updateApplicationStatus(applicationId: string, status: ApplicationStatus): Promise<void> {
    const db = await load();
    const a = db.applications.find((x) => x.id === applicationId);
    if (!a) throw new Error('Candidatura no encontrada.');
    a.status = status;
    await persist();
  },
};
