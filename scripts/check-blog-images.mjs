import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' });
const previousWindow = globalThis.window;
globalThis.window = { localStorage: { getItem: () => 'nl' } };
try {
  const { blogImageProps } = await server.ssrLoadModule('/src/utils/blogImages.ts');
  const original = 'https://res.cloudinary.com/demo/image/upload/v123/blog/photo.png';
  const gallery = blogImageProps(original);
  assert.match(gallery.src, /f_webp,q_auto,w_800,c_limit\/v123\/blog\/photo.png$/);
  assert.equal(gallery.srcSet.split(', ').length, 4);
  const hero = blogImageProps(original, true);
  assert.match(hero.src, /w_1920,c_limit/);
  assert.equal(hero.sizes, '100vw');
  assert.match(hero.srcSet, /2400w$/);
  // Reusing a transformed API image must replace rather than stack transformations.
  assert.equal(blogImageProps(gallery.src, true).src, hero.src);
  for (const url of [original.replace('.png', '.gif'), original.replace('.png', '.svg'), '/assets/photo.jpg', 'https://example.com/image/upload/photo.png']) {
    assert.deepEqual(blogImageProps(url), { src: url });
  }
  const { BlogMediaGallery } = await server.ssrLoadModule('/src/components/blog/BlogMediaGallery.tsx');
  const { LanguageProvider } = await server.ssrLoadModule('/src/i18n/LanguageContext.tsx');
  const media = [{ _id: 'image', url: original, type: 'image', role: 'process', caption: 'Original caption', credit: 'Original credit' }, { _id: 'video', url: 'https://example.com/video.mp4', type: 'video', role: 'process', caption: '', credit: '' }];
  const html = renderToStaticMarkup(React.createElement(LanguageProvider, null, React.createElement(BlogMediaGallery, { media })));
  assert(html.includes('srcSet=') && html.includes('loading="lazy"'));
  assert(html.includes('preload="none"'));
  assert(html.includes('Original caption') && html.includes('Original credit'));
  console.log('PASS: responsive blog images, hero priority sizes, unchanged GIF/SVG/external media, lazy gallery and deferred video loading.');
} finally { globalThis.window = previousWindow; await server.close(); }
