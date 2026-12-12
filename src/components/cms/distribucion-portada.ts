import { fields, singleton } from '@keystatic/core';
import { imagenEditable } from './imagen-editable.tsx';
import { seccionesPortada } from '../../content-web/secciones-portada.mjs';

const opciones = Object.entries(seccionesPortada).map(([value, label]) => ({ value, label }));

export const distribucionPortada = singleton({
  label: 'Diseño y orden de la portada',
  path: 'src/config/distribucion-portada',
  format: { data: 'json' },
  previewUrl: '/',
  schema: {
    estiloCabecera: fields.select({
      label: '¿Qué aparece al entrar?',
      options: [
        { label: 'Titular animado en el centro', value: 'texto' },
        { label: 'Portátil con proyectos o foto', value: 'proyectos' },
      ],
      defaultValue: 'texto',
    }),
    fotoCabecera: imagenEditable({
      label: 'Foto opcional en lugar del portátil',
      description: 'Sube una foto para sustituir el portátil. Quita la foto para mostrar de nuevo los proyectos seleccionados en Textos de la portada.',
      directory: 'dist/media/portada',
      publicPath: '/media/portada/',
    }, 'foto'),
    altFotoEs: fields.text({
      label: 'Texto alternativo de la foto en español',
      description: 'Describe la foto para quien usa un lector de pantalla. Si es decorativa, puedes dejarlo vacío.',
    }),
    altFotoEn: fields.text({
      label: 'Texto alternativo de la foto en inglés',
      description: 'Si lo dejas vacío, se utiliza la descripción en español.',
    }),
    secciones: fields.array(fields.object({
      seccion: fields.select({ label: 'Sección', options: opciones, defaultValue: 'servicios' }),
      visible: fields.checkbox({ label: 'Mostrar en la portada', defaultValue: true }),
    }), {
      label: 'Secciones de la portada',
      description: 'Arrastra las secciones para ordenarlas. Usa cada sección una vez. Desmarca una sección para ocultarla y conservar su contenido.',
      itemLabel: ({ fields: fila }) => {
        const nombre = opciones.find(opcion => opcion.value === fila.seccion.value)?.label || 'Sección';
        return fila.visible.value ? nombre : nombre + ' (oculta)';
      },
    }),
  },
});
