import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import {
  SessionPayload,
  signToken,
  store,
  verifyPassword,
  verifyToken,
} from './server/store';
import {
  runAdminCopyGenerator,
  runBouquetDesigner,
  runDiyCraftGuide,
  runGiftFinder,
  runHamperCreator,
  runMessageGenerator,
  runShoppingAssistant,
} from './server/ai';
import { Order, OrderStatus, Product } from './src/types';

interface AuthedRequest extends Request {
  session?: SessionPayload;
}

function parseBearer(req: Request): SessionPayload | null {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  return verifyToken(token);
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const session = parseBearer(req);
  if (!session) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  req.session = session;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const session = parseBearer(req);
  if (!session || session.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required.' });
    return;
  }
  req.session = session;
  next();
}

function formatAiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'Gemini API permission denied. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API quota limit reached. Please try again shortly or check your billing quota in Settings > Secrets.',
    };
  }
  return {
    status: 502,
    message: `Gemini AI request failed: ${msg}`,
  };
}

const orderEvents = new EventEmitter();
orderEvents.setMaxListeners(100);

function normalizeStageServer(status: string): 'Preparing' | 'Crafting' | 'Dispatched' | 'Delivered' {
  const s = status.trim().toLowerCase();
  if (s === 'delivered') return 'Delivered';
  if (s === 'dispatched' || s === 'out for delivery' || s === 'ready for pickup') return 'Dispatched';
  if (s === 'crafting' || s === 'handcrafting' || s === 'ribbon & wrap') return 'Crafting';
  return 'Preparing';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

function resolvePublicAppUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    try {
      const parsed = new URL(envUrl);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // fall back to request host
    }
  }
  const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = rawProto === 'http' ? 'http' : 'https';
  const rawHost = String(req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000')
    .split(',')[0]
    .trim();
  const safeHost = /^[a-zA-Z0-9.-]+(?::\d+)?$/.test(rawHost)
    ? rawHost
    : 'localhost:3000';
  return `${proto}://${safeHost}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

  // Health, App Info & Catalog
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'Pipzy Studio Backend',
      geminiConfigured: Boolean(
        process.env.GEMINI_API_KEY &&
          process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  app.get('/api/app-info', (req, res) => {
    const appUrl = resolvePublicAppUrl(req);
    res.json({
      appName: 'Pipzy',
      tagline: 'Little Twists, Lovely Gifts.',
      appUrl,
      downloads: {
        expoZip: '/api/download/pipzy-expo-app.zip',
        iosProfile: '/api/download/pipzy-ios.mobileconfig',
        portableHtml: '/api/download/pipzy-mobile-offline.html',
      },
    });
  });

  app.get('/api/download/pipzy-expo-app.zip', async (req, res) => {
    try {
      const baseDir = import.meta.dirname || process.cwd();
      const expoDir = path.resolve(baseDir, 'expo-app');
      if (!fs.existsSync(expoDir)) {
        res.status(404).json({ error: 'Expo mobile codebase directory not found.' });
        return;
      }

      const appUrl = resolvePublicAppUrl(req);
      const zip = new JSZip();
      const rootFolder = zip.folder('pipzy-expo-app');
      if (!rootFolder) {
        res.status(500).json({ error: 'Failed to initialize mobile archive.' });
        return;
      }

      const skipNames = new Set(['node_modules', '.expo', 'dist', '.git', '.env']);
      const walk = (dir: string, relPrefix: string) => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          if (skipNames.has(entry.name)) continue;
          const resolved = path.resolve(dir, entry.name);
          if (!resolved.startsWith(expoDir + path.sep)) continue;
          const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            walk(resolved, relPath);
          } else if (entry.isFile()) {
            const content = fs.readFileSync(resolved);
            rootFolder.file(relPath, content);
          }
        }
      };

      walk(expoDir, '');
      rootFolder.file('.env', `EXPO_PUBLIC_API_URL=${appUrl}\n`);

      const buffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="pipzy-expo-mobile-app.zip"'
      );
      res.setHeader('Cache-Control', 'no-store');
      res.send(buffer);
    } catch {
      res.status(500).json({ error: 'Failed to package mobile app archive.' });
    }
  });

  app.get('/api/download/pipzy-ios.mobileconfig', (req, res) => {
    const appUrl = resolvePublicAppUrl(req);
    const baseDir = import.meta.dirname || process.cwd();
    const iconPath = path.resolve(baseDir, 'public', 'apple-touch-icon.png');
    let iconTag = '';
    if (fs.existsSync(iconPath)) {
      const b64 = fs.readFileSync(iconPath).toString('base64');
      iconTag = `\n        <key>Icon</key>\n        <data>${b64}</data>`;
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>FullScreen</key>
      <true/>${iconTag}
      <key>IsRemovable</key>
      <true/>
      <key>Label</key>
      <string>Pipzy</string>
      <key>PayloadDescription</key>
      <string>Installs the Pipzy Handmade Gifting App shortcut on your iPhone or iPad Home Screen.</string>
      <key>PayloadDisplayName</key>
      <string>Pipzy Mobile App</string>
      <key>PayloadIdentifier</key>
      <string>com.pipzy.handmade.nagpur.webclip</string>
      <key>PayloadType</key>
      <string>com.apple.webClip.managed</string>
      <key>PayloadUUID</key>
      <string>B9E57B81-41FA-426D-94B0-1F1A8E39A101</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
      <key>Precomposed</key>
      <true/>
      <key>URL</key>
      <string>${escapeXml(appUrl)}</string>
    </dict>
  </array>
  <key>PayloadDescription</key>
  <string>Pipzy — Little Twists, Lovely Gifts (Nagpur Studio)</string>
  <key>PayloadDisplayName</key>
  <string>Pipzy Handmade Gifts</string>
  <key>PayloadIdentifier</key>
  <string>com.pipzy.handmade.nagpur.profile</string>
  <key>PayloadOrganization</key>
  <string>Pipzy Studio Nagpur</string>
  <key>PayloadRemovalDisallowed</key>
  <false/>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>74B2527C-F7A3-41D7-B3A5-21E5A27B0F02</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
</dict>
</plist>`;

    res.setHeader('Content-Type', 'application/x-apple-aspen-config');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Pipzy-iOS-App.mobileconfig"'
    );
    res.setHeader('Cache-Control', 'no-store');
    res.send(xml);
  });

  app.get('/api/download/pipzy-mobile-offline.html', (req, res) => {
    const appUrl = resolvePublicAppUrl(req);
    const catalogJson = JSON.stringify(
      store.getProducts().map((p) => ({
        id: p.id,
        name: p.name,
        categoryId: p.categoryId,
        price: p.price,
        description: p.description,
        colors: p.colors,
        inStock: p.inStock,
      }))
    ).replace(/</g, '\\u003c');
    const appUrlJson = JSON.stringify(appUrl).replace(/</g, '\\u003c');

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>Pipzy Mobile App — Little Twists, Lovely Gifts</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { margin: 0; background: #FFFDF9; color: #2B1E24; padding-bottom: 84px; }
    header { position: sticky; top: 0; background: #FFFDF9; border-bottom: 1px solid #EFE3E6; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; z-index: 10; }
    .brand { font-weight: 800; font-size: 20px; color: #E15A75; }
    .sub { font-size: 11px; color: #6E5A63; }
    .wrap { max-width: 680px; margin: 0 auto; padding: 16px; }
    .hero { background: linear-gradient(135deg, #FFF0F3, #F5F0FB); border: 1px solid #EFE3E6; border-radius: 20px; padding: 16px; margin-bottom: 16px; }
    .btn { display: inline-block; background: #E15A75; color: #fff; text-decoration: none; border: 0; border-radius: 12px; padding: 11px 16px; font-weight: 700; font-size: 13px; cursor: pointer; }
    .btn-dark { background: #2B1E24; color: #fff; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; }
    .card { background: #fff; border: 1px solid #EFE3E6; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; }
    .title { font-weight: 700; font-size: 14px; }
    .desc { font-size: 12px; color: #5E4B54; line-height: 1.4; }
    .price { font-weight: 800; color: #C8435F; font-size: 15px; }
    .bar { position: fixed; bottom: 0; left: 0; right: 0; background: #2B1E24; color: #fff; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">Pipzy</div>
      <div class="sub">Nagpur Studio · Pan-India Delivery · Portable Mobile App</div>
    </div>
    <a id="live-link" class="btn btn-dark" target="_blank" rel="noopener noreferrer">Open Live AI</a>
  </header>
  <main class="wrap">
    <section class="hero">
      <div style="font-weight:700;font-size:15px;">Portable Offline Pipzy Shop</div>
      <p class="desc" style="margin:6px 0 10px;">Browse all Pipzy handmade flowers, bouquets, keychains, and hampers offline from your phone Downloads folder, or launch the live backend for Pipzy Magic AI &amp; order tracking.</p>
      <input id="search" type="search" placeholder="Search tulips, roses, hampers..." style="width:100%;padding:10px 12px;border-radius:12px;border:1px solid #E6D9DD;font-size:14px;" />
    </section>
    <section id="grid" class="grid"></section>
  </main>
  <footer class="bar">
    <span id="bag-summary" style="font-size:13px;font-weight:600;">Bag: 0 items · ₹0</span>
    <button id="clear-bag" class="btn" style="padding:8px 12px;">Clear Bag</button>
  </footer>
  <script>
    const PRODUCTS = ${catalogJson};
    const LIVE_URL = ${appUrlJson};
    document.getElementById('live-link').href = LIVE_URL;
    let bag = [];
    try { bag = JSON.parse(localStorage.getItem('pipzy_portable_bag') || '[]'); } catch {}
    const saveBag = () => { try { localStorage.setItem('pipzy_portable_bag', JSON.stringify(bag)); } catch {} };
    const updateSummary = () => {
      const qty = bag.reduce((s, i) => s + i.qty, 0);
      const total = bag.reduce((s, i) => s + i.price * i.qty, 0);
      document.getElementById('bag-summary').textContent = 'Bag: ' + qty + ' item(s) · ₹' + total;
    };
    const render = (q) => {
      const grid = document.getElementById('grid');
      grid.replaceChildren();
      const term = (q || '').trim().toLowerCase();
      PRODUCTS.filter(p => !term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)).forEach(p => {
        const card = document.createElement('div');
        card.className = 'card';
        const top = document.createElement('div');
        const title = document.createElement('div');
        title.className = 'title';
        title.textContent = p.name;
        const desc = document.createElement('p');
        desc.className = 'desc';
        desc.textContent = p.description;
        top.appendChild(title);
        top.appendChild(desc);
        const bottom = document.createElement('div');
        const price = document.createElement('div');
        price.className = 'price';
        price.textContent = '₹' + p.price;
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.style.width = '100%';
        btn.style.marginTop = '8px';
        btn.textContent = p.inStock ? 'Add to Bag' : 'Out of Stock';
        btn.disabled = !p.inStock;
        btn.addEventListener('click', () => {
          const existing = bag.find(i => i.id === p.id);
          if (existing) existing.qty += 1;
          else bag.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
          saveBag();
          updateSummary();
        });
        bottom.appendChild(price);
        bottom.appendChild(btn);
        card.appendChild(top);
        card.appendChild(bottom);
        grid.appendChild(card);
      });
    };
    document.getElementById('search').addEventListener('input', (e) => render(e.target.value));
    document.getElementById('clear-bag').addEventListener('click', () => { bag = []; saveBag(); updateSummary(); });
    render('');
    updateSummary();
  </script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Pipzy-Mobile-App.html"'
    );
    res.setHeader('Cache-Control', 'no-store');
    res.send(html);
  });

  app.get('/api/catalog', (_req, res) => {
    res.json({
      categories: store.getCategories(),
      products: store.getProducts(),
    });
  });

  // Customer Auth
  app.post('/api/auth/register', (req, res) => {
    const { name, email, phone, password } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      name.trim().length < 2 ||
      !email.includes('@') ||
      password.length < 6
    ) {
      res.status(400).json({
        error:
          'Enter a valid name, email address, and password (at least 6 characters).',
      });
      return;
    }

    if (store.findUserByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user = store.createUser({
      name,
      email,
      phone: typeof phone === 'string' ? phone : '',
      password,
    });
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: 'customer',
    });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
        createdAt: user.createdAt,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const user = store.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
        createdAt: user.createdAt,
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    if (req.session!.role === 'admin') {
      res.json({
        user: {
          id: 'admin-studio',
          name: 'Pipzy Studio Admin',
          email: 'admin@pipzy.in',
          phone: '9823000000',
          role: 'admin',
          addresses: [],
          wishlist: [],
          createdAt: new Date().toISOString(),
        },
      });
      return;
    }
    const user = store.findUserById(req.session!.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
        createdAt: user.createdAt,
      },
    });
  });

  // User Addresses & Wishlist
  app.put('/api/user/addresses', requireAuth, (req: AuthedRequest, res) => {
    const { addresses } = req.body ?? {};
    if (!Array.isArray(addresses)) {
      res.status(400).json({ error: 'Invalid addresses payload.' });
      return;
    }
    const updated = store.updateUserAddresses(req.session!.userId, addresses);
    res.json({ addresses: updated });
  });

  app.put('/api/user/wishlist', requireAuth, (req: AuthedRequest, res) => {
    const { wishlist } = req.body ?? {};
    if (!Array.isArray(wishlist)) {
      res.status(400).json({ error: 'Invalid wishlist payload.' });
      return;
    }
    const updated = store.updateUserWishlist(req.session!.userId, wishlist);
    res.json({ wishlist: updated });
  });

  // Orders (Customer & Demo Guest Orders)
  app.post('/api/orders', (req: AuthedRequest, res) => {
    const session = parseBearer(req);
    const body = req.body ?? {};
    const {
      customerName,
      customerEmail,
      customerPhone,
      items,
      deliveryScope,
      deliveryType,
      locality,
      city,
      state,
      pincode,
      addressSummary,
      paymentMethod,
    } = body;

    if (
      typeof customerName !== 'string' ||
      customerName.trim().length < 2 ||
      typeof customerPhone !== 'string' ||
      customerPhone.replace(/\D/g, '').length < 10 ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      res.status(400).json({
        error: 'Please enter valid recipient details, 10-digit phone, and cart items.',
      });
      return;
    }

    const isPickup = deliveryType === 'pickup';
    const scope =
      deliveryScope === 'nagpur-local' ? 'nagpur-local' : 'pan-india';
    const cleanPincode = typeof pincode === 'string' ? pincode.trim() : '440010';
    if (!isPickup && !/^[1-9][0-9]{5}$/.test(cleanPincode)) {
      res.status(400).json({
        error: 'Please enter a valid 6-digit Indian pincode.',
      });
      return;
    }

    const subtotal = items.reduce(
      (sum: number, item: { unitPrice: number; quantity: number }) =>
        sum + Number(item.unitPrice || 0) * Math.max(1, Number(item.quantity || 1)),
      0
    );
    const deliveryFee = isPickup
      ? 0
      : scope === 'nagpur-local'
      ? subtotal >= 499
        ? 0
        : 49
      : subtotal >= 699
      ? 0
      : 79;
    const total = subtotal + deliveryFee;

    const cleanCity =
      isPickup || scope === 'nagpur-local'
        ? 'Nagpur'
        : typeof city === 'string' && city.trim()
        ? city.trim()
        : 'Mumbai';
    const cleanState =
      isPickup || scope === 'nagpur-local'
        ? 'Maharashtra'
        : typeof state === 'string' && state.trim()
        ? state.trim()
        : 'Maharashtra';

    const orderNum = 1050 + store.getOrders().length + Math.floor(Math.random() * 90);
    const now = new Date().toISOString();
    const order: Order = {
      id: `PIPZY-NGP-${orderNum}`,
      userId: session?.userId || 'guest-customer',
      customerName: customerName.trim(),
      customerEmail:
        typeof customerEmail === 'string' && customerEmail.trim()
          ? customerEmail.trim()
          : 'guest@pipzy.in',
      customerPhone: customerPhone.trim(),
      items,
      subtotal,
      deliveryFee,
      total,
      deliveryScope: isPickup ? 'nagpur-local' : scope,
      deliveryType: isPickup ? 'pickup' : 'delivery',
      locality:
        typeof locality === 'string' && locality
          ? locality
          : isPickup || scope === 'nagpur-local'
          ? 'Dharampeth'
          : cleanCity,
      city: cleanCity,
      state: cleanState,
      pincode: cleanPincode,
      addressSummary:
        typeof addressSummary === 'string' && addressSummary.trim()
          ? addressSummary.trim()
          : isPickup
          ? 'Pipzy Studio Pickup — Dharampeth, Nagpur, Maharashtra 440010'
          : `${cleanCity}, ${cleanState} - ${cleanPincode}`,
      paymentMethod:
        paymentMethod === 'Card (Demo)' ||
        paymentMethod === 'Cash on Delivery (Demo)'
          ? paymentMethod
          : 'UPI (Demo)',
      status: 'Order Placed',
      timeline: [
        {
          status: 'Order Placed',
          timestamp: now,
          note: isPickup
            ? 'Demo studio pickup order confirmed at Pipzy Studio, Dharampeth, Nagpur.'
            : scope === 'nagpur-local'
            ? `Demo Nagpur local delivery order confirmed for ${locality || 'Nagpur'}.`
            : `Demo Pan-India order confirmed — crafting in Nagpur for dispatch to ${cleanCity}, ${cleanState} (${cleanPincode}).`,
        },
      ],
      createdAt: now,
    };

    const saved = store.createOrder(order);
    res.status(201).json({ order: saved });
  });

  app.get('/api/orders', (req: AuthedRequest, res) => {
    const session = parseBearer(req);
    if (session?.role === 'admin') {
      res.json({ orders: store.getOrders() });
      return;
    }
    if (session) {
      res.json({
        orders: store.getOrdersForUser(session.userId, session.email),
      });
      return;
    }
    // Guest lookup by comma-separated order IDs
    const idsParam = typeof req.query.ids === 'string' ? req.query.ids : '';
    const requestedIds = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (requestedIds.length > 0) {
      const matched = store
        .getOrders()
        .filter((o) => requestedIds.includes(o.id));
      res.json({ orders: matched });
      return;
    }
    res.json({ orders: store.getOrders().slice(0, 1) });
  });

  app.get('/api/orders/stream', (req, res) => {
    const idsParam = typeof req.query.ids === 'string' ? req.query.ids : '';
    const allowedIds = new Set(
      idsParam
        .split(',')
        .map((id) => id.trim().toUpperCase())
        .filter(Boolean)
    );

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write('event: connected\ndata: {"ok":true}\n\n');

    const onStatusChange = (payload: {
      orderId: string;
      previousStatus: OrderStatus;
      status: OrderStatus;
      previousStage: string;
      stage: string;
      locality: string;
      city: string;
      note: string;
      updatedAt: string;
    }) => {
      if (allowedIds.size > 0 && !allowedIds.has(payload.orderId.toUpperCase())) {
        return;
      }
      res.write(`event: orderStatusChanged\ndata: ${JSON.stringify(payload)}\n\n`);
    };

    orderEvents.on('status-change', onStatusChange);
    const heartbeat = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      orderEvents.off('status-change', onStatusChange);
    });
  });

  app.get('/api/orders/:id', (req, res) => {
    const order = store.getOrderById(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order ID not found.' });
      return;
    }
    res.json({ order });
  });

  // Customer Support Contact
  app.post('/api/support', (req, res) => {
    const { name, email, topic, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      name.trim().length < 2 ||
      !email.includes('@') ||
      message.trim().length < 5
    ) {
      res.status(400).json({
        error: 'Please enter your name, valid email, and a message.',
      });
      return;
    }
    const saved = store.addSupportMessage({
      id: `sup-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: email.trim(),
      topic: typeof topic === 'string' ? topic : 'General Enquiry',
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ supportMessage: saved });
  });

  // Admin Auth (First-Run Claim or Env Passcode)
  app.get('/api/admin/status', (_req, res) => {
    res.json(store.getAdminStatus());
  });

  app.post('/api/admin/claim', (req, res) => {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || passcode.trim().length < 6) {
      res.status(400).json({
        error: 'Choose an admin passcode of at least 6 characters.',
      });
      return;
    }
    const result = store.claimAdminPasscode(passcode.trim());
    if (!result.ok) {
      res.status(409).json({ error: result.error });
      return;
    }
    const token = signToken({
      userId: 'admin-studio',
      email: 'admin@pipzy.in',
      role: 'admin',
    });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || !passcode.trim()) {
      res.status(400).json({ error: 'Admin passcode is required.' });
      return;
    }
    if (!store.verifyAdminPasscode(passcode.trim())) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }
    const token = signToken({
      userId: 'admin-studio',
      email: 'admin@pipzy.in',
      role: 'admin',
    });
    res.json({ token });
  });

  // Admin Protected Routes
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const products = store.getProducts();
    const orders = store.getOrders();
    const categories = store.getCategories();
    const demoSalesTotal = orders.reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = orders.filter((o) => o.status !== 'Delivered').length;
    res.json({
      totalProducts: products.length,
      inStockProducts: products.filter((p) => p.inStock).length,
      totalCategories: categories.length,
      totalOrders: orders.length,
      pendingOrders,
      demoSalesTotal,
      orders,
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    if (
      typeof body.name !== 'string' ||
      !body.name.trim() ||
      typeof body.price !== 'number' ||
      body.price <= 0
    ) {
      res.status(400).json({ error: 'Valid product name and positive price required.' });
      return;
    }
    const cat =
      store.getCategories().find((c) => c.id === body.categoryId) ||
      store.getCategories()[0];
    const newProduct: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name: body.name.trim(),
      categoryId: cat.id,
      price: Math.round(body.price),
      description:
        typeof body.description === 'string' && body.description.trim()
          ? body.description.trim()
          : 'Handcrafted pipe-cleaner creation from Pipzy Nagpur Studio.',
      imageUrl: cat.imageUrl,
      artworkId:
        typeof body.artworkId === 'string' && body.artworkId
          ? body.artworkId
          : 'custom-craft',
      demoRating: 4.9,
      demoReviews: 12,
      colors: Array.isArray(body.colors) && body.colors.length
        ? body.colors
        : ['Blush Pink', 'Lavender', 'Cream'],
      inStock: body.inStock !== false,
      customisable: body.customisable !== false,
      customisation: {
        allowColorChoice: true,
        allowWrapping: true,
        allowRibbon: true,
        allowNoteCard: true,
        wrappingCharge: 20,
        noteCardCharge: 30,
      },
      tags: Array.isArray(body.tags) ? body.tags : ['newArrival'],
      craftHours: Number(body.craftHours) || 1.5,
      createdAt: new Date().toISOString(),
    };

    const created = store.addProduct(newProduct);
    res.status(201).json({ product: created });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const updated = store.updateProduct(req.params.id, req.body ?? {});
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const deleted = store.deleteProduct(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const { name, subtitle } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const id = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const categories = store.addCategory({
      id,
      name: name.trim(),
      subtitle:
        typeof subtitle === 'string' && subtitle.trim()
          ? subtitle.trim()
          : 'Handmade Pipzy collection',
      imageUrl: '/src/assets/images/cat_cards_hampers_1795850152170.jpg',
      accentBg: '#FDE8EE',
    });
    res.status(201).json({ categories });
  });

  app.patch('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const categories = store.updateCategory(req.params.id, req.body ?? {});
    res.json({ categories });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const categories = store.deleteCategory(req.params.id);
    res.json({ categories });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const { status, note } = req.body ?? {};
    const validStatuses: OrderStatus[] = [
      'Order Placed',
      'Handcrafting',
      'Ribbon & Wrap',
      'Out for Delivery',
      'Ready for Pickup',
      'Preparing',
      'Crafting',
      'Dispatched',
      'Delivered',
    ];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const existing = store.getOrderById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const previousStatus = existing.status;
    const updated = store.updateOrderStatus(existing.id, status, note);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const latestEntry = updated.timeline[updated.timeline.length - 1];
    orderEvents.emit('status-change', {
      orderId: updated.id,
      previousStatus,
      status: updated.status,
      previousStage: normalizeStageServer(previousStatus),
      stage: normalizeStageServer(updated.status),
      locality: updated.locality,
      city: updated.city || 'Nagpur',
      note: latestEntry?.note || `Order status updated to ${updated.status}.`,
      updatedAt: latestEntry?.timestamp || new Date().toISOString(),
    });
    res.json({ order: updated });
  });

  // 7 Pipzy Magic AI Routes
  app.post('/api/ai/gift-finder', async (req, res) => {
    try {
      const { recipient, occasion, budget, colors, giftType } = req.body ?? {};
      const result = await runGiftFinder(store.getProducts(), {
        recipient: String(recipient || 'Friend'),
        occasion: String(occasion || 'Birthday'),
        budget: Math.max(69, Number(budget) || 500),
        colors: String(colors || 'Pastel Pink'),
        giftType: String(giftType || 'Bouquet or Cute Keepsake'),
      });
      res.json(result);
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/bouquet-designer', async (req, res) => {
    try {
      const { prompt } = req.body ?? {};
      if (typeof prompt !== 'string' || prompt.trim().length < 4) {
        res.status(400).json({
          error: 'Describe your dream bouquet in a few words.',
        });
        return;
      }
      const result = await runBouquetDesigner(store.getProducts(), prompt.trim());
      res.json(result);
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/hamper-creator', async (req, res) => {
    try {
      const { budget, occasion, recipient, theme, preferences } = req.body ?? {};
      const result = await runHamperCreator(store.getProducts(), {
        budget: Math.max(150, Number(budget) || 500),
        occasion: String(occasion || 'Birthday'),
        recipient: String(recipient || 'Best Friend'),
        theme: String(theme || 'Blush & Cream'),
        preferences: String(preferences || 'Flowers and cute keychain'),
      });
      res.json(result);
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/message-generator', async (req, res) => {
    try {
      const { occasion, style, recipient, extraNote } = req.body ?? {};
      const result = await runMessageGenerator({
        occasion: String(occasion || 'Birthday'),
        style: String(style || 'Cute'),
        recipient: String(recipient || ''),
        extraNote: String(extraNote || ''),
      });
      res.json(result);
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, history } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Please type a message.' });
        return;
      }
      const result = await runShoppingAssistant(store.getProducts(), {
        message: message.trim(),
        history: Array.isArray(history) ? history : [],
      });
      res.json(result);
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/diy-guide', async (req, res) => {
    try {
      const { topic } = req.body ?? {};
      const result = await runDiyCraftGuide(String(topic || 'Pipe-cleaner Roses'));
      res.json(result);
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/admin-copy', requireAdmin, async (req, res) => {
    try {
      const { productName, category, price, notes } = req.body ?? {};
      if (typeof productName !== 'string' || !productName.trim()) {
        res.status(400).json({ error: 'Product name is required.' });
        return;
      }
      const result = await runAdminCopyGenerator({
        productName: productName.trim(),
        category: String(category || 'Handmade Gifts'),
        price: Number(price) || 149,
        notes: typeof notes === 'string' ? notes : '',
      });
      res.json(result);
    } catch (err) {
      const formatted = formatAiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Serve manifest.webmanifest cleanly in dev mode as well as production
  app.get('/manifest.webmanifest', (_req, res, next) => {
    const prodManifest = path.resolve(
      import.meta.dirname || process.cwd(),
      'dist',
      'manifest.webmanifest'
    );
    if (process.env.NODE_ENV === 'production' && fs.existsSync(prodManifest)) {
      res.type('application/manifest+json').sendFile(prodManifest);
      return;
    }
    if (process.env.NODE_ENV !== 'production') {
      res.type('application/manifest+json').json({
        id: '/',
        name: 'Pipzy — Little Twists, Lovely Gifts',
        short_name: 'Pipzy',
        description:
          'AI-powered handmade pipe-cleaner flowers, bouquets, keychains, and gift hampers crafted in Nagpur and delivered all over India.',
        theme_color: '#E15A75',
        background_color: '#FFFDF9',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      });
      return;
    }
    next();
  });

  // Vite dev middleware or production static files
  const isProd = process.env.NODE_ENV === 'production';
  const baseDir = import.meta.dirname || process.cwd();
  const distDir = fs.existsSync(path.resolve(baseDir, 'dist', 'index.html'))
    ? path.resolve(baseDir, 'dist')
    : path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');

  if (isProd && fs.existsSync(distIndex)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(distIndex);
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay {}
`);
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Pipzy server running on http://0.0.0.0:${port}`);
  });
}

startServer();
