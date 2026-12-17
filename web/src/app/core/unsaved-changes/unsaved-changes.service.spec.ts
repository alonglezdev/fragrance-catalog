import { DestroyRef, Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UnsavedChangesService } from './unsaved-changes.service';

describe('UnsavedChangesService', () => {
  const trackedForm = (isDirty: boolean) => {
    const service = TestBed.inject(UnsavedChangesService);
    const formState = signal(isDirty);
    const formInjector = Injector.create({ providers: [], parent: TestBed.inject(Injector) });
    service.track(formState, formInjector.get(DestroyRef));
    return { service, formState };
  };

  const unloadTab = (): Event => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event;
  };

  it('warns before reloading or closing the tab while a form has unsaved changes', () => {
    trackedForm(true);

    expect(unloadTab().defaultPrevented).toBe(true);
  });

  it('lets the tab close when every form is saved', () => {
    trackedForm(false);

    expect(unloadTab().defaultPrevented).toBe(false);
  });

  it('stops counting the changes once they are discarded', async () => {
    const { service } = trackedForm(true);

    const leaving = service.confirmLeave();
    service.answer(true);

    expect(await leaving).toBe(true);
    expect(service.hasUnsavedChanges()).toBe(false);
  });

  it('keeps counting the changes when the administrator keeps editing', async () => {
    const { service } = trackedForm(true);

    const leaving = service.confirmLeave();
    service.answer(false);

    expect(await leaving).toBe(false);
    expect(service.hasUnsavedChanges()).toBe(true);
  });
});
