// Rend les encadrés GitHub « > [!WARNING] » (et NOTE, TIP, CAUTION) en HTML stylable.
const TITRES = { NOTE: 'Note', TIP: 'Astuce', IMPORTANT: 'Important', WARNING: 'Attention', CAUTION: 'Danger' };

function parcourir(noeud, visite) {
  visite(noeud);
  for (const enfant of noeud.children ?? []) parcourir(enfant, visite);
}

export function remarqueAlertes() {
  return (arbre) =>
    parcourir(arbre, (n) => {
      if (n.type !== 'blockquote') return;
      const para = n.children?.[0];
      const texte = para?.type === 'paragraph' ? para.children?.[0] : null;
      const m = texte?.type === 'text' && texte.value.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n?/);
      if (!m) return;
      const genre = m[1];
      texte.value = texte.value.slice(m[0].length);
      if (!texte.value) para.children.shift();
      if (para.children[0]?.type === 'break') para.children.shift();
      n.data = { hName: 'aside', hProperties: { className: ['alerte', `alerte-${genre.toLowerCase()}`], role: 'note' } };
      n.children.unshift({ type: 'paragraph', data: { hProperties: { className: ['alerte-titre'] } }, children: [{ type: 'text', value: TITRES[genre] }] });
    });
}
