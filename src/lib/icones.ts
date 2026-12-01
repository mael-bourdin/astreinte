// Pictogrammes 24×24 à trait de 2 px. Chaque entrée = contenu SVG (chemins).
export const ICONES = {
  disque: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  cadenas: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/>',
  roue: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3.5v6M12 14.5v6M3.5 12h6M14.5 12h6M6 6l4.2 4.2M13.8 13.8 18 18M18 6l-4.2 4.2M10.2 13.8 6 18"/>',
  puce: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5zM9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
  base: '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.7 5.4 3.7 8.5s-1.2 5.9-3.7 8.5c-2.5-2.6-3.7-5.4-3.7-8.5S9.5 6.1 12 3.5Z"/>',
  cloche: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  flamme: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.6 3-5.6 3.5-9.3 2.3 1.4 3.3 3.3 3.3 5.4 1-.6 1.6-1.7 1.8-2.9 2.4 1.8 4.4 4.1 4.4 6.8 0 3.6-2.6 6.2-6.5 6.2Z"/>',
  terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15h4.5"/>',
  serveur: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4"/>',
  horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  eclair: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6Z"/>',
  bouclier: '<path d="M12 3 5 6v5.5c0 4.3 3 7.9 7 9.5 4-1.6 7-5.2 7-9.5V6Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  livre: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5Z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7.5h6"/>',
  carnet: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12.5 8h3.5M12.5 12h3.5"/>',
  crayon: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
  loupe: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  grille: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  chevron: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
  retour: '<path d="m15 5.5-6.5 6.5 6.5 6.5"/>',
  fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  copier: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
  drapeau: '<path d="M5.5 21V4M5.5 4h11l-2 4 2 4h-11"/>',
  coche: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  reseau: '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.2v4.3M12 11.5 6.4 17.3M12 11.5l5.6 5.8"/>',
  cle: '<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16.5 6.5l2.5 2.5M14 9l2 2"/>',
} as const;

export type NomIcone = keyof typeof ICONES;

/** Couleur et pictogramme de chaque technologie (tuiles pastel). */
const TECHNOS: Record<string, { icone: NomIcone; fond: string; encre: string; libelle: string }> = {
  linux: { icone: 'terminal', fond: '#1f2a24', encre: '#e4f6ed', libelle: 'Linux' },
  systemd: { icone: 'puce', fond: '#e9e4f7', encre: '#4b3a8c', libelle: 'systemd' },
  postgresql: { icone: 'base', fond: '#dfeaf9', encre: '#1d4f91', libelle: 'PostgreSQL' },
  kubernetes: { icone: 'roue', fond: '#e1e7ff', encre: '#2f49b8', libelle: 'Kubernetes' },
  nginx: { icone: 'serveur', fond: '#e4f6ed', encre: '#138a57', libelle: 'nginx' },
  tls: { icone: 'cadenas', fond: '#fff2d2', encre: '#8a5a00', libelle: 'TLS' },
  certbot: { icone: 'cle', fond: '#fdf0d9', encre: '#8a5a00', libelle: 'certbot' },
  dns: { icone: 'globe', fond: '#efe6fb', encre: '#6a3fb0', libelle: 'DNS' },
  redis: { icone: 'flamme', fond: '#fde6e4', encre: '#b8322a', libelle: 'Redis' },
  docker: { icone: 'serveur', fond: '#dff1fb', encre: '#13658f', libelle: 'Docker' },
  reseau: { icone: 'reseau', fond: '#e7f0ec', encre: '#0b4430', libelle: 'Réseau' },
};

export function techno(nom: string) {
  return TECHNOS[nom] ?? { icone: 'serveur' as NomIcone, fond: '#eef1ef', encre: '#2b3530', libelle: nom };
}
