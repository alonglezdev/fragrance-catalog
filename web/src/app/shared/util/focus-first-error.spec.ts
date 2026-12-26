import { focusFirstError } from './focus-first-error';

describe('focusFirstError', () => {
  const scrollIntoView = vi.fn();
  let form: HTMLFormElement;

  beforeEach(() => {
    scrollIntoView.mockClear();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockImplementation(function (
      this: HTMLElement,
    ) {
      return (this.closest('[hidden]') ? [] : [new DOMRect()]) as unknown as DOMRectList;
    });
    form = document.createElement('form');
    document.body.append(form);
  });

  afterEach(() => {
    form.remove();
    vi.restoreAllMocks();
  });

  it('focuses and shows the first invalid field, skipping the hidden ones', () => {
    form.innerHTML =
      '<div hidden><input aria-invalid="true" /></div><input id="ok" />' +
      '<input id="first" aria-invalid="true" /><input aria-invalid="true" />';

    focusFirstError(form);

    expect(document.activeElement?.id).toBe('first');
    expect(scrollIntoView).toHaveBeenCalledOnce();
  });

  it('focuses the first field of an invalid group', () => {
    form.innerHTML = '<fieldset aria-invalid="true"><input id="from" /><input /></fieldset>';

    focusFirstError(form);

    expect(document.activeElement?.id).toBe('from');
  });

  it('focuses a message that belongs to no field', () => {
    form.innerHTML = '<ul id="summary" role="alert"><li>Ya existe</li></ul><input />';

    focusFirstError(form);

    expect(document.activeElement?.id).toBe('summary');
  });

  it('leaves the focus alone when nothing is wrong', () => {
    form.innerHTML = '<input />';

    focusFirstError(form);

    expect(document.activeElement).toBe(document.body);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
