// One set of USD prices for the calculator, the lead form and the server.
export const tarifaWeb = {
  base: 250, adicional: 75, eur: 0.92,
  extras: { admin: 100, form: 45, chatbot: 180, onboarding: 90, signup: 55, weekly: 140 }
};

const funciones = {
  admin: 'Contenido editable', form: 'Formulario de contacto', chatbot: 'Chatbot con IA',
  onboarding: 'Formulario guiado', signup: 'Suscripción al boletín', weekly: 'Boletín semanal'
};

export function presupuestoWeb(quote) {
  const { pages, addons, currency } = quote ?? {};
  if (!Number.isInteger(pages) || pages < 1 || pages > 10 || !Array.isArray(addons) ||
      addons.length > Object.keys(tarifaWeb.extras).length || !['EUR', 'USD'].includes(currency)) return null;
  const extras = [...new Set(addons)];
  if (extras.some(key => typeof key !== 'string' || !Object.hasOwn(tarifaWeb.extras, key))) return null;
  const usd = tarifaWeb.base + (pages - 1) * tarifaWeb.adicional +
    extras.reduce((total, key) => total + tarifaWeb.extras[key], 0);
  const amount = currency === 'EUR' ? Math.round(usd * tarifaWeb.eur) : usd;
  return { pages, extras: extras.map(key => funciones[key]), amount, currency };
}
