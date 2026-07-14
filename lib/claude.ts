import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export const NEWSPAPER_CONFIG: Record<string, { name: string; domain: string; color: string; cssClass: string }> = {
  lavanguardia: { name: 'La Vanguardia', domain: 'lavanguardia.com', color: '#1c3d7c', cssClass: 'tag-lavanguardia' },
  larazon:      { name: 'La Razón',      domain: 'larazon.es',       color: '#c8102e', cssClass: 'tag-larazon' },
  elpais:       { name: 'El País',       domain: 'elpais.com',       color: '#0063a5', cssClass: 'tag-elpais' },
  abc:          { name: 'ABC',           domain: 'abc.es',           color: '#d8232a', cssClass: 'tag-abc' },
  elmundo:      { name: 'El Mundo',      domain: 'elmundo.es',       color: '#d43000', cssClass: 'tag-elmundo' },
  elespanol:    { name: 'El Español',    domain: 'elespanol.com',    color: '#003399', cssClass: 'tag-elespanol' },
  publico:      { name: 'Público',       domain: 'publico.es',       color: '#e00000', cssClass: 'tag-publico' },
  elcorreo:     { name: 'El Correo',     domain: 'elcorreo.com',     color: '#003366', cssClass: 'tag-elcorreo' },
  lavoz:        { name: 'La Voz de Galicia', domain: 'lavozdegalicia.es', color: '#b00000', cssClass: 'tag-lavoz' },
  ara:          { name: 'Ara',           domain: 'ara.cat',          color: '#e63000', cssClass: 'tag-ara' },
}

export interface GenerateOptions {
  date: string           // ISO date "2026-05-22"
  dateLabel: string      // "viernes, 22 de mayo de 2026"
  newspapers: string[]   // keys from NEWSPAPER_CONFIG
  format: 'html' | 'simplified' | 'plain'
  editionNumber?: number
}

export async function generateDossier(opts: GenerateOptions): Promise<string> {
  const { date, dateLabel, newspapers, format, editionNumber = 1 } = opts

  const selectedNewspapers = newspapers
    .filter(n => NEWSPAPER_CONFIG[n])
    .map(n => `${NEWSPAPER_CONFIG[n].name} → ${NEWSPAPER_CONFIG[n].domain}`)
    .join(', ')

  const colorCss = newspapers
    .filter(n => NEWSPAPER_CONFIG[n])
    .map(n => `.tag-${n} { background: ${NEWSPAPER_CONFIG[n].color}; }`)
    .join('\n  ')

  const prompt = `Eres un agregador de prensa español. Genera el dossier diario de prensa para HOY, ${dateLabel}.

PERIÓDICOS A CUBRIR: ${selectedNewspapers}

INSTRUCCIONES:
1. Busca y sintetiza los 7-8 temas más importantes del día en España.
2. Para cada tema escribe:
   - Titular propio (no copies titulares reales)
   - Subtítulo/deck (1-2 frases)
   - Resumen neutro de 4-6 frases con los hechos comunes
   - Una línea por cada periódico con su ángulo editorial habitual
   - Para cada periódico: un enlace Google site: con patrón EXACTO:
     https://www.google.com/search?q=<keywords>+site%3A<dominio>&tbs=qdr:w
3. El primer tema debe ser la apertura (el más importante).
4. Tono neutro en los resúmenes. Los POV describen el enfoque editorial sin caricaturizar.
5. NO inventes URLs concretas de artículos. Usa SIEMPRE el patrón Google site:.

FORMATO DE SALIDA: HTML completo con layout de periódico usando este CSS base:

\`\`\`html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>El Agregador — ${dateLabel}</title>
<style>
  :root {
    --ink: #1a1a1a; --paper: #f4efe6; --paper-edge: #e7dfce;
    --rule: #2a2a2a; --accent: #8b0000; --muted: #555;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    background: var(--paper); color: var(--ink);
    font-family: Georgia, "Times New Roman", serif; line-height: 1.5;
    background-image: radial-gradient(rgba(0,0,0,0.03) 1px, transparent 1px);
    background-size: 3px 3px;
  }
  .newspaper { max-width: 1200px; margin: 24px auto; padding: 32px 40px 64px; background: var(--paper); border: 1px solid var(--paper-edge); box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
  header.masthead { text-align: center; border-bottom: 4px double var(--rule); padding-bottom: 12px; margin-bottom: 16px; }
  .topbar { display: flex; justify-content: space-between; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; border-bottom: 1px solid var(--rule); padding-bottom: 6px; margin-bottom: 10px; }
  h1.title { font-family: Georgia, serif; font-size: 78px; margin: 6px 0 2px; letter-spacing: 2px; font-weight: 900; }
  .subtitle { font-style: italic; font-size: 14px; letter-spacing: 4px; text-transform: uppercase; color: #444; }
  .meta-row { display: flex; justify-content: space-between; font-size: 12px; margin-top: 8px; text-transform: uppercase; letter-spacing: 1px; }
  .nota-editor { font-size: 12px; font-style: italic; color: var(--muted); text-align: center; margin: 10px 0 18px; padding: 8px 12px; border-top: 1px dotted var(--rule); border-bottom: 1px dotted var(--rule); }
  .kicker { text-transform: uppercase; letter-spacing: 2px; font-size: 11px; color: var(--accent); font-weight: bold; margin-bottom: 6px; }
  .lead { display: grid; grid-template-columns: 2fr 1fr; gap: 28px; padding: 12px 0 16px; border-bottom: 2px solid var(--rule); margin-bottom: 18px; }
  .lead .headline h2 { font-family: Georgia, serif; font-size: 44px; line-height: 1.05; margin: 0 0 10px; }
  .lead .deck { font-size: 16px; font-style: italic; color: #333; margin-bottom: 12px; }
  .columns { column-count: 2; column-gap: 36px; column-rule: 1px solid #bbb; font-size: 14px; text-align: justify; }
  .columns p:first-child::first-letter { font-family: Georgia, serif; font-size: 52px; float: left; line-height: 0.9; padding: 4px 8px 0 0; font-weight: bold; }
  .sidebar { font-size: 13px; border-left: 1px solid #aaa; padding-left: 20px; }
  .sidebar h4 { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 6px; border-bottom: 1px solid var(--rule); padding-bottom: 4px; }
  .pov-row { margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px dotted #bbb; }
  .pov-row:last-child { border-bottom: none; }
  .source-tag { display: inline-block; font-size: 10px; font-weight: bold; letter-spacing: 1px; padding: 2px 6px; margin-right: 6px; color: white; text-transform: uppercase; border-radius: 2px; vertical-align: middle; }
  ${colorCss}
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; margin-top: 18px; }
  article.story { padding: 10px 0; border-top: 1px solid var(--rule); }
  article.story h3 { font-family: Georgia, serif; font-size: 24px; line-height: 1.1; margin: 4px 0 6px; }
  article.story .deck { font-style: italic; color: #333; font-size: 14px; margin-bottom: 8px; }
  article.story .body { font-size: 14px; text-align: justify; margin-bottom: 10px; }
  .pov-block { background: rgba(0,0,0,0.035); border-left: 3px solid var(--rule); padding: 10px 12px; font-size: 12.5px; }
  .pov-block h5 { margin: 0 0 6px; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; }
  .pov-item { margin-bottom: 6px; line-height: 1.4; }
  .pov-item a { color: var(--ink); text-decoration: underline; }
  footer.pie { margin-top: 40px; border-top: 3px double var(--rule); padding-top: 14px; font-size: 12px; text-align: center; color: var(--muted); font-style: italic; }
  .divider { border: 0; border-top: 2px solid var(--rule); margin: 22px 0 10px; }
  @media (max-width: 860px) { .lead { grid-template-columns: 1fr; } .columns { column-count: 1; } .grid { grid-template-columns: 1fr; } h1.title { font-size: 54px; } }
</style>
</head>
<body>
<div class="newspaper">
  <!-- CABECERA -->
  <header class="masthead">
    <div class="topbar">
      <span>Agregador de prensa · España</span>
      <span>Nº ${editionNumber} · Año I</span>
      <span>${dateLabel}</span>
    </div>
    <h1 class="title">El Agregador</h1>
    <div class="subtitle">— Cuatro cabeceras, una mirada —</div>
    <div class="meta-row">
      <span><strong>Edición de mañana</strong></span>
      <span>${newspapers.map(n => NEWSPAPER_CONFIG[n]?.name).filter(Boolean).join(' · ')}</span>
      <span>[TITULAR DEL TEMA PRINCIPAL]</span>
    </div>
  </header>
  <div class="nota-editor">Resúmenes neutros redactados a partir de la cobertura pública de hoy. Los enfoques reflejan la tónica editorial habitual de cada cabecera. Cada enlace abre una búsqueda acotada a la última semana.</div>
  <!-- APERTURA -->
  <!-- SECUNDARIAS -->
  <!-- PIE -->
  <footer class="pie"><p>El Agregador · Edición del ${dateLabel} · ${newspapers.map(n => NEWSPAPER_CONFIG[n]?.name).filter(Boolean).join(', ')}.<br>Resúmenes neutros elaborados a partir de coberturas públicas.</p></footer>
</div>
</body>
</html>
\`\`\`

Genera el HTML COMPLETO con todos los temas, respetando ese esqueleto y añadiendo el contenido real del día ${dateLabel}. Devuelve SOLO el HTML, sin explicaciones adicionales.`

  const message = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 16000,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude')

  // Limpiar posibles markdown fences
  return content.text
    .replace(/^```html\n?/i, '')
    .replace(/\n?```$/i, '')
    .trim()
}

export function formatDateLabel(date: Date): string {
  const dias = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado']
  const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
  return `${dias[date.getDay()]}, ${date.getDate()} de ${meses[date.getMonth()]} de ${date.getFullYear()}`
}
