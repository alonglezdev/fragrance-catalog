/** One section of the admin panel in the navigation. */
export interface AdminSection {
  /** Address of the section. */
  readonly path: string;
  /** Name of the section in the side navigation. */
  readonly label: string;
  /** Name under its icon in the bottom bar of a phone, where a sixth of the width holds about ten letters. */
  readonly shortLabel: string;
  /** Whether the section carries the count of alerts still to review. */
  readonly showsPendingAlerts?: boolean;
  /** SVG path of its icon, drawn with a 24 by 24 stroke. */
  readonly iconPath: string;
  /** Whether it is active only on its exact address, as the summary at /admin. */
  readonly isExact: boolean;
}

/** The six sections of the panel, in the order of the navigation. */
export const adminSections: readonly AdminSection[] = [
  {
    path: '/admin',
    label: 'Resumen',
    shortLabel: 'Resumen',
    iconPath: 'M3 12l9-8 9 8M5 10v10h14V10',
    isExact: true,
  },
  {
    path: '/admin/productos',
    label: 'Productos',
    shortLabel: 'Productos',
    iconPath: 'M9 3h6v3l2 3v12H7V9l2-3z M9 6h6',
    isExact: false,
  },
  {
    path: '/admin/precios',
    label: 'Precios',
    shortLabel: 'Precios',
    iconPath: 'M20 12l-8 8-9-9V3h8z M7.5 7.5h.01',
    isExact: false,
  },
  {
    path: '/admin/alertas',
    label: 'Alertas',
    shortLabel: 'Alertas',
    showsPendingAlerts: true,
    iconPath: 'M12 3l10 18H2z M12 10v4 M12 17h.01',
    isExact: false,
  },
  {
    path: '/admin/actualizaciones',
    label: 'Actualizaciones',
    shortLabel: 'Actualizar',
    iconPath: 'M4 4v6h6 M20 20v-6h-6 M20 10A8 8 0 0 0 6 6L4 10 M4 14a8 8 0 0 0 14 4l2-4',
    isExact: false,
  },
  {
    path: '/admin/ajustes',
    label: 'Ajustes',
    shortLabel: 'Ajustes',
    iconPath:
      'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M4 12h2 M18 12h2 M12 4v2 M12 18v2 M6.3 6.3l1.4 1.4 M16.3 16.3l1.4 1.4 M6.3 17.7l1.4-1.4 M16.3 7.7l1.4-1.4',
    isExact: false,
  },
];
