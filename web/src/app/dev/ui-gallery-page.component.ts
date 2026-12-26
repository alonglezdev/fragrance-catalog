import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { email, form, FormField, max, maxLength, min, required } from '@angular/forms/signals';
import { ToastService } from '../core/toast/toast.service';
import { BadgeComponent } from '../shared/ui/badge/badge.component';
import { ButtonComponent } from '../shared/ui/button/button.component';
import { CardComponent } from '../shared/ui/card/card.component';
import { CheckboxComponent } from '../shared/ui/checkbox/checkbox.component';
import { ConfirmDialogComponent } from '../shared/ui/confirm-dialog/confirm-dialog.component';
import { DialogComponent } from '../shared/ui/dialog/dialog.component';
import { EmptyStateComponent } from '../shared/ui/empty-state/empty-state.component';
import { NumberFieldComponent } from '../shared/ui/number-field/number-field.component';
import { PaginationComponent } from '../shared/ui/pagination/pagination.component';
import {
  SelectFieldComponent,
  SelectOption,
} from '../shared/ui/select-field/select-field.component';
import { ProductNameComponent } from '../shared/ui/product-name/product-name.component';
import { PerfumeIdentity } from '../shared/util/perfume-text';
import { SkeletonComponent } from '../shared/ui/skeleton/skeleton.component';
import { SpinnerComponent } from '../shared/ui/spinner/spinner.component';
import { TextFieldComponent } from '../shared/ui/text-field/text-field.component';
import { TextareaFieldComponent } from '../shared/ui/textarea-field/textarea-field.component';
import { ToggleComponent } from '../shared/ui/toggle/toggle.component';

interface GalleryForm {
  email: string;
  percent: number | null;
  gender: string;
  message: string;
  acceptsTerms: boolean;
  isEnabled: boolean;
}

const totalGalleryPages = 12;
const minimumPercent = 0;
const maximumPercent = 500;
const maximumMessageLength = 500;

/** Development-only page that shows every component of the design system, on light and dark surfaces. */
@Component({
  selector: 'app-ui-gallery-page',
  imports: [
    NgTemplateOutlet,
    FormField,
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    CheckboxComponent,
    ConfirmDialogComponent,
    DialogComponent,
    EmptyStateComponent,
    NumberFieldComponent,
    PaginationComponent,
    ProductNameComponent,
    SelectFieldComponent,
    SkeletonComponent,
    SpinnerComponent,
    TextFieldComponent,
    TextareaFieldComponent,
    ToggleComponent,
  ],
  templateUrl: './ui-gallery-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiGalleryPage {
  private readonly toastService = inject(ToastService);

  protected readonly perfume: PerfumeIdentity = {
    displayName: 'Khamrah EDP',
    sizeMl: 100,
    gender: 'Unisex',
    pieceCount: null,
  };
  protected readonly totalPages = totalGalleryPages;
  protected readonly currentPage = signal(3);
  protected readonly isDialogOpen = signal(false);
  protected readonly isConfirmOpen = signal(false);
  protected readonly isConfirming = signal(false);
  protected readonly genderOptions: readonly SelectOption[] = [
    { value: 'Women', label: 'Dama' },
    { value: 'Men', label: 'Caballero' },
    { value: 'Unisex', label: 'Unisex' },
  ];

  private readonly model = signal<GalleryForm>({
    email: '',
    percent: null,
    gender: '',
    message: 'Hola, me interesa el {perfume} ({precio})',
    acceptsTerms: false,
    isEnabled: true,
  });

  protected readonly galleryForm = form(this.model, (path) => {
    required(path.email, { message: 'Escribe tu correo.' });
    email(path.email, { message: 'Ese correo no parece válido.' });
    required(path.percent, { message: 'Escribe un porcentaje.' });
    min(path.percent, minimumPercent, { message: 'Debe ser 0 o más.' });
    max(path.percent, maximumPercent, { message: 'Debe ser 500 o menos.' });
    maxLength(path.message, maximumMessageLength, { message: 'Hasta 500 caracteres.' });
  });

  protected showSuccessToast(): void {
    this.toastService.success('Cambios guardados.');
  }

  protected showUndoToast(): void {
    this.toastService.success('Perfume oculto.', {
      label: 'Deshacer',
      run: () => this.toastService.show({ message: 'Perfume visible otra vez.' }),
    });
  }

  protected showErrorToast(): void {
    this.toastService.error('No se pudo guardar. Inténtalo de nuevo.');
  }

  protected confirm(): void {
    this.isConfirming.set(true);
    setTimeout(() => {
      this.isConfirming.set(false);
      this.isConfirmOpen.set(false);
      this.toastService.success('Precios actualizados.');
    }, 1200);
  }
}
