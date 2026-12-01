// Genera blog.html e articoli/*.html dai file .txt in sito/blog/.
// Formato: riga 1 = titolo, riga 2 = data (AAAA-MM-GG), riga vuota, poi il testo
// (i paragrafi sono separati da una riga vuota).
// Uso: node build-blog.js   (su Netlify parte da solo, vedi netlify.toml)
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'sito', 'blog');
const OUT = path.join(__dirname, 'articoli');
const WA = 'https://wa.me/393403453456';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const data_it = d => new Date(d + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });

function pagina({ titolo, prefisso, attivo, corpo }) {
  const p = prefisso;
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titolo)} · Peppino Pippottino</title>
<link rel="stylesheet" href="${p}style.css">
</head>
<body>
<header>
<a class="logo" href="${p}index.html">Peppino Pippottino</a>
<nav>
<a href="${p}index.html">Home</a>
<a href="${p}servizi.html">Servizi</a>
<a href="${p}portfolio.html">Portfolio</a>
<a href="${p}chi-sono.html">Chi sono</a>
<a href="${p}recensioni.html">Recensioni</a>
<a${attivo ? ' class="attivo"' : ''} href="${p}blog.html">Blog</a>
<a href="${p}contatti.html">Contatti</a>
</nav>
</header>
<main>
${corpo}
</main>
<footer>© Peppino Pippottino · Esercitazione</footer>
</body>
</html>
`;
}

const articoli = fs.existsSync(SRC)
  ? fs.readdirSync(SRC).filter(f => f.endsWith('.txt')).map(f => {
      const righe = fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\r/g, '').split('\n');
      const titolo = (righe[0] || '').trim();
      const data = (righe[1] || '').trim();
      if (!titolo || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        console.warn(`Saltato ${f}: servono titolo (riga 1) e data AAAA-MM-GG (riga 2)`);
        return null;
      }
      const paragrafi = righe.slice(2).join('\n').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
      return { slug: f.replace(/\.txt$/, ''), titolo, data, paragrafi };
    }).filter(Boolean).sort((a, b) => b.data.localeCompare(a.data))
  : [];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const a of articoli) {
  const corpo = `<p class="segn"><a href="../blog.html">← Tutti gli articoli</a></p>
<h1>${esc(a.titolo)}</h1>
<p class="sotto">${data_it(a.data)}</p>
${a.paragrafi.map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('\n')}
<a class="btn" href="${WA}">Scrivimi su WhatsApp</a>`;
  fs.writeFileSync(path.join(OUT, a.slug + '.html'), pagina({ titolo: a.titolo, prefisso: '../', attivo: true, corpo }));
}

const elenco = articoli.length
  ? `<div class="griglia">\n${articoli.map(a => `<a class="card" href="articoli/${a.slug}.html"><h2>${esc(a.titolo)}</h2><p>${data_it(a.data)}</p></a>`).join('\n')}\n</div>`
  : '<p class="segn">Nessun articolo per ora.</p>';

fs.writeFileSync(path.join(__dirname, 'blog.html'), pagina({
  titolo: 'Blog', prefisso: '', attivo: true,
  corpo: `<h1>Blog</h1>\n<p class="sotto">Articoli e racconti.</p>\n${elenco}`
}));

console.log(`Blog generato: ${articoli.length} articoli`);
