import { fields, singleton } from '@keystatic/core';
import { imagenEditable } from './imagen-editable.tsx';

function imagen(label: string, description?: string, required = true) {
  return imagenEditable({
    label, description,
    directory: 'dist/media/logos',
    publicPath: '/media/logos/',
    validation: { isRequired: required },
  }, 'logo');
}

function listaDeLogos(label: string) {
  return fields.array(fields.object({
    nombre: fields.text({ label: 'Nombre', validation: { isRequired: true } }),
    imagen: imagen('Archivo del logo'),
    soloImagen: fields.checkbox({
      label: 'El logo ya incluye el nombre',
      description: 'Oculta el rótulo a su lado y conserva el nombre para lectores de pantalla.',
    }),
  }), {
    label,
    itemLabel: item => item.fields.nombre.value || 'Nuevo logo',
  });
}

export const logosWeb = singleton({
  label: 'Logos',
  path: 'src/config/logos-web',
  format: { data: 'json' },
  previewUrl: '/#portafolio',
  schema: {
    fondoClaro: imagen('Logo de Waika para fondo claro', 'Se muestra en la cabecera de la web.'),
    fondoOscuro: imagen('Logo de Waika para fondo oscuro', 'Se muestra en el pie. Si lo dejas vacío, se invierten los colores del logo de la cabecera.', false),
    pagos: listaDeLogos('Métodos de pago · pie de página'),
    tecnologias: listaDeLogos('Tecnologías · portada'),
  },
});
