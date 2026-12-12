import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NavigationHistory } from './navigation-history';

@Component({ template: '' })
class BlankPage {}

const setUp = () => {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: '**', component: BlankPage }])],
  });
  return { history: TestBed.inject(NavigationHistory), router: TestBed.inject(Router) };
};

describe('NavigationHistory', () => {
  it('remembers the page seen right before the current one', async () => {
    const { history, router } = setUp();

    await router.navigateByUrl('/perfumes?genero=dama');
    await router.navigateByUrl('/perfumes/yara');

    expect(history.previousUrl()).toBe('/perfumes?genero=dama');
  });

  it('remembers the last address of a page after going through other pages', async () => {
    const { history, router } = setUp();

    await router.navigateByUrl('/perfumes?genero=dama');
    await router.navigateByUrl('/perfumes?genero=dama&orden=precio-asc');
    await router.navigateByUrl('/perfumes/yara');
    await router.navigateByUrl('/perfumes/khamrah');

    expect(history.lastUrlOf('/perfumes')).toBe('/perfumes?genero=dama&orden=precio-asc');
    expect(history.previousUrl()).toBe('/perfumes/yara');
  });

  it('knows nothing of a page the visit has not been to', async () => {
    const { history, router } = setUp();

    await router.navigateByUrl('/perfumes/yara');

    expect(history.lastUrlOf('/perfumes')).toBeNull();
  });
});
