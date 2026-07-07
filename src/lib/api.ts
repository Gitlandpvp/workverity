// Capa de acceso a datos. Enruta a Supabase (si está configurado) o al backend DEMO.
// El resto de la app solo importa desde aquí; no sabe qué backend hay debajo.

import { isSupabaseConfigured } from './config';
import { mockBackend } from './mock/backend';
import { supabase } from './supabase';
import type { Application, ApplicationStatus, Job, Profile, Role } from './types';

const useSupabase = isSupabaseConfigured && supabase !== null;

function must<T>(value: T | null | undefined, message: string): T {
  if (value === null || value === undefined) throw new Error(message);
  return value;
}

// Aplana el embed { company: { company_name } } que devuelve Supabase.
function flattenJob(row: any): Job {
  return {
    ...row,
    company_name: row.company?.company_name ?? row.company_name ?? null,
  };
}

// =========================================================================
export const api = {
  // ---- Auth --------------------------------------------------------------
  onAuthChange(cb: (userId: string | null) => void): () => void {
    if (useSupabase) {
      const { data } = supabase!.auth.onAuthStateChange((_e, session) => {
        cb(session?.user?.id ?? null);
      });
      return () => data.subscription.unsubscribe();
    }
    return mockBackend.onAuthChange(cb);
  },

  async getSessionUserId(): Promise<string | null> {
    if (useSupabase) {
      const { data } = await supabase!.auth.getSession();
      return data.session?.user?.id ?? null;
    }
    return mockBackend.getSessionUserId();
  },

  async signIn(email: string, password: string): Promise<void> {
    if (useSupabase) {
      const { error } = await supabase!.auth.signInWithPassword({ email, password });
      if (error) throw new Error(traducir(error.message));
      return;
    }
    return mockBackend.signIn(email, password);
  },

  async signUp(input: {
    email: string;
    password: string;
    role: Role;
    fullName: string;
    companyName?: string;
  }): Promise<void> {
    if (useSupabase) {
      const { error } = await supabase!.auth.signUp({
        email: input.email,
        password: input.password,
        options: {
          data: {
            role: input.role,
            full_name: input.fullName,
            company_name: input.companyName ?? null,
          },
        },
      });
      if (error) throw new Error(traducir(error.message));
      return;
    }
    return mockBackend.signUp(input);
  },

  async signOut(): Promise<void> {
    if (useSupabase) {
      await supabase!.auth.signOut();
      return;
    }
    return mockBackend.signOut();
  },

  // ---- Perfiles ----------------------------------------------------------
  async getProfile(userId: string): Promise<Profile | null> {
    if (useSupabase) {
      const { data, error } = await supabase!.from('profiles').select('*').eq('id', userId).maybeSingle();
      if (error) throw new Error(error.message);
      return (data as Profile) ?? null;
    }
    return mockBackend.getProfile(userId);
  },

  async updateProfile(userId: string, patch: Partial<Profile>): Promise<Profile> {
    if (useSupabase) {
      const { data, error } = await supabase!
        .from('profiles')
        .update(patch)
        .eq('id', userId)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Profile;
    }
    return mockBackend.updateProfile(userId, patch);
  },

  // ---- Ofertas -----------------------------------------------------------
  async listJobs(search?: string): Promise<Job[]> {
    if (useSupabase) {
      let query = supabase!
        .from('jobs')
        .select('*, company:profiles!company_id(company_name)')
        .order('created_at', { ascending: false });
      if (search?.trim()) query = query.ilike('title', `%${search.trim()}%`);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []).map(flattenJob);
    }
    return mockBackend.listJobs(search);
  },

  async getJob(jobId: string): Promise<Job | null> {
    if (useSupabase) {
      const { data, error } = await supabase!
        .from('jobs')
        .select('*, company:profiles!company_id(company_name)')
        .eq('id', jobId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? flattenJob(data) : null;
    }
    return mockBackend.getJob(jobId);
  },

  async listCompanyJobs(companyId: string): Promise<Job[]> {
    if (useSupabase) {
      const { data, error } = await supabase!
        .from('jobs')
        .select('*, company:profiles!company_id(company_name)')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map(flattenJob);
    }
    return mockBackend.listCompanyJobs(companyId);
  },

  async createJob(input: Omit<Job, 'id' | 'created_at' | 'company_name'>): Promise<Job> {
    if (useSupabase) {
      const { data, error } = await supabase!.from('jobs').insert(input).select().single();
      if (error) throw new Error(error.message);
      return data as Job;
    }
    return mockBackend.createJob(input as Omit<Job, 'id' | 'created_at'>);
  },

  async updateJob(jobId: string, patch: Partial<Job>): Promise<Job> {
    if (useSupabase) {
      const { company_name, company, ...clean } = patch as any;
      const { data, error } = await supabase!.from('jobs').update(clean).eq('id', jobId).select().single();
      if (error) throw new Error(error.message);
      return data as Job;
    }
    return mockBackend.updateJob(jobId, patch);
  },

  async deleteJob(jobId: string): Promise<void> {
    if (useSupabase) {
      const { error } = await supabase!.from('jobs').delete().eq('id', jobId);
      if (error) throw new Error(error.message);
      return;
    }
    return mockBackend.deleteJob(jobId);
  },

  // ---- Candidaturas ------------------------------------------------------
  async hasApplied(jobId: string, candidateId: string): Promise<boolean> {
    if (useSupabase) {
      const { count, error } = await supabase!
        .from('applications')
        .select('id', { count: 'exact', head: true })
        .eq('job_id', jobId)
        .eq('candidate_id', candidateId);
      if (error) throw new Error(error.message);
      return (count ?? 0) > 0;
    }
    return mockBackend.hasApplied(jobId, candidateId);
  },

  async applyToJob(input: { jobId: string; candidateId: string; coverLetter?: string }): Promise<Application> {
    if (useSupabase) {
      const { data, error } = await supabase!
        .from('applications')
        .insert({
          job_id: input.jobId,
          candidate_id: input.candidateId,
          cover_letter: input.coverLetter ?? null,
        })
        .select()
        .single();
      if (error) {
        if (error.code === '23505') throw new Error('Ya has aplicado a esta oferta.');
        throw new Error(error.message);
      }
      return data as Application;
    }
    return mockBackend.applyToJob(input);
  },

  async listCandidateApplications(candidateId: string): Promise<Application[]> {
    if (useSupabase) {
      const { data, error } = await supabase!
        .from('applications')
        .select('*, job:jobs!job_id(*, company:profiles!company_id(company_name))')
        .eq('candidate_id', candidateId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map((a: any) => ({ ...a, job: a.job ? flattenJob(a.job) : null }));
    }
    return mockBackend.listCandidateApplications(candidateId);
  },

  async listCompanyApplications(companyId: string): Promise<Application[]> {
    if (useSupabase) {
      const { data, error } = await supabase!
        .from('applications')
        .select('*, job:jobs!job_id(*), candidate:profiles!candidate_id(*)')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      // RLS ya limita a las candidaturas de las ofertas de esta empresa.
      return (data ?? []).map((a: any) => ({
        ...a,
        job: a.job ? (a.job as Job) : null,
        candidate: (a.candidate as Profile) ?? null,
      }));
    }
    return mockBackend.listCompanyApplications(companyId);
  },

  async updateApplicationStatus(applicationId: string, status: ApplicationStatus): Promise<void> {
    if (useSupabase) {
      const { error } = await supabase!
        .from('applications')
        .update({ status })
        .eq('id', applicationId);
      if (error) throw new Error(error.message);
      return;
    }
    return mockBackend.updateApplicationStatus(applicationId, status);
  },
};

// Traduce mensajes de error comunes de Supabase Auth al español.
function traducir(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'Email o contraseña incorrectos.';
  if (m.includes('already registered') || m.includes('already exists'))
    return 'Ya existe una cuenta con ese email.';
  if (m.includes('password should be')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (m.includes('email') && m.includes('confirm')) return 'Revisa tu email para confirmar la cuenta.';
  return message;
}
