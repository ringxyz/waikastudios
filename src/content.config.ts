import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const proyectos = defineCollection({
  loader: glob({ base: './src/content/proyectos', pattern: '*.json' }),
  schema: z.object({
    nombre: z.string().min(1),
    descripcion: z.string().min(1),
    descripcionEn: z.string().optional(),
    imagen: z.string().min(1),
    alt: z.string().min(1),
    altEn: z.string().optional(),
    enlace: z.url(),
    credito: z.enum(['agencia', 'directo', 'demo']),
    sector: z.enum(['salud', 'tecnologia', 'musica', 'gastronomia', 'moda', 'otros']).optional(),
    resumen: z.string().optional(),
    resumenEn: z.string().optional(),
    alcance: z.array(z.string()).optional(),
    alcanceEn: z.array(z.string()).optional(),
    oculto: z.boolean().default(false),
    orden: z.number().int().nonnegative(),
  }),
});

export const collections = { proyectos };
