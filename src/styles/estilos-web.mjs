const fuentes = new Map([
  ['manrope', 'Manrope, Arial, sans-serif'],
  ['playfair', '"Playfair Display", Georgia, serif'],
  ['arial', 'Arial, sans-serif'],
  ['georgia', 'Georgia, serif'],
  ['sistema', 'system-ui, sans-serif'],
]);

const escalas = new Map([['compacto', '0.85'], ['grande', '1.15']]);
const tinta = '#10110f';
const blanco = '#ffffff';

function colorHexadecimal(valor) {
  return typeof valor === 'string' && /^#[0-9a-f]{6}$/i.test(valor) ? valor.toLowerCase() : undefined;
}

function canales(color) {
  return [1, 3, 5].map(inicio => parseInt(color.slice(inicio, inicio + 2), 16));
}

function mezclar(color, destino, cantidad) {
  const destinoRgb = canales(destino);
  const rgb = canales(color).map((canal, i) => Math.round(canal + (destinoRgb[i] - canal) * cantidad));
  return '#' + rgb.map(canal => canal.toString(16).padStart(2, '0')).join('');
}

function luminancia(color) {
  const [rojo, verde, azul] = canales(color).map(canal => {
    const valor = canal / 255;
    return valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
}

function contraste(texto, fondo) {
  const a = luminancia(texto);
  const b = luminancia(fondo);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// Conserva el color elegido en el texto si ya se lee sobre esa superficie.
function textoSobre(color, fondo, destino) {
  for (let paso = 0; paso < 20; paso++) {
    const candidato = mezclar(color, destino, paso / 20);
    if (contraste(candidato, fondo) >= 4.5) return candidato;
  }
  return destino;
}

function textoDeBoton(fondo, preferido) {
  return [preferido, blanco, tinta].find(color => contraste(color, fondo) >= 4.5) || '#000000';
}

export function generarEstilosWeb(configuracion) {
  const config = configuracion ?? {};
  const variables = [];
  function asignar(nombre, valor) {
    if (valor !== undefined) variables.push(`  --${nombre}: ${valor};`);
  }

  asignar('sans', fuentes.get(config.fuenteCuerpo));
  asignar('fuente-titulos', fuentes.get(config.fuenteTitulos));
  asignar('fuente-h1', fuentes.get(config.fuenteH1));
  asignar('fuente-h2', fuentes.get(config.fuenteH2));
  asignar('escala-h1', escalas.get(config.tamanoH1));
  asignar('escala-h2', escalas.get(config.tamanoH2));

  const principal = colorHexadecimal(config.colorPrincipal);
  const principalCambiado = principal && principal !== '#9bd22d';
  const suave = principalCambiado ? mezclar(principal, blanco, 0.69) : '#dff1ba';
  if (principalCambiado) {
    asignar('acid', principal);
    asignar('acid-soft', suave);
    asignar('paper-2', mezclar(principal, blanco, 0.93));
    asignar('texto-sobre-principal', textoDeBoton(principal, tinta));
    asignar('principal-en-oscuro', textoSobre(principal, '#252722', blanco));
  }

  const secundario = colorHexadecimal(config.colorSecundario);
  const secundarioCambiado = secundario && secundario !== '#527500';
  if (secundarioCambiado) {
    const textoSecundario = textoSobre(secundario, '#e8e8e8', tinta);
    asignar('acid-deep', secundario);
    asignar('texto-sobre-secundario', textoDeBoton(secundario, blanco));
    asignar('secundario-en-claro', textoSecundario);
    asignar('fondo-garantia', mezclar(secundario, tinta, 0.65));
  }
  if (principalCambiado || secundarioCambiado) {
    asignar('precio-opcion', textoSobre(secundarioCambiado ? secundario : '#506f00', suave, tinta));
  }

  if (!variables.length) return '/* Estilos originales de Waika Studios. */\n';
  const controles = fuentes.has(config.fuenteCuerpo) ? 'button, input, textarea, select { font-family: var(--sans); }\n' : '';
  return `:root {\n${variables.join('\n')}\n}\n${controles}`;
}
