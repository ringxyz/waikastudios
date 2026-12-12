/** Comprueba direcciones absolutas HTTP(S) antes de guardarlas o publicarlas. */
export function esEnlaceWeb(valor) {
  if (typeof valor !== 'string' || !/^https?:\/\/[^/?#\s\\]+(?:[/?#][^\s\\]*)?$/i.test(valor)) return false;
  if (!URL.canParse(valor)) return false;
  const { hostname } = new URL(valor);
  if (hostname.startsWith('[')) return true;
  const partes = hostname.replace(/\.$/, '').split('.');
  return partes.every(parte => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(parte));
}
