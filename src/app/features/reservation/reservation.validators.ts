import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Valida se Check-out é posterior ao Check-in
 */
export function dateRangeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const checkIn = control.get('checkIn')?.value;
    const checkOut = control.get('checkOut')?.value;

    if (checkIn && checkOut) {
      const start = new Date(checkIn);
      const end = new Date(checkOut);

      if (end <= start) {
        return { dateRangeInvalid: true };
      }
    }
    return null;
  };
}

/**
 * Valida se o número de quartos selecionados é pelo menos 1
 */
export function minSelectedRoomsValidator(min: number = 1): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const selectedRooms = control.value;
    if (
      !selectedRooms ||
      !Array.isArray(selectedRooms) ||
      selectedRooms.length < min
    ) {
      return { noRoomsSelected: true };
    }
    return null;
  };
}

/**
 * Formata CPF enquanto o usuário digita: 000.000.000-00
 */
export function formatCPF(value: string): string {
  if (!value) return '';
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9)
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

/**
 * Formata Telefone enquanto o usuário digita: (00) 00000-0000 ou (00) 0000-0000
 */
export function formatPhone(value: string): string {
  if (!value) return '';
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Valida se CPF possui exatamente 11 dígitos numéricos
 */
export function cpfValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null; // 'required' validator handles empty check
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 11) {
      return { cpfInvalid: true };
    }
    return null;
  };
}

/**
 * Valida se Telefone possui entre 10 e 11 dígitos numéricos (com DDD)
 */
export function phoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null; // 'required' validator handles empty check
    const digits = value.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 11) {
      return { phoneInvalid: true };
    }
    return null;
  };
}
