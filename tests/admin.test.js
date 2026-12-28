import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  generateOrderId,
  isInDateRange,
  toLocalDateKey,
  inferColorId,
  resolveOrderItemVisual,
  PRINT_THEME_IMAGES,
  STOCK_CATALOG_ITEMS,
  DEFAULT_SOLD_OUT_KEYS,
} from '../src/data/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

describe('Admin date range & local timezone handling', () => {
  it('formats local YYYY-MM-DD consistently without UTC day shift', () => {
    const localLateNight = new Date(2026, 11, 17, 1, 15, 0); // 01:15 AM local
    assert.equal(toLocalDateKey(localLateNight), '2026-12-17');
    assert.equal(isInDateRange(localLateNight.toISOString(), 'today', '', '', localLateNight), true);
  });

  it('filters custom date ranges inclusively', () => {
    assert.equal(isInDateRange('2026-12-15', 'custom', '2026-12-10', '2026-12-17'), true);
    assert.equal(isInDateRange('2026-12-09', 'custom', '2026-12-10', '2026-12-17'), false);
    assert.equal(isInDateRange('2026-12-18', 'custom', '2026-12-10', '2026-12-17'), false);
  });
});

describe('Order visual & ID helpers', () => {
  it('generates valid KODI-XXXXXX manual order IDs', () => {
    const id = generateOrderId();
    assert.match(id, /^KODI-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
  });

  it('infers colors and resolves mockup thumbnails cleanly', () => {
    assert.equal(inferColorId({ colorName: 'محجر رمادي غامق' }), 'wash-black');
    const vis = resolveOrderItemVisual({
      id: 'wideleg-pants',
      colorId: 'chanieh',
      placementLabel: 'لوجو Kodi صغير 4 سم على اليمين تحت الجيب',
    });
    assert.equal(vis.photo, '/mockups/wideleg/chanieh-front.webp');
    assert.equal(vis.overlayLogo, 'leg-left');
    assert.equal(vis.isLight, true);
  });

  it('references only existing print assets on disk', () => {
    for (const theme of PRINT_THEME_IMAGES) {
      for (const rel of [theme.image, theme.frontImage]) {
        const abs = path.join(publicDir, rel.replace(/^\//, ''));
        assert.ok(fs.existsSync(abs), `Missing admin print asset: ${rel}`);
      }
    }
  });

  it('includes wash-blue default sold-out keys and stonewashed stock catalog item', () => {
    assert.equal(DEFAULT_SOLD_OUT_KEYS['color:stonewashed-hoodie:wash-blue'], true);
    assert.equal(DEFAULT_SOLD_OUT_KEYS['color:onepiece-stonewashed:wash-blue'], true);
    const sw = STOCK_CATALOG_ITEMS.find((i) => i.id === 'stonewashed-hoodie');
    assert.ok(sw?.colors.includes('wash-blue'));
  });
});
