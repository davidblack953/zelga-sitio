import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Los productos son archivos en src/content/productos/.
 * El panel de administración escribe exactamente aquí.
 */
const productos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/productos' }),
  schema: z.object({
    nombre: z.string(),
    sku: z.string().optional(),
    categoria: z.enum(['collares', 'aretes', 'pulseras', 'anillos', 'accesorios', 'maquillaje']),
    precio: z.number(),
    detalle: z.string().optional(),
    material: z.string().optional(),
    acero: z.boolean().default(false),
    medida: z.string().optional(),
    stock: z.number().default(1),
    etiqueta: z.string().optional(),
    imagen: z.string().optional(),
    fotos: z.array(z.string()).default([]),
    arte: z.string().default('dije'),
    opciones: z.array(z.string()).default([]),
    tipoOpcion: z.enum(['color', 'talla']).default('color'),
    orden: z.number().default(100),
    publicado: z.boolean().default(true),
  }),
});

export const collections = { productos };
