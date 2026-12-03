import { cdnImageLoader } from './cdn-image-loader';

const photo =
  'https://cdn.example.com/s-1/images/stencil/1280w/products/3541/4161/M212H.jpg?compression=lossy';

describe('cdnImageLoader', () => {
  it('asks for the requested width by replacing the width segment', () => {
    expect(cdnImageLoader({ src: photo, width: 640 })).toBe(
      'https://cdn.example.com/s-1/images/stencil/640w/products/3541/4161/M212H.jpg?compression=lossy',
    );
  });

  it('leaves the address alone when no width is requested', () => {
    expect(cdnImageLoader({ src: photo })).toBe(photo);
  });

  it('leaves an address without a width segment alone', () => {
    expect(cdnImageLoader({ src: 'https://example.com/images/photo.jpg', width: 640 })).toBe(
      'https://example.com/images/photo.jpg',
    );
  });

  it('only replaces the first width segment', () => {
    expect(
      cdnImageLoader({
        src: 'https://cdn.example.com/stencil/1280w/products/500w/a.jpg',
        width: 320,
      }),
    ).toBe('https://cdn.example.com/stencil/320w/products/500w/a.jpg');
  });

  it('does not treat a file name that ends in w as a width segment', () => {
    expect(cdnImageLoader({ src: 'https://cdn.example.com/photos/1280w.jpg', width: 320 })).toBe(
      'https://cdn.example.com/photos/1280w.jpg',
    );
  });
});
