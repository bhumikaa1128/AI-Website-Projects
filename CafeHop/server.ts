import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import JSZip from 'jszip';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { DEMO_CAFES } from './src/data/cafes.ts';
import { generateRuleBasedRecommendations } from './src/utils/recommendations.ts';
import type { AIRecommendationRequest, AIRecommendationResponse } from './src/types/cafe.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const GITHUB_EXPORT_ROOT_FILES = [
  'package.json',
  'index.html',
  'tsconfig.json',
  'vite.config.ts',
  'server.ts',
  '.env.example',
  '.gitignore',
  'metadata.json',
  'README.md',
];

const GITHUB_EXPORT_DIRS = ['src', 'public'];

function collectSafeDirectoryFiles(
  rootDir: string,
  relDir: string,
): Array<{ relPath: string; absPath: string }> {
  const collected: Array<{ relPath: string; absPath: string }> = [];
  const absDir = path.resolve(rootDir, relDir);
  if (!absDir.startsWith(rootDir + path.sep) || !fs.existsSync(absDir)) {
    return collected;
  }
  const entries = fs.readdirSync(absDir, { withFileTypes: true });
  for (const entry of entries) {
    if (
      entry.name.startsWith('.env') ||
      entry.name === 'node_modules' ||
      entry.name === 'dist' ||
      entry.name === '.git'
    ) {
      continue;
    }
    const nextRel = path.posix.join(relDir.replace(/\\/g, '/'), entry.name);
    const nextAbs = path.resolve(rootDir, nextRel);
    if (!nextAbs.startsWith(rootDir + path.sep)) {
      continue;
    }
    if (entry.isDirectory()) {
      collected.push(...collectSafeDirectoryFiles(rootDir, nextRel));
    } else if (entry.isFile()) {
      collected.push({ relPath: nextRel, absPath: nextAbs });
    }
  }
  return collected;
}

function buildPushScripts(cleanUser: string, cleanRepo: string) {
  const remoteUrl = `https://github.com/${cleanUser}/${cleanRepo}.git`;
  const shScript = `#!/usr/bin/env bash
set -euo pipefail

echo "=== CafeHop GitHub Auto-Upload ==="
if ! command -v git >/dev/null 2>&1; then
  echo "Error: Git is not installed. Install Git from https://git-scm.com or use GitHub Desktop."
  exit 1
fi

git init
git add .
if ! git diff --cached --quiet; then
  git commit -m "Initial commit: CafeHop cafes, restaurants & District deals"
fi
git branch -M main
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "${remoteUrl}"
else
  git remote add origin "${remoteUrl}"
fi
echo "Pushing to ${remoteUrl} ..."
git push -u origin main
echo "Done! Refresh https://github.com/${cleanUser}/${cleanRepo}"
`;

  const batScript = [
    '@echo off',
    'echo === CafeHop GitHub Auto-Upload ===',
    'where git >nul 2>nul',
    'if %errorlevel% neq 0 (',
    '  echo Git is not installed. Install from https://git-scm.com or use GitHub Desktop.',
    '  pause',
    '  exit /b 1',
    ')',
    'git init',
    'git add .',
    'git commit -m "Initial commit: CafeHop cafes, restaurants & District deals"',
    'git branch -M main',
    `git remote remove origin >nul 2>nul`,
    `git remote add origin ${remoteUrl}`,
    `echo Pushing to ${remoteUrl} ...`,
    'git push -u origin main',
    'echo.',
    `echo Done! Visit https://github.com/${cleanUser}/${cleanRepo}`,
    'pause',
  ].join('\r\n');

  return { shScript, batScript };
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', venues: DEMO_CAFES.length });
  });

  app.get('/api/export-github', async (req, res) => {
    try {
      const zip = new JSZip();
      const rootDir = path.resolve(__dirname);

      const rawUser = typeof req.query.user === 'string' ? req.query.user : '';
      const rawRepo = typeof req.query.repo === 'string' ? req.query.repo : '';
      const cleanUser = rawUser.trim().replace(/[^a-zA-Z0-9_-]/g, '') || 'your-username';
      const cleanRepo = rawRepo.trim().replace(/[^a-zA-Z0-9._-]/g, '') || 'cafehop-district';
      const partParam = typeof req.query.part === 'string' ? req.query.part : '';

      const rootEntries: Array<{ relPath: string; absPath: string }> = [];
      for (const fileName of GITHUB_EXPORT_ROOT_FILES) {
        const absFile = path.resolve(rootDir, fileName);
        if (absFile.startsWith(rootDir + path.sep) && fs.existsSync(absFile)) {
          rootEntries.push({ relPath: fileName, absPath: absFile });
        }
      }

      const dirEntries = GITHUB_EXPORT_DIRS.flatMap((dirName) =>
        collectSafeDirectoryFiles(rootDir, dirName),
      );
      const allEntries = [...rootEntries, ...dirEntries];

      let selectedEntries = allEntries;
      let downloadFilename = `${cleanRepo}-github.zip`;

      if (partParam === '1' || partParam === '2' || partParam === '3') {
        const realImages = allEntries
          .filter((entry) => entry.relPath.startsWith('src/assets/images/real/'))
          .sort((a, b) => a.relPath.localeCompare(b.relPath));
        const nonImageEntries = allEntries.filter(
          (entry) => !entry.relPath.startsWith('src/assets/images/real/'),
        );

        const c1 = Math.min(realImages.length, Math.max(0, 80 - nonImageEntries.length));
        const c2 = Math.ceil((realImages.length - c1) / 2);

        if (partParam === '1') {
          selectedEntries = [...nonImageEntries, ...realImages.slice(0, c1)];
          downloadFilename = `${cleanRepo}-upload-part-1-of-3.zip`;
        } else if (partParam === '2') {
          selectedEntries = realImages.slice(c1, c1 + c2);
          downloadFilename = `${cleanRepo}-upload-part-2-of-3.zip`;
        } else {
          selectedEntries = realImages.slice(c1 + c2);
          downloadFilename = `${cleanRepo}-upload-part-3-of-3.zip`;
        }
      } else {
        const { shScript, batScript } = buildPushScripts(cleanUser, cleanRepo);
        zip.file('push-to-github.sh', shScript, { unixPermissions: '755' });
        zip.file('push-to-github.bat', batScript);
      }

      for (const item of selectedEntries) {
        zip.file(item.relPath, fs.readFileSync(item.absPath));
      }

      const archive = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 9 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Length', String(archive.length));
      res.setHeader('Content-Disposition', `attachment; filename="${downloadFilename}"`);
      res.setHeader('Cache-Control', 'no-store');
      return res.send(archive);
    } catch (err) {
      console.error('GitHub export error:', err instanceof Error ? err.message : err);
      return res.status(500).json({ error: 'Unable to package repository archive.' });
    }
  });

  app.post('/api/recommend', async (req, res) => {
    const body = req.body as Partial<AIRecommendationRequest> | undefined;
    const budget = body?.budget || '₹200–₹500';
    const purpose = body?.purpose || 'Studying';
    const ambience = body?.ambience || 'Aesthetic';
    const city = body?.city || 'Nagpur';

    const requestPayload: AIRecommendationRequest = {
      budget,
      purpose,
      ambience,
      city,
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      const fallback = generateRuleBasedRecommendations(requestPayload, DEMO_CAFES);
      const response: AIRecommendationResponse = {
        source: 'rule-based',
        note: 'Generated using CafeHop smart matching rules.',
        recommendations: fallback,
      };
      return res.json(response);
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const catalogSummary = DEMO_CAFES.map((c) => ({
        id: c.id,
        name: c.name,
        venueType: c.venueType,
        city: c.city,
        area: c.area,
        category: c.category,
        cuisine: c.cuisine,
        priceTier: c.priceTier,
        priceRangeLabel: c.priceRangeLabel,
        estimatedPriceForTwo: c.estimatedPriceForTwo,
        rating: c.rating,
        ambienceTags: c.ambienceTags,
        purposes: c.purposes,
        offer: c.offer ? `${c.offer.headline} (${c.offer.code})` : undefined,
        highlights: c.popularMenu.slice(0, 2).map((m) => `${m.name} (₹${m.price})`),
      }));

      const prompt = `You are CafeHop's dining & café concierge across India.
User preferences:
- City: ${city}
- Budget per person: ${budget}
- Visit purpose: ${purpose}
- Preferred ambience: ${ambience}

Select the top 3 best matching cafés or restaurants ONLY from this catalog JSON:
${JSON.stringify(catalogSummary)}

Prioritize venues in ${city} if available (if "${city}" is "Other" or has fewer than 3 matches, fill remaining slots with the strongest overall matches and mention the city clearly). Write a crisp, warm, 1-2 sentence explanation for each match referencing real menu items, pricing, ambience, and any active dining discount offer.`;

      const aiResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Always return valid JSON matching the requested schema. Only recommend cafés and restaurants from the provided catalog.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                cafeId: { type: Type.STRING, description: 'Exact id from the catalog' },
                cafeName: { type: Type.STRING, description: 'Exact café or restaurant name from the catalog' },
                estimatedPrice: { type: Type.STRING, description: 'Price range label from catalog' },
                rating: { type: Type.NUMBER, description: 'Rating from catalog' },
                location: { type: Type.STRING, description: 'Area, City' },
                reason: {
                  type: Type.STRING,
                  description: 'Personalized 1-2 sentence explanation including menu highlights and active discount offer',
                },
              },
              required: ['cafeId', 'cafeName', 'estimatedPrice', 'rating', 'location', 'reason'],
            },
          },
        },
      });

      const rawText = (aiResponse.text ?? '[]').trim();
      const parsed = JSON.parse(rawText) as AIRecommendationResponse['recommendations'];

      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('Empty AI recommendation payload');
      }

      const validIds = new Set(DEMO_CAFES.map((c) => c.id));
      const sanitized = parsed
        .filter((item) => item && validIds.has(item.cafeId))
        .slice(0, 3);

      if (sanitized.length === 0) {
        throw new Error('No matching catalog IDs returned');
      }

      const payload: AIRecommendationResponse = {
        source: 'gemini',
        note: 'Personalised with Gemini AI across cafés & restaurants.',
        recommendations: sanitized,
      };
      return res.json(payload);
    } catch (err) {
      console.warn('Gemini recommendation fallback triggered:', err instanceof Error ? err.message : err);
      const fallback = generateRuleBasedRecommendations(requestPayload, DEMO_CAFES);
      const response: AIRecommendationResponse = {
        source: 'rule-based',
        note: 'Generated using CafeHop smart matching rules.',
        recommendations: fallback,
      };
      return res.json(response);
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`CafeHop server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
