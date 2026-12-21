// Gera em homolog/ uma prévia estática do site público, que abre em qualquer hospedagem de arquivos.
// Os formulários vão direto para o WhatsApp e o painel não entra na prévia.
import { spawn, execSync } from 'node:child_process';
import { cp, mkdir, rm, writeFile, readFile, readdir, rename } from 'node:fs/promises';
const env = { ...process.env, HOMOLOG: '1', DATABASE_URL: '', NEXT_PUBLIC_HOMOLOG: '1', PORT: '3055' }, U = 'http://localhost:3055', out = 'homolog';
execSync('npx next build', { env, stdio: 'inherit' }); const srv = spawn('npx', ['next', 'start', '-p', '3055'], { env, stdio: 'ignore', detached: true });
for (let i = 0; i < 40; i++) { try { if ((await fetch(U)).ok) break; } catch { await new Promise(r => setTimeout(r, 500)); } }
try {
  await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
  const paths = [...(await (await fetch(U + '/sitemap.xml')).text()).matchAll(/<loc>[^<]*?:\/\/[^/<]+([^<]*)<\/loc>/g)].map(m => m[1] || '/'), nome = p => p === '/' ? 'inicio' : p.slice(1).replace(/\//g, '--'), nomes = paths.map(nome);
  const caminhos = t => t.replace(/url\((["']?)\/(fonts|muro)/g, 'url($1../../../$2'); // relativos ao arquivo de estilo
  for (const p of paths) await writeFile(`${out}/${nome(p)}.txt`, await (await fetch(U + p)).text());
  await cp('public', out, { recursive: true }); await cp('.next-homolog/static', `${out}/_next/static`, { recursive: true });
  for (const c of (await readdir(out + '/_next/static', { recursive: true })).filter(c => c.endsWith('.css'))) { const a = `${out}/_next/static/${c}`; await writeFile(a, caminhos(await readFile(a, 'utf8'))); }
  // algumas hospedagens reservam nomes que começam com "_"; o nome novo tem o mesmo tamanho para não alterar os dados embutidos
  await rename(`${out}/_next`, `${out}/xnext`);
  for (const a of (await readdir(out, { recursive: true })).filter(a => /\.(txt|js|css)$/.test(a))) { const t = await readFile(`${out}/${a}`, 'utf8'); if (t.includes('_next/')) await writeFile(`${out}/${a}`, t.replaceAll('_next/', 'xnext/')); }
  await writeFile(`${out}/index.html`, `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Canário Car</title>
<meta name="claude:search" content="Prévia do site de uma loja de seminovos em São Gonçalo. O visitante percorre o pátio em 3D com as fotos reais dos carros, filtra o estoque, abre a ficha de cada veículo, monta uma proposta, calcula aluguel por semana e fala no WhatsApp. Visual preto e amarelo. Car dealership website.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>html{background:#0a0a0a}</style></head><body><noscript>Ative o JavaScript para abrir a prévia.</noscript><script>
(async () => {
  const P = ${JSON.stringify(nomes)}, h = location.hash.slice(1), f = P.includes(h) ? h : 'inicio';
  addEventListener('hashchange', () => { const n = location.hash.slice(1); if (P.includes(n)) { scrollTo(0, 0); location.reload(); } });
  history.scrollRestoration = 'manual';
  const d = new DOMParser().parseFromString(await (await fetch('./' + f + '.txt')).text(), 'text/html');
  document.querySelectorAll('title,meta[name=viewport]').forEach(e => e.remove());
  // os dados embutidos precisam rodar antes do código do Next.js
  const js = [...d.querySelectorAll('script:not([type="application/ld+json"])')]; js.forEach(n => n.remove());
  const troca = n => { const s = document.createElement('script'); for (const a of n.attributes) s.setAttribute(a.name, a.value); s.textContent = n.textContent; if (s.src) s.async = false; return s; };
  document.head.append(...[...d.head.childNodes].map(n => document.importNode(n, true))); document.body.replaceChildren(...[...d.body.childNodes].map(n => document.importNode(n, true)));
  for (const n of [...js.filter(x => !x.src), ...js.filter(x => x.src)]) document.body.append(troca(n));
})();
</script></body></html>`);
  console.log(nomes.length, 'páginas,', (await readdir(out, { recursive: true, withFileTypes: true })).filter(f => f.isFile()).length, 'arquivos');
} finally { try { process.kill(-srv.pid); } catch {} }
