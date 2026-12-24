import { describe, it, expect } from 'vitest';
import { EDICOES_CULTURAIS, getAllEdicoes, getEdicaoByYear, getAllMedia } from './edicoes';
import fs from 'node:fs';
import path from 'node:path';

describe('Edicoes Culturais Data & Media Verification', () => {
  const frontendRoot = path.resolve(__dirname, '../..');
  const publicDir = path.join(frontendRoot, 'public');

  it('should contain data for 2017, 2018, 2019, and 2020', () => {
    const years = [2017, 2018, 2019, 2020] as const;
    years.forEach((year) => {
      expect(EDICOES_CULTURAIS[year]).toBeDefined();
      expect(EDICOES_CULTURAIS[year].year).toBe(year);
      expect(EDICOES_CULTURAIS[year].items.length).toBeGreaterThan(0);
      expect(EDICOES_CULTURAIS[year].coverImage).toMatch(/^src\/assets\/media\//);
    });
  });

  it('should return all editions ordered by year descending', () => {
    const edicoes = getAllEdicoes();
    expect(edicoes.length).toBe(4);
    expect(edicoes[0].year).toBe(2020);
    expect(edicoes[1].year).toBe(2019);
    expect(edicoes[2].year).toBe(2018);
    expect(edicoes[3].year).toBe(2017);
  });

  it('should find edition by year', () => {
    const edicao2019 = getEdicaoByYear(2019);
    expect(edicao2019).toBeDefined();
    expect(edicao2019?.year).toBe(2019);
    expect(edicao2019?.editionName).toContain('2019');
  });

  it('should verify every photo/poster exists in src/assets/media and every video exists in public/media', () => {
    const allMedia = getAllMedia();
    expect(allMedia).toHaveLength(59);

    for (const media of allMedia) {
      if (media.type === 'image') {
        expect(media.assetPath).toBeTruthy();
        const fullImagePath = path.join(frontendRoot, media.assetPath!);
        expect(fs.existsSync(fullImagePath)).toBe(true);
        expect(fs.statSync(fullImagePath).size).toBeGreaterThan(0);
      } else {
        const relativeVideoPath = media.src.startsWith('/') ? media.src.slice(1) : media.src;
        const fullVideoPath = path.join(publicDir, relativeVideoPath);
        expect(fs.existsSync(fullVideoPath)).toBe(true);
        expect(fs.statSync(fullVideoPath).size).toBeGreaterThan(0);

        expect(media.posterAssetPath).toBeTruthy();
        const fullPosterPath = path.join(frontendRoot, media.posterAssetPath!);
        expect(fs.existsSync(fullPosterPath)).toBe(true);
        expect(fs.statSync(fullPosterPath).size).toBeGreaterThan(0);
      }
    }
  });

  it('should contain exact counts of 45 image items and 14 video items', () => {
    const allMedia = getAllMedia();
    const images = allMedia.filter((m) => m.type === 'image');
    const videos = allMedia.filter((m) => m.type === 'video');

    expect(images).toHaveLength(45);
    expect(videos).toHaveLength(14);
  });
});
