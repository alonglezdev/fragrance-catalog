import { IMAGE_LOADER } from '@angular/common';
import { render, screen } from '@testing-library/angular';
import { cdnImageLoader } from '../../../../../shared/util/cdn-image-loader';
import { ProductThumbnailComponent } from './product-thumbnail.component';

const photoUrl = 'https://cdn.example.com/images/stencil/1280w/products/1/khamrah.jpg';

describe('ProductThumbnailComponent', () => {
  it('shows the photo at thumbnail size through the CDN loader', async () => {
    const { container } = await render(ProductThumbnailComponent, {
      inputs: { imageUrl: photoUrl },
      providers: [{ provide: IMAGE_LOADER, useValue: cdnImageLoader }],
    });

    const image = container.querySelector('img');

    expect(image?.getAttribute('src')).toContain('/stencil/');
    expect(image?.getAttribute('width')).toBe('48');
    expect(image?.getAttribute('alt')).toBe('');
  });

  it('says there is no photo when the perfume has none', async () => {
    const { container } = await render(ProductThumbnailComponent, { inputs: { imageUrl: null } });

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('Sin foto')).toBeTruthy();
  });
});
