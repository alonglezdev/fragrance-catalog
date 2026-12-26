import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { lowProfitLinkGuard } from './low-profit-link.guard';

@Component({ template: '' })
class EmptyPage {}

describe('lowProfitLinkGuard', () => {
  const urlAfterOpening = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/productos', component: EmptyPage, canActivate: [lowProfitLinkGuard] },
        ]),
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return router.url;
  };

  it('turns an old low profit link into the new one, keeping the other filters', async () => {
    expect(await urlAfterOpening('/admin/productos?marca=Rasasi&ganancia=baja&pagina=2')).toBe(
      '/admin/productos?marca=Rasasi&pagina=2&mostrar=ganancia-baja',
    );
  });

  it('leaves every other address as it is', async () => {
    expect(await urlAfterOpening('/admin/productos?mostrar=ocultos')).toBe(
      '/admin/productos?mostrar=ocultos',
    );
  });
});
