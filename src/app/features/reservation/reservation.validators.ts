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
