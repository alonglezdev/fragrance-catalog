import { render, screen, fireEvent } from '@testing-library/angular';
import { pageWindow } from './page-window';
import { PaginationComponent } from './pagination.component';

describe('pageWindow', () => {
  it('shows the first, the last and the neighbors of the current page, with gaps', () => {
    expect(pageWindow(5, 10).map((item) => (item.kind === 'page' ? item.page : '…'))).toEqual([
      1,
      '…',
      4,
      5,
      6,
      '…',
      10,
    ]);
  });

  it('shows every page when there are few', () => {
    expect(pageWindow(1, 3).map((item) => (item.kind === 'page' ? item.page : '…'))).toEqual([
      1, 2, 3,
    ]);
  });
});

describe('PaginationComponent', () => {
  it('marks the current page and disables previous on the first page', async () => {
    await render(PaginationComponent, { inputs: { page: 1, totalPages: 5 } });

    expect(screen.getByRole('button', { name: 'Página 1' }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(screen.getByRole('button', { name: 'Anterior' })).toHaveProperty('disabled', true);
    expect(screen.getByRole('button', { name: 'Siguiente' })).toHaveProperty('disabled', false);
  });

  it('says where the customer is, for phones where the numbers do not fit', async () => {
    await render(PaginationComponent, { inputs: { page: 21, totalPages: 41 } });

    expect(screen.getByText('Página 21 de 41')).toBeTruthy();
  });

  it('emits the page the user chose', async () => {
    const pageChange = vi.fn();
    await render(PaginationComponent, { inputs: { page: 2, totalPages: 5 }, on: { pageChange } });

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    fireEvent.click(screen.getByRole('button', { name: 'Página 5' }));

    expect(pageChange.mock.calls).toEqual([[3], [5]]);
  });

  it('shows nothing when there is a single page', async () => {
    await render(PaginationComponent, { inputs: { page: 1, totalPages: 1 } });

    expect(screen.queryByRole('navigation')).toBeNull();
  });
});
