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

function addSafeDirectoryToZip(zip: JSZip, rootDir: string, relDir: string) {
  const absDir = path.resolve(rootDir, relDir);
  if (!absDir.startsWith(rootDir + path.sep) || !fs.existsSync(absDir)) {
    return;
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
      addSafeDirectoryToZip(zip, rootDir, nextRel);
    } else if (entry.isFile()) {
      zip.file(nextRel, fs.readFileSync(nextAbs));
    }
  }
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/export-github', async (_req, res) => {
    try {
      const zip = new JSZip();
      const rootDir = path.resolve(__dirname);

      for (const fileName of GITHUB_EXPORT_ROOT_FILES) {
        const absFile = path.resolve(rootDir, fileName);
        if (absFile.startsWith(rootDir + path.sep) && fs.existsSync(absFile)) {
          zip.file(fileName, fs.readFileSync(absFile));
        }
      }

      for (const dirName of GITHUB_EXPORT_DIRS) {
        addSafeDirectoryToZip(zip, rootDir, dirName);
      }

      const archive = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 9 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Length', String(archive.length));
      res.setHeader('Content-Disposition', 'attachment; filename="cafehop-github-ready.zip"');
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
