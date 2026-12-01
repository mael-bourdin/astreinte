// Pictogrammes 24×24 à trait. Chaque entrée = contenu SVG (chemins).
export const ICONES = {
  base: '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  roue: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3.5v6M12 14.5v6M3.5 12h6M14.5 12h6"/>',
  serveur: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
  flamme: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.6 3-5.6 3.5-9.3 2.3 1.4 3.3 3.3 3.3 5.4 1-.6 1.6-1.7 1.8-2.9 2.4 1.8 4.4 4.1 4.4 6.8 0 3.6-2.6 6.2-6.5 6.2Z"/>',
  terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15h4.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.7 5.4 3.7 8.5s-1.2 5.9-3.7 8.5c-2.5-2.6-3.7-5.4-3.7-8.5S9.5 6.1 12 3.5Z"/>',
  cadenas: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  cle: '<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16.5 6.5l2.5 2.5"/>',
  puce: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
  loupe: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevron: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
  copier: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
  crayon: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
  drapeau: '<path d="M5.5 21V4M5.5 4h11l-2 4 2 4h-11"/>',
  bouclier: '<path d="M12 3 5 6v5.5c0 4.3 3 7.9 7 9.5 4-1.6 7-5.2 7-9.5V6Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  coche: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  livre: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5Z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
} as const;
export type NomIcone = keyof typeof ICONES;

const TECHNOS: Record<string, { icone: NomIcone; libelle: string }> = {
  postgresql: { icone: 'base', libelle: 'PostgreSQL' },
  kubernetes: { icone: 'roue', libelle: 'Kubernetes' },
  nginx: { icone: 'serveur', libelle: 'nginx' },
  redis: { icone: 'flamme', libelle: 'Redis' },
  linux: { icone: 'terminal', libelle: 'Linux' },
  dns: { icone: 'globe', libelle: 'DNS' },
  tls: { icone: 'cadenas', libelle: 'TLS' },
  certbot: { icone: 'cle', libelle: 'certbot' },
  systemd: { icone: 'puce', libelle: 'systemd' },
};
export const techno = (nom: string) => TECHNOS[nom] ?? { icone: 'serveur' as NomIcone, libelle: nom };
