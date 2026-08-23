import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'error' | 'success' | 'info';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private messages = signal<ToastMessage[]>([]);
  private counter = 0;

  // Expor os messages como readonly
  readonly messages$ = this.messages.asReadonly();

  showError(text: string): void {
    this.addMessage(text, 'error');
  }

  showSuccess(text: string): void {
    this.addMessage(text, 'success');
  }

  showInfo(text: string): void {
    this.addMessage(text, 'info');
  }

  private addMessage(text: string, type: ToastMessage['type']): void {
    const id = ++this.counter;
    const newMsg: ToastMessage = { id, text, type };
    this.messages.update((list) => [...list, newMsg]);

    // Remove automaticamente após 5 segundos
    setTimeout(() => this.removeMessage(id), 5000);
  }

  removeMessage(id: number): void {
    this.messages.update((list) => list.filter((msg) => msg.id !== id));
  }

  clearAll(): void {
    this.messages.set([]);
  }
}
