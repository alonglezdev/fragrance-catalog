import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => vi.useRealTimers());

  it('hides a toast after a few seconds', () => {
    service.success('Cambios guardados.');
    expect(service.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(4000);

    expect(service.toasts()).toHaveLength(0);
  });

  it('keeps a toast with an action longer and runs the action once', () => {
    const undo = vi.fn();
    const id = service.success('Perfume oculto.', { label: 'Deshacer', run: undo });
    vi.advanceTimersByTime(4000);
    expect(service.toasts()[0]?.actionLabel).toBe('Deshacer');

    service.runAction(id);
    service.runAction(id);

    expect(undo).toHaveBeenCalledOnce();
    expect(service.toasts()).toHaveLength(0);
  });

  it('shows errors with the error tone', () => {
    service.error('No se pudo guardar.');

    expect(service.toasts()[0]).toMatchObject({ message: 'No se pudo guardar.', tone: 'error' });
  });
});
