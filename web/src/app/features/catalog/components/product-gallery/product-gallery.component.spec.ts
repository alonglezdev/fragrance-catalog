import { IMAGE_LOADER } from '@angular/common';
import { fireEvent, render, screen } from '@testing-library/angular';
import { cdnImageLoader } from '../../../../shared/util/cdn-image-loader';
import { ProductGalleryComponent } from './product-gallery.component';

const imageUrls = [
  'https://cdn.example.com/stencil/1280w/products/1/1/a.jpg',
  'https://cdn.example.com/stencil/1280w/products/1/2/b.jpg',
];

const renderGallery = (urls: readonly string[] = imageUrls) =>
  render(ProductGalleryComponent, {
    inputs: { imageUrls: urls, brandName: 'Lattafa', productName: 'Yara EDP' },
    providers: [{ provide: IMAGE_LOADER, useValue: cdnImageLoader }],
  });

describe('ProductGalleryComponent', () => {
  const scrollTo = vi.fn();

  beforeEach(() => {
    scrollTo.mockReset();
    Object.defineProperty(Element.prototype, 'scrollTo', {
      configurable: true,
      writable: true,
      value: scrollTo,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollTo');
  });

  it('names each photo with brand, name and position', async () => {
    await renderGallery();

    expect(screen.getByRole('img', { name: 'Lattafa Yara EDP, foto 1 de 2' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Lattafa Yara EDP, foto 2 de 2' })).toBeTruthy();
  });

  it('offers a way to jump to each photo, marking the one on screen', async () => {
    await renderGallery();

    const firstPhotoButtons = screen.getAllByRole('button', { name: 'Ver foto 1 de 2' });
    expect(firstPhotoButtons.length).toBeGreaterThan(0);
    expect(
      firstPhotoButtons.every((button) => button.getAttribute('aria-current') === 'true'),
    ).toBe(true);
  });

  it('shows no way to jump between photos when there is only one', async () => {
    await renderGallery(imageUrls.slice(0, 1));

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('drops a photo that fails to load, with its way to jump to it', async () => {
    await renderGallery();

    fireEvent.error(screen.getByRole('img', { name: 'Lattafa Yara EDP, foto 1 de 2' }));

    expect(screen.getByRole('img', { name: 'Lattafa Yara EDP' })).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows only the "Sin foto" plate when every photo fails to load', async () => {
    await renderGallery();

    fireEvent.error(screen.getByRole('img', { name: 'Lattafa Yara EDP, foto 1 de 2' }));
    fireEvent.error(screen.getByRole('img', { name: 'Lattafa Yara EDP' }));

    expect(screen.getByText('Sin foto')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows the "Sin foto" plate when the perfume has no photos', async () => {
    await renderGallery([]);

    expect(screen.getByText('Sin foto')).toBeTruthy();
  });

  it('slides to the photo the customer picks', async () => {
    await renderGallery();

    fireEvent.click(screen.getAllByRole('button', { name: 'Ver foto 2 de 2' })[0]!);

    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));
    expect(
      screen.getAllByRole('button', { name: 'Ver foto 2 de 2' })[0]!.getAttribute('aria-current'),
    ).toBe('true');
  });

  it('starts again at the first photo when it shows another perfume', async () => {
    const { rerender } = await renderGallery();
    fireEvent.click(screen.getAllByRole('button', { name: 'Ver foto 2 de 2' })[0]!);

    await rerender({
      inputs: {
        imageUrls: ['https://cdn.example.com/stencil/1280w/products/2/1/c.jpg', imageUrls[1]!],
        brandName: 'Lattafa',
        productName: 'Khamrah EDP',
      },
    });

    expect(
      screen.getAllByRole('button', { name: 'Ver foto 1 de 2' })[0]!.getAttribute('aria-current'),
    ).toBe('true');
  });
});
