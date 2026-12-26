import { perfumeText } from './perfume-text';

describe('perfumeText', () => {
  it('adds the bottle size to the name', () => {
    expect(perfumeText('Khamrah EDP', 100)).toBe('Khamrah EDP 100 ml');
  });

  it('leaves the name alone when the size is unknown', () => {
    expect(perfumeText('Khamrah EDP', null)).toBe('Khamrah EDP');
  });
});
