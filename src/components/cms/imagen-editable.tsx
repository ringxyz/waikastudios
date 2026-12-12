import { fields } from '@keystatic/core';
import React, { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';

type Opciones = Parameters<typeof fields.image>[0];

export function imagenEditable(opciones: Opciones, nombre: 'captura' | 'foto' | 'logo') {
  const campo = fields.image(opciones);
  return {
    ...campo,
    Input({ value, onChange, forceValidation }: Parameters<typeof campo.Input>[0]) {
      const id = useId();
      const selector = useRef<HTMLInputElement>(null);
      const seleccion = useRef(0);
      const [vista, setVista] = useState('');
      const [error, setError] = useState('');
      useEffect(() => {
        if (!value) {
          setVista('');
          return;
        }
        const ext = value.extension.toLowerCase();
        const mime = ext === 'svg' ? 'image/svg+xml' : ext === 'jpg' ? 'image/jpeg' : 'image/' + ext;
        const url = URL.createObjectURL(new Blob([value.data as BlobPart], { type: mime }));
        setVista(url);
        return () => URL.revokeObjectURL(url);
      }, [value]);

      async function elegir(evento: ChangeEvent<HTMLInputElement>) {
        const archivo = evento.currentTarget.files?.[0];
        evento.currentTarget.value = '';
        if (!archivo) return;
        const turno = ++seleccion.current;
        const extension = archivo.name.match(/\.([a-z0-9]+)$/i)?.[1];
        if (!extension || (archivo.type && !archivo.type.startsWith('image/'))) {
          setError('Elige un archivo de imagen con extensión, por ejemplo .png o .jpg.');
          return;
        }
        setError('');
        try {
          const data = new Uint8Array(await archivo.arrayBuffer());
          if (seleccion.current === turno) onChange({ data, extension, filename: archivo.name });
        } catch {
          if (seleccion.current === turno) setError('No se pudo leer el archivo. Vuelve a elegirlo.');
        }
      }

      const mensaje = error || (forceValidation && opciones.validation?.isRequired && !value ? 'Selecciona una imagen para guardar.' : '');
      const boton: React.CSSProperties = {
        font: 'inherit', color: 'inherit', background: 'transparent', border: '1px solid currentColor',
        borderRadius: '6px', padding: '.45rem .8rem', cursor: 'pointer',
      };
      return <div role="group" aria-labelledby={id} style={{
        display: 'grid', gap: '.5rem', justifyItems: 'start', minWidth: 0,
        fontFamily: 'var(--kui-typography-font-family-base, system-ui)', fontSize: '.9rem',
        color: 'var(--kui-color-foreground-neutral, CanvasText)',
      }}>
        <strong id={id}>{opciones.label}</strong>
        {opciones.description && <span id={id + '-ayuda'}>{opciones.description}</span>}
        {value && vista && <img src={vista} alt={opciones.label} style={{ display: 'block', maxWidth: '100%', maxHeight: '12rem', objectFit: 'contain' }} />}
        <input ref={selector} type="file" accept="image/*" hidden onChange={elegir} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem' }}>
          <button type="button" style={boton} aria-invalid={mensaje ? true : undefined}
            aria-describedby={mensaje ? id + '-error' : opciones.description ? id + '-ayuda' : undefined}
            onClick={() => selector.current?.click()}>{value ? 'Cambiar' : 'Subir'} {nombre}</button>
          {value && <button type="button" style={boton} onClick={() => {
            seleccion.current++;
            setError('');
            onChange(null);
          }}>Quitar {nombre}</button>}
        </div>
        {mensaje && <span id={id + '-error'} role="alert">{mensaje}</span>}
      </div>;
    },
  };
}
