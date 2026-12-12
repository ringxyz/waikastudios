import { fields } from '@keystatic/core';
import { createElement, type ChangeEvent } from 'react';

const hexadecimal = /^#[0-9a-f]{6}$/i;

export function colorDeMarca(label: string, description: string, defaultValue: string) {
  const campo = fields.text({
    label,
    description,
    defaultValue,
    validation: {
      isRequired: true,
      pattern: {
        regex: hexadecimal,
        message: 'Introduce # seguido de seis cifras hexadecimales, por ejemplo #9bd22d.',
      },
    },
  });

  return {
    ...campo,
    Input(props: Parameters<typeof campo.Input>[0]) {
      const elegir = `Elegir ${label.toLowerCase()}`;
      return createElement('div', {
        style: { display: 'flex', alignItems: 'start', gap: '0.75rem' },
      },
      createElement('div', { style: { flex: 1, minWidth: 0 } }, createElement(campo.Input, props)),
      createElement('input', {
        type: 'color',
        'aria-label': elegir,
        title: elegir,
        value: hexadecimal.test(props.value) ? props.value : defaultValue,
        onChange: (event: ChangeEvent<HTMLInputElement>) => props.onChange(event.currentTarget.value),
        style: { cursor: 'pointer', width: '2.75rem', height: '2.75rem', marginTop: '1.5rem' },
      }));
    },
  };
}
