import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import {
  createEditionSchema,
  createGalleryItemSchema,
  createModalitySchema,
} from './lib/media-catalog';

const editions = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/editions' }),
  schema: ({ image }) => createEditionSchema(image()),
});

const gallery = defineCollection({
  loader: file('src/content/gallery/gallery.json'),
  schema: ({ image }) => createGalleryItemSchema(image()),
});

const modalities = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/modalities' }),
  schema: ({ image }) => createModalitySchema(image()),
});

export const collections = {
  editions,
  gallery,
  modalities,
};
