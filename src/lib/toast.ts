// Sistema de avisos (toasts) no bloqueante, usable desde cualquier parte.
// El componente <ToastHost> se suscribe y muestra los mensajes.

export type ToastKind = 'info' | 'success' | 'error';
export type ToastMessage = { id: number; text: string; kind: ToastKind };

type Listener = (t: ToastMessage) => void;

const listeners = new Set<Listener>();
let nextId = 1;

export function subscribeToast(cb: Listener): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function toast(text: string, kind: ToastKind = 'info') {
  const message: ToastMessage = { id: nextId++, text, kind };
  listeners.forEach((l) => l(message));
}

export const toastSuccess = (text: string) => toast(text, 'success');
export const toastError = (text: string) => toast(text, 'error');
