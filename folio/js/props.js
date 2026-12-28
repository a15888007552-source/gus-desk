// Gus的书桌: one quiet, minimalist still-life object (or pair) resting beside each standing book.
// Built procedurally with Folio's own makeSkin lighting shader so every ceramic, brass, wood, paper
// and glass piece shares the room's daylight, firelight and soft ground shadow.

import * as THREE from 'three';
import { makeSkin } from './binding.js';
import { BASE_Y, SHELF_Z } from './shelf.js';

const Z0 = SHELF_Z + 5; // face-out book front plane (-31)

const M = (color, opts = {}) => {
  const mat = makeSkin({ color, rough: 0.72, gloss: 0.35, metal: 0, ...opts });
  mat.userData._baseOpacity = opts.opacity ?? 1;
  return mat;
};
const CERAMIC = (c) => M(c, { rough: 0.68, gloss: 0.38 });
const GLAZE = (c) => M(c, { rough: 0.32, gloss: 0.85 });
const BRASS = (c = 0xc59a52) => M(c, { rough: 0.34, gloss: 0.92, metal: 1 });
const IRON = (c = 0x2b2928) => M(c, { rough: 0.56, gloss: 0.6, metal: 0.85 });
const WOOD = (c = 0x6f4b32) => M(c, { rough: 0.86, gloss: 0.16 });
const PAPER = (c = 0xeee5d3) => M(c, { rough: 0.9, gloss: 0.1 });
const STONE = (c = 0x7b7872) => M(c, { rough: 0.84, gloss: 0.18 });
const GLASS = (c = 0xdbe9e4, opacity = 0.36) => M(c, { rough: 0.12, gloss: 1, opacity });
const GLOW = (c, opacity = 0.92) => {
  const mat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity });
  mat.userData._baseOpacity = opacity;
  return mat;
};

function add(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}

function lathe(pts, segs = 28) {
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs);
}

/** Small minimalist blossom (rose / camellia / aster). */
function flower(parent, color, centerColor, pos, scale = 1, petals = 6) {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.scale.setScalar(scale);
  const pm = CERAMIC(color);
  const geo = new THREE.SphereGeometry(0.28, 12, 10);
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    add(g, geo, pm, [Math.cos(a) * 0.24, 0.06, Math.sin(a) * 0.24], [0, -a, 0.35], [1.1, 0.45, 0.85]);
  }
  add(g, new THREE.SphereGeometry(0.18, 10, 8), CERAMIC(centerColor), [0, 0.12, 0], [0, 0, 0], [1, 0.7, 1]);
  parent.add(g);
  return g;
}

/** Simple ceramic vase on y = 0. */
function vase(parent, color, h = 2.6, r = 0.62) {
  const pts = [
    [0, 0], [r * 0.62, 0], [r * 0.85, h * 0.22], [r, h * 0.48],
    [r * 0.72, h * 0.72], [r * 0.34, h * 0.86], [r * 0.42, h], [r * 0.32, h],
  ];
  return add(parent, lathe(pts, 28), GLAZE(color));
}

/** Simple teacup / tea bowl on y = 0. */
function cup(parent, color, h = 1.15, r = 0.72) {
  const pts = [
    [0, 0], [r * 0.56, 0], [r * 0.62, h * 0.12], [r * 0.92, h * 0.45],
    [r, h * 0.94], [r * 0.94, h], [r * 0.85, h * 0.92], [r * 0.52, h * 0.15], [0, h * 0.14],
  ];
  return add(parent, lathe(pts, 28), CERAMIC(color));
}

/** Minimalist sealed envelope lying flat on y = 0. */
function envelope(parent, paperCol = 0xf0e6d2, sealCol = 0xb52b2b, w = 2.6, d = 1.65) {
  const g = new THREE.Group();
  add(g, new THREE.BoxGeometry(w, 0.08, d), PAPER(paperCol), [0, 0.04, 0]);
  add(g, new THREE.BoxGeometry(w * 0.96, 0.03, d * 0.54), PAPER(0xe6dac3), [0, 0.09, -d * 0.21]);
  add(g, new THREE.CylinderGeometry(0.18, 0.2, 0.06, 16), GLAZE(sealCol), [0, 0.11, 0.05]);
  parent.add(g);
  return g;
}

/** Smooth river pebble. */
function pebble(parent, col, rx, ry, rz, pos, rot = [0, 0, 0]) {
  return add(parent, new THREE.SphereGeometry(1, 20, 14), STONE(col), pos, rot, [rx, ry, rz]);
}

// ------------------------------------------------------------------ 35 books -> quiet still-life builders
// Each builder returns [{ group, side: -1|1, xOff, zOff, radius, height, color }]
const BUILDERS = {
  // 1. 傲慢与偏见：火漆信笺 + 象牙细羽笔
  pride() {
    const g = new THREE.Group();
    const env = envelope(g, 0xf2e8d8, 0xb82632, 2.7, 1.75);
    env.rotation.y = 0.26;
    // quill resting diagonally
    const q = new THREE.Group();
    add(q, new THREE.CylinderGeometry(0.02, 0.045, 2.9, 8), PAPER(0xe6decb), [0, 0, 0], [0, 0, Math.PI / 2]);
    add(q, new THREE.SphereGeometry(0.26, 12, 8), PAPER(0xf7f1e5), [0.95, 0.04, 0], [0, 0, 0.08], [3.6, 0.18, 0.72]);
    q.position.set(0.1, 0.15, 0.35);
    q.rotation.set(0, -0.35, 0.06);
    g.add(q);
    return [{ g, side: -1, x: -9.2, z: 0.9, r: 1.5, h: 0.4, c: 0xe6d8c3 }];
  },

  // 2. 简·爱：素瓷小墨水瓶 + 轻盈黄铜小羽
  janeeyre() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.68, 0.78, 1.15, 20), GLAZE(0x2d2429), [0, 0.575, 0]);
    add(g, new THREE.CylinderGeometry(0.32, 0.38, 0.42, 16), GLAZE(0x2d2429), [0, 1.35, 0]);
    add(g, new THREE.CylinderGeometry(0.36, 0.34, 0.14, 16), BRASS(), [0, 1.58, 0]);
    add(g, new THREE.TorusGeometry(0.32, 0.045, 10, 20, Math.PI * 1.45), BRASS(), [1.15, 0.05, 0.45], [Math.PI / 2, 0, 0.4]);
    return [{ g, side: -1, x: -9.0, z: 0.7, r: 1.1, h: 1.65, c: 0x3b2c32 }];
  },

  // 3. 了不起的盖茨比：修长水晶香槟杯 + 右侧远端微弱绿灯标
  gatsby() {
    const g1 = new THREE.Group();
    const pts = [
      [0, 0], [0.62, 0], [0.58, 0.08], [0.09, 0.16], [0.07, 1.55],
      [0.24, 1.85], [0.46, 2.55], [0.42, 3.65], [0.38, 3.65], [0.36, 2.5], [0.12, 1.85],
    ];
    add(g1, lathe(pts, 28), GLASS(0xe8f3ee, 0.42));
    add(g1, new THREE.CylinderGeometry(0.35, 0.2, 1.1, 20), M(0xe8c97a, { rough: 0.25, gloss: 0.8, opacity: 0.55 }), [0, 2.55, 0]);

    const g2 = new THREE.Group();
    add(g2, new THREE.CylinderGeometry(0.18, 0.26, 0.55, 14), IRON(0x16382d), [0, 0.275, 0]);
    add(g2, new THREE.SphereGeometry(0.14, 14, 12), GLOW(0xc9f24d, 0.95), [0, 0.66, 0]);
    return [
      { g: g1, side: -1, x: -9.1, z: 0.9, r: 0.72, h: 3.65, c: 0xd9d2be },
      { g: g2, side: 1, x: 9.6, z: -1.6, r: 0.35, h: 0.8, c: 0x20483a },
    ];
  },

  // 4. 道林·格雷的画像：微倾黄铜小画框 + 暗红花苞
  dorian() {
    const g = new THREE.Group();
    const fr = new THREE.Group();
    const b = BRASS(0xc9a056);
    add(fr, new THREE.BoxGeometry(2.1, 2.75, 0.14), b, [0, 1.38, 0]);
    add(fr, new THREE.BoxGeometry(1.72, 2.38, 0.16), GLAZE(0x1c2824), [0, 1.38, 0.02]);
    fr.rotation.set(-0.18, 0.32, 0);
    g.add(fr);
    // rosebud in front
    add(g, new THREE.CylinderGeometry(0.025, 0.025, 1.2, 8), WOOD(0x2f4b32), [0.5, 0.08, 0.75], [0, 0.4, Math.PI / 2]);
    add(g, new THREE.SphereGeometry(0.22, 14, 12), CERAMIC(0x8e1b2a), [1.1, 0.16, 0.52], [0, 0, 0], [1.2, 0.95, 0.95]);
    return [{ g, side: -1, x: -9.4, z: 0.4, r: 1.3, h: 2.7, c: 0x6b5c42 }];
  },

  // 5. 安娜·卡列尼娜：复古铜质手提小马灯
  karenina() {
    const g = new THREE.Group();
    const m = IRON(0x3a322e), br = BRASS(0xc2964e);
    add(g, new THREE.CylinderGeometry(0.74, 0.86, 0.45, 22), m, [0, 0.225, 0]);
    add(g, new THREE.CylinderGeometry(0.54, 0.54, 1.6, 20), GLASS(0xf5e5c4, 0.42), [0, 1.25, 0]);
    add(g, new THREE.SphereGeometry(0.14, 12, 10), GLOW(0xffcb78, 0.95), [0, 1.12, 0], [0, 0, 0], [0.8, 1.4, 0.8]);
    add(g, new THREE.ConeGeometry(0.76, 0.62, 22), m, [0, 2.35, 0]);
    add(g, new THREE.TorusGeometry(0.32, 0.04, 10, 20), br, [0, 2.78, 0]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      add(g, new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8), br, [Math.cos(a) * 0.66, 1.25, Math.sin(a) * 0.66]);
    }
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.9, h: 3.1, c: 0x4b4036 }];
  },

  // 6. 弗兰肯斯坦：玻璃圆底烧瓶 + 铜质微电柱
  frankenstein() {
    const g = new THREE.Group();
    const pts = [
      [0, 0], [0.46, 0], [0.85, 0.42], [0.92, 0.92], [0.65, 1.48],
      [0.24, 1.85], [0.24, 2.85], [0.32, 2.95], [0.24, 2.95],
    ];
    add(g, lathe(pts, 28), GLASS(0xd4e2ec, 0.42));
    add(g, new THREE.SphereGeometry(0.78, 18, 12, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), M(0x55769c, { rough: 0.25, gloss: 0.8, opacity: 0.52 }), [0, 0.86, 0]);
    add(g, new THREE.CylinderGeometry(0.06, 0.06, 1.15, 10), BRASS(), [1.22, 0.575, 0.25]);
    add(g, new THREE.SphereGeometry(0.14, 12, 10), BRASS(), [1.22, 1.22, 0.25]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.1, h: 3.0, c: 0x627387 }];
  },

  // 7. 到灯塔去：极简白瓷小灯塔
  lighthouse() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.42, 0.78, 3.2, 24), CERAMIC(0xece6d8), [0, 1.6, 0]);
    add(g, new THREE.CylinderGeometry(0.56, 0.56, 0.14, 24), IRON(0x1f2d59), [0, 3.26, 0]);
    add(g, new THREE.CylinderGeometry(0.36, 0.36, 0.52, 20), GLASS(0xfff1cc, 0.55), [0, 3.58, 0]);
    add(g, new THREE.SphereGeometry(0.16, 12, 10), GLOW(0xffc75c, 0.98), [0, 3.58, 0]);
    add(g, new THREE.ConeGeometry(0.46, 0.54, 24), IRON(0x1f2d59), [0, 4.1, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.4, r: 0.82, h: 4.38, c: 0xdcd6c8 }];
  },

  // 8. 彷徨：极简青铜方镇纸 + 小油灯碟
  panghuang() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(2.4, 0.32, 0.52), IRON(0x283044), [0, 0.16, 0.3], [0, 0.24, 0]);
    add(g, new THREE.CylinderGeometry(0.56, 0.42, 0.26, 20), BRASS(0x9e7d47), [-0.7, 0.13, -0.55]);
    add(g, new THREE.SphereGeometry(0.09, 10, 8), GLOW(0xffc25c, 0.92), [-0.7, 0.34, -0.55], [0, 0, 0], [0.7, 1.4, 0.7]);
    return [{ g, side: -1, x: -9.3, z: 0.8, r: 1.3, h: 0.5, c: 0x353c4d }];
  },

  // 9. 都柏林人：白瓷咖啡杯碟 + 一枚银灰雪石
  dubliners() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.05, 0.72, 0.12, 28), GLAZE(0xedeae2), [0, 0.06, 0]);
    const c = cup(g, 0xf2efe7, 1.05, 0.68);
    c.position.y = 0.08;
    add(g, new THREE.TorusGeometry(0.28, 0.06, 10, 18, Math.PI * 1.15), GLAZE(0xedeae2), [0.68, 0.6, 0], [0, 0, -Math.PI / 2]);
    pebble(g, 0xb8bcc4, 0.42, 0.22, 0.34, [1.4, 0.18, 0.45], [0, 0.5, 0]);
    return [{ g, side: -1, x: -9.3, z: 0.8, r: 1.15, h: 1.15, c: 0xdcd9d0 }];
  },

  // 10. 野草：粗陶浅碟托一枚黑鹅卵石与细枯枝
  yecao() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.18, 0.84, 0.22, 28), CERAMIC(0x9d99a6), [0, 0.11, 0]);
    pebble(g, 0x2c2d3b, 0.54, 0.34, 0.44, [-0.18, 0.42, 0.05], [0.1, 0.4, -0.08]);
    // spare twig
    add(g, new THREE.CylinderGeometry(0.024, 0.04, 2.2, 8), WOOD(0x3a3742), [0.22, 1.15, -0.05], [0.06, 0.2, -0.26]);
    add(g, new THREE.CylinderGeometry(0.016, 0.025, 0.9, 8), WOOD(0x3a3742), [0.58, 1.55, -0.02], [0.1, 0, -0.78]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.2, h: 2.2, c: 0x5c5a66 }];
  },

  // 11. 达洛维夫人：细颈玻璃小瓶插花 + 黄铜小怀表
  dalloway() {
    const g = new THREE.Group();
    const pts = [[0, 0], [0.46, 0], [0.56, 0.65], [0.34, 1.45], [0.18, 2.2], [0.24, 2.45], [0.18, 2.45]];
    add(g, lathe(pts, 24), GLASS(0xe8edf0, 0.38));
    add(g, new THREE.CylinderGeometry(0.022, 0.022, 3.1, 8), WOOD(0x4b634a), [-0.04, 1.65, 0], [0, 0, 0.12]);
    add(g, new THREE.CylinderGeometry(0.022, 0.022, 2.8, 8), WOOD(0x4b634a), [0.08, 1.5, 0.04], [0.08, 0, -0.14]);
    flower(g, 0xf2ece0, 0xd9b24c, [-0.24, 3.22, 0], 0.72, 6);
    flower(g, 0xc9bed9, 0xf2e2a0, [0.28, 2.88, 0.12], 0.62, 6);
    // pocket watch beside
    add(g, new THREE.CylinderGeometry(0.46, 0.46, 0.16, 22), BRASS(), [1.18, 0.08, 0.55]);
    add(g, new THREE.CylinderGeometry(0.38, 0.38, 0.17, 22), PAPER(0xf5f0e2), [1.18, 0.085, 0.55]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.1, h: 3.4, c: 0xc8c3ba }];
  },

  // 12. 呐喊：青黑石砚 + 一锭墨条
  nahan() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(2.2, 0.28, 1.45), STONE(0x2b292c), [0, 0.14, 0], [0, 0.18, 0]);
    add(g, new THREE.BoxGeometry(1.65, 0.08, 1.0), GLAZE(0x161517), [0.08, 0.26, -0.02], [0, 0.18, 0]);
    add(g, new THREE.BoxGeometry(1.55, 0.22, 0.34), IRON(0x1f1c1d), [0.28, 0.39, 0.42], [0, -0.32, 0]);
    add(g, new THREE.BoxGeometry(0.14, 0.23, 0.35), BRASS(0xc95532), [0.65, 0.39, 0.55], [0, -0.32, 0]);
    return [{ g, side: -1, x: -9.4, z: 0.9, r: 1.35, h: 0.55, c: 0x2b2728 }];
  },

  // 13. 呼啸山庄：两块叠置荒原暗岩 + 紫石楠小枝
  wuthering() {
    const g = new THREE.Group();
    pebble(g, 0x463c3a, 1.15, 0.46, 0.85, [0, 0.38, 0], [0.05, 0.3, -0.04]);
    pebble(g, 0x5c4f4c, 0.76, 0.34, 0.62, [-0.12, 0.96, -0.06], [-0.08, -0.4, 0.06]);
    add(g, new THREE.CylinderGeometry(0.024, 0.032, 1.75, 8), WOOD(0x4c3a32), [0.65, 0.9, -0.15], [0.1, 0, -0.32]);
    for (let i = 0; i < 4; i++) {
      add(g, new THREE.SphereGeometry(0.11, 8, 8), CERAMIC(0x8d6c8f), [0.78 + i * 0.1, 1.15 + i * 0.2, -0.1 + (i % 2) * 0.08]);
    }
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.2, h: 1.8, c: 0x4f4340 }];
  },

  // 14. 白鲸：黄铜航海罗盘 + 素白鲸尾摆件
  mobydick() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.76, 0.82, 0.24, 26), BRASS(), [0, 0.12, 0.35]);
    add(g, new THREE.CylinderGeometry(0.64, 0.64, 0.25, 24), PAPER(0xf4efe2), [0, 0.125, 0.35]);
    add(g, new THREE.BoxGeometry(0.92, 0.03, 0.07), IRON(0xb52b20), [0, 0.26, 0.35], [0, 0.58, 0]);
    // minimalist white whale fluke behind
    const w = new THREE.Group();
    add(w, new THREE.CylinderGeometry(0.14, 0.34, 1.35, 16), CERAMIC(0xf2efe6), [0, 0.68, 0]);
    add(w, new THREE.SphereGeometry(0.45, 14, 10), CERAMIC(0xf2efe6), [-0.46, 1.32, 0], [0, 0, 0.42], [1.4, 0.32, 0.62]);
    add(w, new THREE.SphereGeometry(0.45, 14, 10), CERAMIC(0xf2efe6), [0.46, 1.32, 0], [0, 0, -0.42], [1.4, 0.32, 0.62]);
    w.position.set(-0.55, 0, -0.75);
    w.rotation.y = 0.28;
    g.add(w);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.2, h: 1.6, c: 0xdad5c9 }];
  },

  // 15. 故事新编：微缩铸剑横卧木座
  gushi() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(0.24, 0.62, 0.38), WOOD(0x3a2a24), [-0.88, 0.31, 0]);
    add(g, new THREE.BoxGeometry(0.24, 0.62, 0.38), WOOD(0x3a2a24), [0.88, 0.31, 0]);
    add(g, new THREE.BoxGeometry(2.6, 0.08, 0.22), IRON(0x3e3a38), [0.15, 0.66, 0], [0, 0.02, 0]);
    add(g, new THREE.ConeGeometry(0.12, 0.48, 4), IRON(0x3e3a38), [1.68, 0.66, 0], [0, 0, -Math.PI / 2]);
    add(g, new THREE.BoxGeometry(0.12, 0.48, 0.32), BRASS(0xc96238), [-1.18, 0.66, 0]);
    add(g, new THREE.CylinderGeometry(0.075, 0.085, 0.66, 10), WOOD(0x281e1a), [-1.54, 0.66, 0], [0, 0, Math.PI / 2]);
    return [{ g, side: -1, x: -9.5, z: 0.8, r: 1.7, h: 0.95, c: 0x3b322e }];
  },

  // 16. 罪与罚：暗铜烛托 + 小铜十字静卧
  crime() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.86, 0.76, 0.16, 24), IRON(0x4b4238), [0, 0.08, 0]);
    add(g, new THREE.CylinderGeometry(0.22, 0.26, 0.42, 16), IRON(0x4b4238), [0, 0.3, 0]);
    // brass cross lying beside
    const cr = new THREE.Group();
    add(cr, new THREE.BoxGeometry(0.14, 0.06, 1.05), BRASS(0xb38a46), [0, 0.03, 0]);
    add(cr, new THREE.BoxGeometry(0.66, 0.06, 0.14), BRASS(0xb38a46), [0, 0.03, -0.2]);
    cr.position.set(1.18, 0, 0.45);
    cr.rotation.y = -0.45;
    g.add(cr);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.2, h: 0.55, c: 0x544a3c }];
  },

  // 17. 福尔摩斯冒险史：微倚黄铜放大镜 + 石楠木烟斗
  sherlock() {
    const g = new THREE.Group();
    // magnifying glass leaning slightly upward for clear silhouette
    const mg = new THREE.Group();
    add(mg, new THREE.TorusGeometry(0.76, 0.095, 14, 28), BRASS(), [0, 0.78, 0]);
    add(mg, new THREE.CylinderGeometry(0.68, 0.68, 0.06, 24), GLASS(0xe8f2ee, 0.35), [0, 0.78, 0], [Math.PI / 2, 0, 0]);
    add(mg, new THREE.CylinderGeometry(0.095, 0.12, 1.45, 12), WOOD(0x3a241b), [0.92, 0.24, 0.38], [0.25, -0.35, -1.08]);
    mg.rotation.set(-0.28, 0.35, 0);
    mg.position.set(-0.25, 0.04, -0.25);
    g.add(mg);
    // pipe resting in front
    const p = new THREE.Group();
    add(p, new THREE.CylinderGeometry(0.32, 0.24, 0.82, 16), WOOD(0x52301f), [0, 0.41, 0]);
    add(p, new THREE.CylinderGeometry(0.06, 0.09, 1.55, 10), IRON(0x1f1c1b), [0.72, 0.28, 0], [0, 0, -1.32]);
    p.position.set(0.35, 0, 0.85);
    p.rotation.y = -0.35;
    g.add(p);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.45, h: 1.6, c: 0x5c4632 }];
  },

  // 18. 朝花夕拾：旧木圆匣 + 一枝干燥小红花
  zhaohua() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.88, 0.88, 0.72, 26), WOOD(0x7c5036), [0, 0.36, 0]);
    add(g, new THREE.CylinderGeometry(0.92, 0.92, 0.18, 26), WOOD(0x69422b), [0, 0.78, 0]);
    add(g, new THREE.CylinderGeometry(0.025, 0.025, 1.35, 8), WOOD(0x5c4936), [0.55, 0.92, 0.15], [0, 0.3, Math.PI / 2 - 0.08]);
    flower(g, 0xc75c42, 0xe8b982, [0.1, 0.96, 0.06], 0.78, 6);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.0, h: 1.1, c: 0x7c5339 }];
  },

  // 19. 呼兰河传：迷你草编圆帽，帽边轻插一朵红玫瑰
  hulan() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.42, 1.48, 0.09, 32), CERAMIC(0xd9ae7c), [0, 0.05, 0]);
    add(g, new THREE.CylinderGeometry(0.68, 0.76, 0.68, 28), CERAMIC(0xd4a672), [0, 0.42, 0]);
    add(g, new THREE.CylinderGeometry(0.765, 0.77, 0.14, 28), CERAMIC(0x7d3420), [0, 0.18, 0]);
    flower(g, 0xc92c3e, 0xf0be97, [0.76, 0.2, 0.36], 0.68, 6);
    return [{ g, side: -1, x: -9.4, z: 0.8, r: 1.48, h: 0.8, c: 0xc99f72 }];
  },

  // 20. 瓦尔登湖：三颗叠放的平滑湖岸鹅卵石
  walden() {
    const g = new THREE.Group();
    pebble(g, 0x8e8b82, 1.05, 0.42, 0.88, [0, 0.36, 0], [0, 0.3, 0]);
    pebble(g, 0xa8a397, 0.76, 0.32, 0.66, [0.06, 0.92, -0.04], [0.04, -0.5, 0.05]);
    pebble(g, 0x6f756e, 0.48, 0.22, 0.42, [-0.02, 1.35, 0.02], [-0.04, 0.8, -0.04]);
    return [{ g, side: -1, x: -9.1, z: 0.8, r: 1.05, h: 1.58, c: 0x8d897f }];
  },

  // 21. 沉思录：大理石短柱镇纸 + 细腰黄铜沙漏
  meditations() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.58, 0.62, 1.75, 16), STONE(0xd8d3c8), [-0.55, 0.875, -0.2]);
    add(g, new THREE.BoxGeometry(1.32, 0.16, 1.32), STONE(0xcfc9bc), [-0.55, 0.08, -0.2]);
    // hourglass
    const hg = new THREE.Group();
    add(hg, new THREE.CylinderGeometry(0.42, 0.42, 0.09, 20), BRASS(), [0, 0.045, 0]);
    add(hg, new THREE.CylinderGeometry(0.42, 0.42, 0.09, 20), BRASS(), [0, 1.85, 0]);
    add(hg, new THREE.ConeGeometry(0.32, 0.86, 18), GLASS(0xeae6dc, 0.45), [0, 0.52, 0]);
    add(hg, new THREE.ConeGeometry(0.32, 0.86, 18), GLASS(0xeae6dc, 0.45), [0, 1.38, 0], [Math.PI, 0, 0]);
    add(hg, new THREE.ConeGeometry(0.24, 0.42, 16), PAPER(0xd6be94), [0, 0.3, 0]);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      add(hg, new THREE.CylinderGeometry(0.025, 0.025, 1.8, 8), BRASS(), [Math.cos(a) * 0.36, 0.95, Math.sin(a) * 0.36]);
    }
    hg.position.set(0.75, 0, 0.45);
    g.add(hg);
    return [{ g, side: -1, x: -9.4, z: 0.6, r: 1.3, h: 1.92, c: 0xc9c3b6 }];
  },

  // 22. 爱丽丝漫游奇境：白瓷茶杯 + 卧放金怀表
  alice() {
    const g = new THREE.Group();
    const c = cup(g, 0xf4efe4, 1.2, 0.74);
    c.rotation.z = 0.08;
    add(g, new THREE.TorusGeometry(0.28, 0.055, 10, 18, Math.PI * 1.15), GLAZE(0xf4efe4), [0.7, 0.66, 0], [0, 0, -Math.PI / 2]);
    // golden pocket watch
    add(g, new THREE.CylinderGeometry(0.55, 0.55, 0.18, 24), BRASS(0xd9ac50), [1.12, 0.09, 0.52]);
    add(g, new THREE.CylinderGeometry(0.46, 0.46, 0.19, 24), PAPER(0xfaf5e8), [1.12, 0.095, 0.52]);
    add(g, new THREE.BoxGeometry(0.32, 0.03, 0.04), IRON(0x1f1d1a), [1.18, 0.2, 0.48], [0, 0.7, 0]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.3, h: 1.25, c: 0xded5c4 }];
  },

  // 23. 茶花女：素白瓷碟托一朵层瓣白山茶花
  chahua() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.12, 0.78, 0.16, 28), GLAZE(0xf0eae2), [0, 0.08, 0]);
    flower(g, 0xfaf7f2, 0xede2c2, [0, 0.22, 0], 1.45, 8);
    flower(g, 0xffffff, 0xe8d29a, [0, 0.34, 0], 0.92, 6);
    return [{ g, side: -1, x: -9.1, z: 0.8, r: 1.12, h: 0.62, c: 0xeae4dc }];
  },

  // 24. 霍乱时期的爱情：素白折纸小船 + 船头小黄旗
  huoluan() {
    const g = new THREE.Group();
    const boat = new THREE.Group();
    add(boat, new THREE.ConeGeometry(0.95, 1.35, 4), PAPER(0xf2ead9), [0, 0.35, 0], [Math.PI, Math.PI / 4, 0], [1.65, 0.46, 0.72]);
    add(boat, new THREE.ConeGeometry(0.52, 0.95, 4), PAPER(0xf7f1e3), [0, 0.85, 0], [0, Math.PI / 4, 0], [1.15, 1.0, 0.55]);
    // yellow quarantine pennant
    add(boat, new THREE.CylinderGeometry(0.018, 0.018, 0.62, 6), WOOD(0x8a6d48), [0.82, 0.78, 0]);
    add(boat, new THREE.BoxGeometry(0.38, 0.22, 0.025), PAPER(0xeec438), [1.0, 0.96, 0], [0, 0.12, 0]);
    boat.rotation.y = 0.28;
    g.add(boat);
    return [{ g, side: -1, x: -9.3, z: 0.8, r: 1.45, h: 1.35, c: 0xe6decb }];
  },

  // 25. 包法利夫人：极简钴蓝玻璃小香水瓶 + 细金环
  baofali() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.15, 1.55, 0.72), GLASS(0x2d5b82, 0.58), [0, 0.775, 0]);
    add(g, new THREE.CylinderGeometry(0.22, 0.26, 0.34, 16), BRASS(), [0, 1.72, 0]);
    add(g, new THREE.SphereGeometry(0.26, 16, 14), GLASS(0x3a6e99, 0.64), [0, 2.08, 0]);
    add(g, new THREE.TorusGeometry(0.32, 0.038, 10, 24), BRASS(0xd6ad5a), [1.05, 0.04, 0.45], [Math.PI / 2, 0, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 2.35, c: 0x3b6282 }];
  },

  // 26. 红与黑：红黑双色极简象棋子对峙
  honghei() {
    const g = new THREE.Group();
    const piece = (col, h) => {
      const pts = [[0, 0], [0.56, 0], [0.52, 0.22], [0.34, 0.42], [0.22, h * 0.65], [0.36, h * 0.76], [0.28, h * 0.88], [0, h]];
      return lathe(pts, 24);
    };
    add(g, piece(0, 2.75), GLAZE(0x8e1e26), [-0.55, 0, 0.25]);
    add(g, piece(0, 2.45), GLAZE(0x1f1e22), [0.58, 0, -0.35]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 2.75, c: 0x4b2426 }];
  },

  // 27. 一个陌生女人的来信：素白信笺 + 三枝白玫瑰静卧
  laixin() {
    const g = new THREE.Group();
    const env = envelope(g, 0xf2ede4, 0xc9bfa8, 2.65, 1.7);
    env.rotation.y = 0.2;
    for (let i = 0; i < 3; i++) {
      add(g, new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), WOOD(0x526452), [-0.2 + i * 0.22, 0.14, 0.15 + i * 0.12], [0, 0.35 - i * 0.1, Math.PI / 2]);
      flower(g, 0xfaf8f2, 0xe8e0cc, [0.42 + i * 0.14, 0.22 + i * 0.04, -0.18 + i * 0.22], 0.56, 6);
    }
    return [{ g, side: -1, x: -9.4, z: 0.9, r: 1.45, h: 0.45, c: 0xe6e1d8 }];
  },

  // 28. 变形记：一只色泽沉静的红苹果斜滚在书旁
  bianxing() {
    const g = new THREE.Group();
    const ap = new THREE.Group();
    const pts = [[0, 0.12], [0.38, 0.02], [0.82, 0.28], [0.95, 0.78], [0.82, 1.32], [0.42, 1.56], [0.14, 1.44], [0, 1.38]];
    add(ap, lathe(pts, 28), GLAZE(0x9b2724));
    add(ap, new THREE.CylinderGeometry(0.032, 0.042, 0.42, 8), WOOD(0x4a311f), [0.04, 1.58, 0], [0, 0, -0.22]);
    ap.rotation.set(0.24, 0.4, 0.32);
    ap.position.set(0, 0.12, 0);
    g.add(ap);
    return [{ g, side: -1, x: -9.1, z: 0.8, r: 0.96, h: 1.65, c: 0x8e2c28 }];
  },

  // 29. 挪威的森林：靠立黑胶唱片 + 淡绿小玻璃杯
  nuowei() {
    const g = new THREE.Group();
    const lp = new THREE.Group();
    add(lp, new THREE.CylinderGeometry(1.55, 1.55, 0.05, 36), GLAZE(0x1d1d22), [0, 1.55, 0], [Math.PI / 2, 0, 0]);
    add(lp, new THREE.CylinderGeometry(0.52, 0.52, 0.06, 24), PAPER(0xb8362f), [0, 1.55, 0], [Math.PI / 2, 0, 0]);
    add(lp, new THREE.CylinderGeometry(0.08, 0.08, 0.07, 12), IRON(0x111111), [0, 1.55, 0], [Math.PI / 2, 0, 0]);
    lp.rotation.set(-0.22, 0.36, 0);
    lp.position.set(-0.25, 0, -0.35);
    g.add(lp);
    add(g, new THREE.CylinderGeometry(0.46, 0.38, 1.12, 22), GLASS(0xa8cbb0, 0.45), [1.1, 0.56, 0.65]);
    return [{ g, side: -1, x: -9.5, z: 0.4, r: 1.6, h: 3.1, c: 0x2a2a30 }];
  },

  // 30. 小王子：玻璃罩护着小红玫瑰 + 迷你暖金小行星球
  xiaowangzi() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.95, 1.02, 0.16, 28), WOOD(0x5a3e2c), [0, 0.08, 0]);
    // rose inside
    add(g, new THREE.CylinderGeometry(0.025, 0.03, 1.45, 8), WOOD(0x3a5a3a), [0, 0.85, 0], [0, 0, 0.08]);
    flower(g, 0xc92c3e, 0x8a1826, [-0.06, 1.62, 0], 0.82, 7);
    // glass bell dome
    const pts = [[0.84, 0.16], [0.84, 1.72], [0.76, 2.08], [0.56, 2.34], [0.24, 2.48], [0, 2.52]];
    add(g, lathe(pts, 28), GLASS(0xf0f4f2, 0.3));
    add(g, new THREE.SphereGeometry(0.11, 12, 10), GLASS(0xf0f4f2, 0.45), [0, 2.6, 0]);
    // tiny warm golden planetoid on the right
    const g2 = new THREE.Group();
    add(g2, new THREE.SphereGeometry(0.44, 20, 16), CERAMIC(0xd9b06a), [0, 0.44, 0]);
    return [
      { g, side: -1, x: -9.2, z: 0.6, r: 1.02, h: 2.7, c: 0x8f6b56 },
      { g: g2, side: 1, x: 9.2, z: -0.9, r: 0.46, h: 0.88, c: 0xd4aa66 },
    ];
  },

  // 31. 悉达多：素色粗陶钵 + 圆润青石
  xidaduo() {
    const g = new THREE.Group();
    const pts = [[0, 0], [0.62, 0], [1.05, 0.35], [1.18, 0.88], [1.12, 0.94], [1.04, 0.88], [0.92, 0.4], [0.52, 0.14], [0, 0.14]];
    add(g, lathe(pts, 30), CERAMIC(0xa99e8e));
    pebble(g, 0x4c665d, 0.44, 0.26, 0.36, [0.12, 0.36, 0.05], [0, 0.4, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.8, r: 1.18, h: 0.96, c: 0x9e9484 }];
  },

  // 32. 飘：合拢的象牙红绸小折扇 + 赤土小玻璃瓶
  piao() {
    const g = new THREE.Group();
    const fan = new THREE.Group();
    add(fan, new THREE.BoxGeometry(2.6, 0.12, 0.32), PAPER(0xece2cc), [0, 0.08, 0]);
    add(fan, new THREE.BoxGeometry(1.7, 0.14, 0.34), CERAMIC(0xa8282b), [0.42, 0.085, 0]);
    add(fan, new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12), BRASS(), [-1.18, 0.085, 0]);
    fan.rotation.y = 0.34;
    fan.position.set(0.15, 0, 0.45);
    g.add(fan);
    // tiny glass bottle of Tara red earth
    add(g, new THREE.CylinderGeometry(0.42, 0.44, 1.15, 20), GLASS(0xf0eae4, 0.36), [-0.75, 0.575, -0.55]);
    add(g, new THREE.CylinderGeometry(0.37, 0.38, 0.62, 18), CERAMIC(0xa3432c), [-0.75, 0.34, -0.55]);
    add(g, new THREE.CylinderGeometry(0.22, 0.25, 0.24, 14), WOOD(0x9e7d58), [-0.75, 1.24, -0.55]);
    return [{ g, side: -1, x: -9.4, z: 0.8, r: 1.45, h: 1.38, c: 0xa64e3c }];
  },

  // 33. 窄门：极简素白拱门小雕塑 + 细长旧铜钥匙
  zhaimen() {
    const g = new THREE.Group();
    const arch = new THREE.Group();
    const st = CERAMIC(0xe6dfe8);
    add(arch, new THREE.BoxGeometry(0.38, 2.3, 0.34), st, [-0.55, 1.15, 0]);
    add(arch, new THREE.BoxGeometry(0.38, 2.3, 0.34), st, [0.55, 1.15, 0]);
    add(arch, new THREE.TorusGeometry(0.55, 0.18, 12, 24, Math.PI), st, [0, 2.3, 0]);
    add(arch, new THREE.BoxGeometry(1.75, 0.14, 0.68), CERAMIC(0xd4cad9), [0, 0.07, 0]);
    arch.rotation.y = 0.32;
    g.add(arch);
    // slender brass key in front
    const key = new THREE.Group();
    add(key, new THREE.TorusGeometry(0.22, 0.04, 10, 18), BRASS(), [-0.55, 0.05, 0], [Math.PI / 2, 0, 0]);
    add(key, new THREE.CylinderGeometry(0.032, 0.032, 1.15, 8), BRASS(), [0.22, 0.05, 0], [0, 0, Math.PI / 2]);
    add(key, new THREE.BoxGeometry(0.22, 0.04, 0.16), BRASS(), [0.66, 0.05, 0.09]);
    key.position.set(0.45, 0, 0.88);
    key.rotation.y = -0.4;
    g.add(key);
    return [{ g, side: -1, x: -9.3, z: 0.6, r: 1.15, h: 3.05, c: 0xc9bed0 }];
  },

  // 34. 灿烂千阳：温润赤陶小茶碗 + 黄铜太阳小碟
  cantan() {
    const g = new THREE.Group();
    cup(g, 0xc8825e, 1.18, 0.78);
    // tiny brass sun dish leaning slightly behind
    const dish = new THREE.Group();
    add(dish, new THREE.CylinderGeometry(1.05, 0.96, 0.08, 30), BRASS(0xcda058), [0, 1.05, 0], [Math.PI / 2, 0, 0]);
    add(dish, new THREE.TorusGeometry(0.62, 0.035, 8, 28), BRASS(0xdfc07e), [0, 1.05, 0.045]);
    add(dish, new THREE.TorusGeometry(0.3, 0.03, 8, 22), BRASS(0xdfc07e), [0, 1.05, 0.045]);
    dish.rotation.set(-0.22, 0.38, 0);
    dish.position.set(-0.85, 0, -0.85);
    g.add(dish);
    return [{ g, side: -1, x: -9.4, z: 0.7, r: 1.35, h: 2.1, c: 0xc68e62 }];
  },

  // 35. 献给阿尔吉侬的花束：纤细白瓷小花瓶插一束淡黄白小花
  aerjinong() {
    const g = new THREE.Group();
    vase(g, 0xf2efe8, 2.25, 0.56);
    const stems = [
      [-0.14, 2.95, 0.06, 0.14, 0xf2e48a],
      [0.18, 2.82, -0.05, -0.16, 0xfaf7ee],
      [0.02, 3.2, -0.02, 0.02, 0xeee070],
    ];
    for (const [fx, fy, fz, tilt, col] of stems) {
      add(g, new THREE.CylinderGeometry(0.02, 0.02, fy - 0.6, 8), WOOD(0x526b4e), [fx * 0.45, fy * 0.55, fz * 0.45], [0, 0, tilt]);
      flower(g, col, 0x3b384c, [fx, fy, fz], 0.64, 6);
    }
    return [{ g, side: -1, x: -9.1, z: 0.7, r: 0.72, h: 3.35, c: 0xdcd9d0 }];
  },

  // 36. 局外人：灼白石灰岩方台 + 一枚静置的黄铜日晷针
  juwairen() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.9, 0.24, 1.9), STONE(0xe2ddd2), [0, 0.12, 0]);
    add(g, new THREE.CylinderGeometry(0.03, 0.06, 1.45, 10), BRASS(0xc0954f), [0, 0.85, -0.15], [0.42, 0, 0]);
    add(g, new THREE.BoxGeometry(0.04, 0.06, 1.15), IRON(0x1f2b52), [0.32, 0.255, 0.18], [0, -0.5, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.8, r: 1.1, h: 1.55, c: 0xd5cec0 }];
  },

  // 37. 西西弗神话：坡面暗色火山岩块 + 一枚静立的粗陶圆球
  xixifu() {
    const g = new THREE.Group();
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.5), STONE(0x3a3734));
    ramp.position.set(0, 0.26, 0);
    ramp.rotation.z = -0.34;
    g.add(ramp);
    add(g, new THREE.SphereGeometry(0.66, 22, 18), STONE(0xb8764c), [-0.15, 0.98, 0]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.3, h: 1.68, c: 0x8f6246 }];
  },

  // 38. 爱情刽子手：微启的胡桃木小诊盒 + 剪断的一截红丝带
  guizishou() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(2.1, 0.55, 1.4), WOOD(0x52392b), [0, 0.275, 0]);
    add(g, new THREE.BoxGeometry(2.14, 0.12, 1.44), WOOD(0x694837), [0, 0.61, -0.05], [-0.12, 0, 0]);
    add(g, new THREE.BoxGeometry(1.05, 0.04, 0.14), CERAMIC(0x9e2329), [0.35, 0.69, 0.22], [0, 0.3, 0]);
    add(g, new THREE.BoxGeometry(0.95, 0.04, 0.14), CERAMIC(0x9e2329), [0.95, 0.04, 0.85], [0, -0.5, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.8, r: 1.25, h: 0.82, c: 0x6b3e2e }];
  },

  // 39. 战争与和平：小型黄铜望远镜 + 暗铁流星小摆石
  zhanzheng() {
    const g = new THREE.Group();
    const sc = new THREE.Group();
    add(sc, new THREE.CylinderGeometry(0.24, 0.34, 2.35, 20), BRASS(0xc39a50), [0, 0, 0], [0, 0, Math.PI / 2]);
    add(sc, new THREE.CylinderGeometry(0.37, 0.37, 0.26, 20), GLAZE(0x2a2420), [1.1, 0, 0], [0, 0, Math.PI / 2]);
    add(sc, new THREE.CylinderGeometry(0.28, 0.28, 0.22, 18), IRON(0x262424), [-1.05, 0, 0], [0, 0, Math.PI / 2]);
    sc.position.set(0, 0.36, 0.25);
    sc.rotation.set(0, 0.35, 0.1);
    g.add(sc);
    pebble(g, 0x383635, 0.36, 0.28, 0.3, [-0.85, 0.26, -0.65], [0.2, 0.5, 0]);
    return [{ g, side: -1, x: -9.4, z: 0.7, r: 1.45, h: 0.75, c: 0x9b7e4a }];
  },

  // 40. 地下室手记：一盏微暗冷绿铁皮小油灯
  dixiashi() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.66, 0.78, 0.42, 18), IRON(0x24262e), [0, 0.21, 0]);
    add(g, new THREE.CylinderGeometry(0.42, 0.48, 1.32, 18), GLASS(0xcfdbe6, 0.38), [0, 1.08, 0]);
    add(g, new THREE.SphereGeometry(0.11, 10, 8), GLOW(0xdce8f2, 0.78), [0, 0.96, 0], [0, 0, 0], [0.85, 1.5, 0.85]);
    add(g, new THREE.CylinderGeometry(0.32, 0.56, 0.28, 18), IRON(0x24262e), [0, 1.88, 0]);
    return [{ g, side: -1, x: -9.1, z: 0.7, r: 0.85, h: 2.05, c: 0x3a404c }];
  },

  // 41. 情感教育：素色陶釉窄瓶 + 一片落梧桐叶
  qinggan() {
    const g = new THREE.Group();
    vase(g, 0x8f8a7c, 2.15, 0.56);
    const leaf = new THREE.Group();
    add(leaf, new THREE.SphereGeometry(0.46, 12, 8), CERAMIC(0x9b7444), [0, 0.04, 0], [0, 0.3, 0], [1.2, 0.1, 0.95]);
    add(leaf, new THREE.CylinderGeometry(0.02, 0.02, 0.65, 6), WOOD(0x5e452d), [-0.55, 0.05, 0.15], [0, 0.3, Math.PI / 2]);
    leaf.position.set(1.0, 0.04, 0.58);
    g.add(leaf);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.25, h: 2.18, c: 0x8c7f6c }];
  },

  // 42. 人性的枷锁：厚实墨绿陶杯 + 一小截断开的旧黄铜链环
  jiasuo() {
    const g = new THREE.Group();
    cup(g, 0x2f4e42, 1.22, 0.76);
    add(g, new THREE.TorusGeometry(0.28, 0.055, 10, 20), BRASS(0xb38e52), [1.02, 0.06, 0.45], [Math.PI / 2, 0, 0.2]);
    add(g, new THREE.TorusGeometry(0.28, 0.055, 10, 20, Math.PI * 1.35), BRASS(0xb38e52), [1.38, 0.06, 0.62], [Math.PI / 2, 0, 1.4]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.3, h: 1.26, c: 0x3f5a4f }];
  },

  // 43. 白夜：极简拱桥形黄铜镇纸 + 一点琥珀微灯球
  baiye() {
    const g = new THREE.Group();
    add(g, new THREE.TorusGeometry(1.12, 0.14, 12, 28, Math.PI), IRON(0x2d323e), [0, 0.1, 0]);
    add(g, new THREE.BoxGeometry(2.6, 0.16, 0.58), STONE(0xcfc9bc), [0, 0.08, 0]);
    add(g, new THREE.CylinderGeometry(0.03, 0.04, 1.95, 8), IRON(0x2d323e), [1.18, 0.98, 0.15]);
    add(g, new THREE.SphereGeometry(0.16, 12, 10), GLOW(0xf2c879, 0.92), [1.18, 2.02, 0.15]);
    return [{ g, side: -1, x: -9.3, z: 0.6, r: 1.4, h: 2.18, c: 0x858d9e }];
  },

  // 44. 雪国：素白雪釉小圆瓶 + 一枚静卧的朱红漆小托盘
  xueguo() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.05, 0.95, 0.12, 28), GLAZE(0x8e2420), [0, 0.06, 0]);
    vase(g, 0xf2f0eb, 2.05, 0.52);
    return [{ g, side: -1, x: -9.1, z: 0.7, r: 1.08, h: 2.08, c: 0xdcd7d0 }];
  },

  // 45. 爱的艺术：两枚彼此留有呼吸间距的温润陶鹅卵石
  aideyishu() {
    const g = new THREE.Group();
    pebble(g, 0xc87f74, 0.56, 0.42, 0.48, [-0.62, 0.4, 0.12], [0, 0.3, 0.08]);
    pebble(g, 0x7e3038, 0.48, 0.62, 0.44, [0.52, 0.58, -0.15], [0, -0.25, -0.06]);
    return [{ g, side: -1, x: -9.2, z: 0.8, r: 1.15, h: 1.22, c: 0xa65a5e }];
  },

  // 46. 克莱采奏鸣曲：极简乌木与黄铜琴马 + 细红松香小块
  kelaicai() {
    const g = new THREE.Group();
    const br = new THREE.Group();
    add(br, new THREE.BoxGeometry(1.5, 1.1, 0.14), WOOD(0x8e6b46), [0, 0.55, 0]);
    add(br, new THREE.CylinderGeometry(0.18, 0.18, 0.16, 16), IRON(0x1f1d1d), [-0.36, 0.38, 0], [Math.PI / 2, 0, 0]);
    add(br, new THREE.CylinderGeometry(0.18, 0.18, 0.16, 16), IRON(0x1f1d1d), [0.36, 0.38, 0], [Math.PI / 2, 0, 0]);
    add(br, new THREE.BoxGeometry(2.4, 0.03, 0.03), CERAMIC(0x9a2022), [0, 1.12, 0], [0, 0.18, 0.04]);
    br.rotation.y = 0.25;
    g.add(br);
    add(g, new THREE.CylinderGeometry(0.32, 0.34, 0.22, 16), GLAZE(0x7c2a1f), [0.85, 0.11, 0.62]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.35, h: 1.22, c: 0x70422e }];
  },

  // 47. 虚构集：素石六边底座 + 斜立无框黄铜小镜
  xugou() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.05, 1.12, 0.18, 6), STONE(0x8f8c82), [0, 0.09, 0]);
    const mir = new THREE.Group();
    add(mir, new THREE.BoxGeometry(1.3, 2.0, 0.09), BRASS(0xc59b52), [0, 1.0, 0]);
    add(mir, new THREE.BoxGeometry(1.12, 1.82, 0.11), GLASS(0xdce8e6, 0.65), [0, 1.0, 0.01]);
    mir.rotation.set(-0.14, 0.42, 0);
    g.add(mir);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 2.1, c: 0x9b927a }];
  },

  // 48. 百年孤独：河石托上的半透明晶莹小冰块
  bainian() {
    const g = new THREE.Group();
    pebble(g, 0x454e49, 1.05, 0.22, 0.85, [0, 0.18, 0], [0, 0.25, 0]);
    const ice = new THREE.Group();
    add(ice, new THREE.BoxGeometry(0.92, 0.78, 0.86), GLASS(0xe8f6f4, 0.52), [0, 0.72, 0], [0.06, 0.45, -0.05]);
    add(ice, new THREE.SphereGeometry(0.14, 12, 10), GLOW(0xf5df92, 0.62), [0, 0.68, 0]);
    g.add(ice);
    return [{ g, side: -1, x: -9.2, z: 0.8, r: 1.1, h: 1.18, c: 0x89a8a2 }];
  },

  // 49. 源氏物语：白瓷小香炉 + 斜倚朱漆细扇
  yuanshi() {
    const g = new THREE.Group();
    cup(g, 0xefe9dc, 0.88, 0.66);
    const fan = new THREE.Group();
    add(fan, new THREE.BoxGeometry(2.2, 0.1, 0.3), WOOD(0x8e2420), [0.35, 0.06, 0.55]);
    add(fan, new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), BRASS(), [-0.7, 0.06, 0.55]);
    fan.rotation.y = 0.28;
    g.add(fan);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.25, h: 0.92, c: 0xb88b76 }];
  },

  // 50. 审判：窄立冷铁小门框 + 暗红火漆小印
  shenpan() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.15, 2.35, 0.18), IRON(0x28262b), [0, 1.175, 0]);
    add(g, new THREE.BoxGeometry(0.84, 2.02, 0.21), STONE(0x4b4846), [0, 1.05, 0.01]);
    add(g, new THREE.CylinderGeometry(0.28, 0.34, 0.72, 16), WOOD(0x523128), [0.95, 0.36, 0.55]);
    add(g, new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16), GLAZE(0x8a1e24), [0.95, 0.06, 0.55]);
    return [{ g, side: -1, x: -9.2, z: 0.6, r: 1.2, h: 2.38, c: 0x3b383d }];
  },

  // 51. 没有个性的人：无刻度哑光白瓷圆盘 + 灰钢短尺
  meiyou() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.86, 0.88, 0.24, 28), CERAMIC(0xe6e4de), [-0.2, 0.12, 0]);
    add(g, new THREE.TorusGeometry(0.86, 0.045, 10, 28), IRON(0x4b4e54), [-0.2, 0.24, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.BoxGeometry(2.3, 0.06, 0.28), IRON(0x6e737a), [0.35, 0.04, 0.82], [0, -0.32, 0]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.35, h: 0.32, c: 0x8d9196 }];
  },

  // 52. 尤利西斯：黄铜旧门匙 + 矮圆陶酒杯
  youlixisi() {
    const g = new THREE.Group();
    cup(g, 0x7e8a6c, 1.05, 0.68);
    const key = new THREE.Group();
    add(key, new THREE.TorusGeometry(0.24, 0.045, 10, 18), BRASS(), [-0.65, 0.06, 0], [Math.PI / 2, 0, 0]);
    add(key, new THREE.CylinderGeometry(0.036, 0.036, 1.45, 8), BRASS(), [0.18, 0.06, 0], [0, 0, Math.PI / 2]);
    key.position.set(0.35, 0, 0.92);
    key.rotation.y = 0.24;
    g.add(key);
    return [{ g, side: -1, x: -9.2, z: 0.8, r: 1.25, h: 1.1, c: 0x878d70 }];
  },

  // 53. 卡拉马佐夫兄弟：三支高低错落的细素白烛
  kalama() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.18, 1.25, 0.14, 24), IRON(0x2e2926), [0, 0.07, 0]);
    for (const [cx, cz, ch] of [[-0.45, 0.12, 1.6], [0.1, -0.25, 2.3], [0.52, 0.24, 1.2]]) {
      add(g, new THREE.CylinderGeometry(0.18, 0.2, ch, 16), PAPER(0xf3ebd9), [cx, 0.14 + ch / 2, cz]);
      add(g, new THREE.SphereGeometry(0.09, 10, 8), GLOW(0xf7c56e, 0.92), [cx, 0.24 + ch, cz], [0, 0, 0], [0.75, 1.5, 0.75]);
    }
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.25, h: 2.55, c: 0xcab999 }];
  },

  // 54. 惶然录：深蓝布面袖珍笔记本 + 一支极简细铅笔
  huangran() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.9, 0.24, 2.5), CERAMIC(0x27394c), [0, 0.12, 0], [0, 0.22, 0]);
    add(g, new THREE.BoxGeometry(1.8, 0.18, 2.4), PAPER(0xede5d2), [0.03, 0.12, 0], [0, 0.22, 0]);
    add(g, new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), WOOD(0x52463a), [0.45, 0.28, 0.15], [Math.PI / 2, 0, -0.35]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.35, h: 0.36, c: 0x384b60 }];
  },

  // 55. 追忆似水年华：素白骨瓷茶杯 + 贝壳形小玛德莱娜点心
  zhuiyi() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.05, 0.85, 0.08, 26), CERAMIC(0xf2eee4), [0, 0.04, 0]);
    cup(g, 0xf7f4ec, 0.96, 0.62);
    add(g, new THREE.SphereGeometry(0.38, 16, 12), CERAMIC(0xd6a86a), [1.18, 0.16, 0.45], [0, 0.4, 0], [1.2, 0.48, 0.85]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.35, h: 1.05, c: 0xe3dac7 }];
  },

  // 56. 斯通纳：一盏极简墨绿罩旧书桌小灯
  sitongna() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.68, 0.76, 0.16, 22), BRASS(0xb38d4c), [0, 0.08, 0]);
    add(g, new THREE.CylinderGeometry(0.07, 0.08, 2.1, 12), BRASS(0xb38d4c), [0, 1.15, 0]);
    add(g, new THREE.ConeGeometry(0.85, 0.78, 24, 1, true), GLAZE(0x1f4b3c), [0, 2.25, 0]);
    add(g, new THREE.SphereGeometry(0.16, 12, 10), GLOW(0xf7dc9a, 0.88), [0, 1.98, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.6, r: 0.9, h: 2.68, c: 0x3b6352 }];
  },

  // 57. 堂吉诃德：袖珍白陶四叶风车塔
  tangji() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.45, 0.68, 2.05, 18), CERAMIC(0xece4d4), [0, 1.025, 0]);
    add(g, new THREE.ConeGeometry(0.48, 0.56, 18), CERAMIC(0x8e3b24), [0, 2.33, 0]);
    const blades = new THREE.Group();
    blades.position.set(0, 1.85, 0.52);
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + 0.45;
      add(blades, new THREE.BoxGeometry(0.16, 1.35, 0.05), WOOD(0x5e422e), [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0], [0, 0, a - Math.PI / 2]);
    }
    g.add(blades);
    return [{ g, side: -1, x: -9.3, z: 0.6, r: 1.05, h: 2.65, c: 0xc2b59e }];
  },

  // 58. 浮士德：透明细颈烧瓶 + 底部一点幽暗琥珀微光
  fushide() {
    const g = new THREE.Group();
    const pts = [[0, 0], [0.58, 0], [0.92, 0.48], [0.88, 1.05], [0.42, 1.48], [0.22, 1.75], [0.22, 2.65], [0.3, 2.72], [0.22, 2.75]];
    add(g, lathe(pts, 28), GLASS(0xe8efe9, 0.42));
    add(g, new THREE.SphereGeometry(0.48, 18, 14), GLOW(0xd44b2c, 0.62), [0, 0.56, 0], [0, 0, 0], [1, 0.72, 1]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.95, h: 2.75, c: 0x9b543c }];
  },

  // 59. 二十首情诗和一支绝望的歌：海蓝粗陶小碟 + 象牙贝片
  ershishou() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.05, 0.85, 0.14, 24), GLAZE(0x284e68), [0, 0.07, 0]);
    add(g, new THREE.SphereGeometry(0.48, 18, 12), CERAMIC(0xf2e9dc), [0, 0.24, 0], [0.2, 0.5, 0], [1.2, 0.42, 0.9]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.08, h: 0.42, c: 0x4b748e }];
  },

  // 60. 另一个，同一个：素石圆垫 + 两枚对称旧黄铜币
  lingyige() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.08, 1.12, 0.16, 26), STONE(0x8e8d88), [0, 0.08, 0]);
    add(g, new THREE.CylinderGeometry(0.38, 0.38, 0.08, 22), BRASS(0xc69b52), [-0.36, 0.2, 0.12]);
    add(g, new THREE.CylinderGeometry(0.38, 0.38, 0.08, 22), IRON(0x3a3b42), [0.36, 0.2, -0.12]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.12, h: 0.28, c: 0x8d887e }];
  },

  // 61. 叶甫盖尼·奥涅金：暖白火漆折信 + 一截细松枝
  aoniejin() {
    const g = new THREE.Group();
    const env = envelope(g, 0xf2ece0, 0x9b2d2d, 2.5, 1.6);
    env.rotation.y = -0.22;
    add(g, new THREE.CylinderGeometry(0.03, 0.04, 1.8, 8), WOOD(0x3f5442), [0.55, 0.14, 0.58], [0, 0.4, Math.PI / 2]);
    return [{ g, side: -1, x: -9.3, z: 0.8, r: 1.35, h: 0.32, c: 0xdfd4c0 }];
  },

  // 62. 莎士比亚十四行诗：墨黑玻璃小墨瓶 + 细长黄铜羽笔
  shashibiya() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.56, 0.68, 0.92, 20), GLAZE(0x2a1f28), [-0.3, 0.46, 0]);
    add(g, new THREE.CylinderGeometry(0.28, 0.3, 0.18, 16), BRASS(), [-0.3, 0.98, 0]);
    add(g, new THREE.CylinderGeometry(0.02, 0.04, 2.6, 8), BRASS(0xd4ad62), [0.35, 1.1, 0.15], [0, 0.18, -0.58]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 2.25, c: 0x4c3742 }];
  },

  // 63. 鞑靼人沙漠：赭石极简方尖瞭望塔小雕塑
  dadanshamo() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.68, 0.88, 2.2, 4), STONE(0xb89668), [0, 1.1, 0], [0, Math.PI / 4, 0]);
    add(g, new THREE.BoxGeometry(0.95, 0.16, 0.95), STONE(0x9b7c54), [0, 2.24, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.6, r: 0.95, h: 2.35, c: 0xa6855c }];
  },

  // 64. 飞鸟集：素白平盘 + 一枚静卧的青玉叶尖
  feiniaoji() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.12, 0.82, 0.12, 28), CERAMIC(0xf2efe8), [0, 0.06, 0]);
    add(g, new THREE.SphereGeometry(0.42, 14, 10), CERAMIC(0x6e8c74), [0.1, 0.16, 0.05], [0, 0.45, 0], [1.45, 0.16, 0.58]);
    return [{ g, side: -1, x: -9.2, z: 0.8, r: 1.12, h: 0.25, c: 0xc8d2c6 }];
  },

  // 65. 恶心：暗褐树根圆石 + 透明矮玻璃杯
  exin() {
    const g = new THREE.Group();
    pebble(g, 0x4a3d33, 0.82, 0.42, 0.62, [-0.45, 0.36, 0.1], [0.1, 0.35, 0.08]);
    add(g, new THREE.CylinderGeometry(0.44, 0.38, 1.08, 20), GLASS(0xcfd9d0, 0.4), [0.72, 0.54, -0.18]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.25, h: 1.1, c: 0x5c5246 }];
  },

  // 66. 杜伊诺哀歌：象牙白石雕羽柱 + 极细黄铜光环
  duyinuo() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.36, 0.48, 2.35, 16), CERAMIC(0xece6da), [0, 1.175, 0]);
    add(g, new THREE.TorusGeometry(0.56, 0.036, 10, 28), BRASS(0xc9a35c), [0, 2.48, 0], [Math.PI / 2 - 0.25, 0, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.6, r: 0.65, h: 2.68, c: 0xd8d0c0 }];
  },

  // 67. 培尔·金特：素白半切陶洋葱小雕塑
  peierjinte() {
    const g = new THREE.Group();
    add(g, new THREE.SphereGeometry(0.76, 22, 18), CERAMIC(0xebe3d3), [0, 0.68, 0], [0, 0, 0], [1, 0.92, 1]);
    add(g, new THREE.CylinderGeometry(0.1, 0.22, 0.36, 14), WOOD(0x8e7d58), [0, 1.48, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.8, h: 1.68, c: 0xd4c8b2 }];
  },

  // 68. 存在之难：极简折纸角 + 一支细炭黑素描笔
  cunzai() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(2.0, 0.08, 2.0), PAPER(0xf0eadc), [0, 0.04, 0], [0, 0.32, 0]);
    add(g, new THREE.CylinderGeometry(0.055, 0.055, 2.6, 8), IRON(0x1f1e20), [0.15, 0.14, 0.2], [Math.PI / 2, 0, -0.42]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.3, h: 0.22, c: 0xd6cfc0 }];
  },

  // 69. 人生的智慧：墨石小方镇 + 黄铜圆盘日晷
  rensheng() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.75, 0.34, 1.75), STONE(0x2d2b2a), [0, 0.17, 0]);
    add(g, new THREE.CylinderGeometry(0.68, 0.7, 0.1, 26), BRASS(0xc29850), [0, 0.39, 0]);
    add(g, new THREE.BoxGeometry(0.06, 0.56, 0.62), BRASS(0xc29850), [0, 0.68, -0.12], [0.2, 0, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 1.0, c: 0x5c5242 }];
  },

  // 70. 不能承受的生命之轻：极简墨黑圆顶礼帽小摆件
  buneng() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.08, 1.12, 0.08, 30), GLAZE(0x1b1c20), [0, 0.04, 0]);
    add(g, new THREE.SphereGeometry(0.7, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2), GLAZE(0x1b1c20), [0, 0.08, 0], [0, 0, 0], [1, 1.15, 1]);
    add(g, new THREE.TorusGeometry(0.71, 0.05, 8, 28), CERAMIC(0x4b5866), [0, 0.15, 0], [Math.PI / 2, 0, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.12, h: 0.92, c: 0x2a2c32 }];
  },

  // 71. 我们：玻璃方块镇纸 + 内嵌倾斜黄铜细芯
  women() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.55, 1.55, 1.55), GLASS(0xd0e2df, 0.42), [0, 0.775, 0]);
    add(g, new THREE.CylinderGeometry(0.18, 0.18, 1.15, 16), BRASS(0xc8432e), [0.1, 0.78, 0], [0.18, 0, -0.3]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 1.6, c: 0x7b9894 }];
  },

  // 72. 美丽新世界：透明培养小玻璃瓶 + 双色索麻陶胶囊
  meili() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.54, 0.56, 1.65, 22), GLASS(0xdbece8, 0.42), [-0.35, 0.825, 0]);
    add(g, new THREE.CylinderGeometry(0.32, 0.34, 0.22, 18), CERAMIC(0xece6dc), [-0.35, 1.72, 0]);
    const cap = new THREE.Group();
    add(cap, new THREE.CylinderGeometry(0.24, 0.24, 0.48, 16), GLAZE(0x5c9b96), [0, 0, -0.24], [Math.PI / 2, 0, 0]);
    add(cap, new THREE.CylinderGeometry(0.24, 0.24, 0.48, 16), GLAZE(0xe59a8b), [0, 0, 0.24], [Math.PI / 2, 0, 0]);
    cap.position.set(0.85, 0.24, 0.42);
    cap.rotation.y = 0.58;
    g.add(cap);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 1.85, c: 0x9ab8b3 }];
  },

  // 73. 一九八四：冷灰铁壳独眼圆镜
  yijiubasi() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.66, 0.72, 0.16, 24), IRON(0x3a3d40), [0, 0.08, 0]);
    add(g, new THREE.CylinderGeometry(0.18, 0.22, 0.75, 16), IRON(0x3a3d40), [0, 0.5, 0]);
    const eye = new THREE.Group();
    add(eye, new THREE.CylinderGeometry(0.88, 0.88, 0.36, 28), IRON(0x5c6064), [0, 0, 0], [Math.PI / 2, 0, 0]);
    add(eye, new THREE.TorusGeometry(0.84, 0.09, 12, 28), IRON(0x232528), [0, 0, 0.18]);
    add(eye, new THREE.CylinderGeometry(0.72, 0.72, 0.08, 24), GLASS(0xcfd6d8, 0.55), [0, 0, 0.19], [Math.PI / 2, 0, 0]);
    add(eye, new THREE.SphereGeometry(0.22, 16, 12), GLOW(0xb52626, 0.95), [0, 0, 0.22]);
    eye.position.set(0, 1.55, 0);
    eye.rotation.set(-0.08, 0.18, 0);
    g.add(eye);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.0, h: 2.48, c: 0x5c5f64 }];
  },

  // 74. 万尼亚舅舅·三姊妹·樱桃园：灰白粗陶小瓶插一枝樱花
  yingtaoyuan() {
    const g = new THREE.Group();
    vase(g, 0xd8dfe0, 2.05, 0.52);
    add(g, new THREE.CylinderGeometry(0.032, 0.046, 2.1, 8), WOOD(0x463532), [0.16, 2.2, 0], [0, 0, -0.32]);
    flower(g, 0xf7f1ee, 0xb34b54, [0.46, 2.96, 0.08], 0.62, 5);
    flower(g, 0xf4e8e6, 0xb34b54, [0.06, 2.66, -0.1], 0.52, 5);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.85, h: 3.1, c: 0xc8ccce }];
  },

  // 75. 推销员之死：暗褐胡桃木袖珍手提样品箱
  tuixiaoyuan() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(2.1, 1.25, 0.68), WOOD(0x4a342a), [0, 0.625, 0], [0, 0.22, 0]);
    add(g, new THREE.TorusGeometry(0.28, 0.055, 8, 20, Math.PI), IRON(0x282220), [0, 1.26, 0], [0, 0.22, 0]);
    add(g, new THREE.BoxGeometry(0.16, 0.14, 0.08), BRASS(), [-0.52, 1.05, 0.45], [0, 0.22, 0]);
    add(g, new THREE.BoxGeometry(0.16, 0.14, 0.08), BRASS(), [0.58, 1.05, 0.2], [0, 0.22, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.25, h: 1.6, c: 0x5c4234 }];
  },

  // 76. 等待戈多：极简枯枝小木桩与一顶圆礼帽
  geduo() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.14, 0.26, 1.85, 12), WOOD(0x4e463d), [-0.55, 0.925, -0.15], [0.06, 0, -0.08]);
    add(g, new THREE.CylinderGeometry(0.032, 0.06, 1.2, 8), WOOD(0x4e463d), [-0.25, 1.92, -0.12], [0, 0, -0.56]);
    add(g, new THREE.CylinderGeometry(0.025, 0.045, 0.85, 8), WOOD(0x4e463d), [-0.82, 1.68, -0.08], [0, 0, 0.62]);
    // bowler hat beside stump
    add(g, new THREE.CylinderGeometry(0.76, 0.8, 0.06, 26), IRON(0x282624), [0.68, 0.03, 0.35]);
    add(g, new THREE.SphereGeometry(0.48, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2), IRON(0x282624), [0.68, 0.06, 0.35], [0, 0, 0], [1, 1.08, 1]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.28, h: 2.38, c: 0x544b42 }];
  },

  // 77. 无名的裘德：灰石尖拱小石雕
  wuming() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.55, 0.32, 1.15), STONE(0x7c848a), [0, 0.16, 0]);
    add(g, new THREE.BoxGeometry(0.42, 1.5, 0.56), STONE(0x4a5864), [-0.46, 1.02, 0]);
    add(g, new THREE.BoxGeometry(0.42, 1.5, 0.56), STONE(0x4a5864), [0.46, 1.02, 0]);
    add(g, new THREE.ConeGeometry(0.28, 0.72, 4), STONE(0x4a5864), [-0.46, 2.13, 0], [0, Math.PI / 4, 0]);
    add(g, new THREE.ConeGeometry(0.28, 0.72, 4), STONE(0x4a5864), [0.46, 2.13, 0], [0, Math.PI / 4, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.0, h: 2.52, c: 0x5c6872 }];
  },

  // 78. 幻灭：暗铁方铅字块 + 折断的黄铜月桂弧环
  huanmie() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(0.76, 0.85, 0.76), IRON(0x363138), [-0.48, 0.425, 0.1], [0, 0.24, 0]);
    add(g, new THREE.TorusGeometry(0.82, 0.075, 10, 26, Math.PI * 0.82), BRASS(0xd4a955), [0.42, 0.09, 0.18], [Math.PI / 2, 0, 0.6]);
    add(g, new THREE.TorusGeometry(0.82, 0.075, 10, 26, Math.PI * 0.6), BRASS(0x9b7a38), [0.32, 0.09, -0.35], [Math.PI / 2, 0, 3.8]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.25, h: 0.9, c: 0x8f744c }];
  },

  // 79. 长日将尽：银灰釉圆托盘配素白小茶杯
  changri() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.28, 1.12, 0.1, 32), GLAZE(0xb4bac0), [0, 0.05, 0]);
    add(g, new THREE.TorusGeometry(1.26, 0.05, 8, 32), BRASS(0xc0c6cc), [0, 0.12, 0], [Math.PI / 2, 0, 0]);
    const c = cup(g, 0xede5d4, 0.96, 0.56);
    c.position.set(-0.22, 0.1, -0.1);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.32, h: 1.12, c: 0xb0b4b6 }];
  },

  // 80. 面纱：素青瓷小杯与斜倚磨砂薄玻璃屏片
  miansha() {
    const g = new THREE.Group();
    cup(g, 0xdfe6e4, 1.05, 0.64);
    const veil = add(g, new THREE.BoxGeometry(1.65, 1.9, 0.07), GLASS(0xf0ece2, 0.42), [0.22, 0.96, 0.62], [-0.14, 0.34, 0]);
    veil.rotation.order = 'YXZ';
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 1.96, c: 0x8ea6a8 }];
  },

  // 81. 纯真年代：雾金小菱框立座与素白铃兰花苞
  chunzhen() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.68, 0.76, 0.14, 24), STONE(0xe2dad0), [0, 0.07, 0]);
    add(g, new THREE.TorusGeometry(0.76, 0.045, 10, 4), BRASS(0xc6a35e), [0, 1.12, 0]);
    add(g, new THREE.SphereGeometry(0.22, 14, 12), CERAMIC(0xfaf6ee), [0, 0.92, 0.05], [0, 0, 0], [0.85, 1.25, 0.85]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.86, h: 1.94, c: 0xcab998 }];
  },

  // 82. 危险关系：两封交叉火漆小信笺 + 黄铜封缄印章
  weixian() {
    const g = new THREE.Group();
    const e1 = envelope(g, 0xefe4d0, 0xb22432, 2.2, 1.4);
    e1.rotation.y = -0.32;
    const e2 = envelope(g, 0xf6eedf, 0xb22432, 2.2, 1.4);
    e2.position.y = 0.09;
    e2.rotation.y = 0.28;
    add(g, new THREE.CylinderGeometry(0.26, 0.34, 0.72, 18), BRASS(0xc69d52), [1.12, 0.36, 0.48]);
    add(g, new THREE.SphereGeometry(0.28, 16, 12), WOOD(0x46222c), [1.12, 0.82, 0.48]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.45, h: 1.1, c: 0x9b5a52 }];
  },

  // 83. 米德尔马契：黄铜星纬圆盘镇纸 + 暖陶金小圆珠
  mide() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.12, 1.16, 0.14, 32), CERAMIC(0x283e36), [0, 0.07, 0]);
    add(g, new THREE.TorusGeometry(0.92, 0.032, 8, 32), BRASS(0xd4b678), [0, 0.16, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.TorusGeometry(0.48, 0.028, 8, 28), BRASS(0xd4b678), [0, 0.16, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.SphereGeometry(0.24, 16, 12), GLAZE(0xc98e4b), [0.42, 0.34, -0.18]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.18, h: 0.58, c: 0x5c7262 }];
  },

  // 84. 铁皮鼓：红白迷你小铁鼓 + 两根交叉细鼓槌
  tiepigu() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.06, 1.06, 0.92, 28), GLAZE(0xf2efe6), [0, 0.46, 0]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      add(g, new THREE.BoxGeometry(0.56, 0.88, 0.08), GLAZE(0xc42a2a), [Math.cos(a) * 1.04, 0.46, Math.sin(a) * 1.04], [0, -a + Math.PI / 2, 0.25]);
    }
    add(g, new THREE.TorusGeometry(1.07, 0.06, 8, 28), IRON(0x26282c), [0, 0.92, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.TorusGeometry(1.07, 0.06, 8, 28), IRON(0x26282c), [0, 0.05, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.CylinderGeometry(0.032, 0.032, 1.9, 8), WOOD(0x7c583a), [0, 0.98, 0], [Math.PI / 2, 0, 0.65]);
    add(g, new THREE.CylinderGeometry(0.032, 0.032, 1.9, 8), WOOD(0x7c583a), [0, 1.02, 0], [Math.PI / 2, 0, -0.65]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 1.12, c: 0xc24844 }];
  },

  // 85. 白痴：深蓝灰浅碟托一颗素白瓷圆球
  baichi() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.12, 0.9, 0.16, 28), STONE(0x3a4658), [0, 0.08, 0]);
    add(g, new THREE.SphereGeometry(0.76, 24, 20), GLAZE(0xf2eee6), [0, 0.88, 0]);
    add(g, new THREE.TorusGeometry(0.78, 0.028, 8, 28), BRASS(0xcfa862), [0, 0.88, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.12, h: 1.68, c: 0xbac0c8 }];
  },

  // 86. 香水：晶莹透明玻璃小香精瓶
  xiangshui() {
    const g = new THREE.Group();
    const pts = [[0, 0], [0.56, 0], [0.84, 0.36], [0.82, 1.05], [0.34, 1.48], [0.22, 1.85], [0.28, 2.02], [0.22, 2.02]];
    add(g, lathe(pts, 28), GLASS(0xe4eeef, 0.38));
    add(g, new THREE.CylinderGeometry(0.68, 0.56, 0.62, 22), M(0xd89c4e, { rough: 0.22, gloss: 0.85, opacity: 0.72 }), [0, 0.42, 0]);
    add(g, new THREE.SphereGeometry(0.24, 16, 12), BRASS(0xd8ad62), [0, 2.24, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.9, h: 2.48, c: 0xc89a56 }];
  },

  // 87. 血色子午线：赤褐火山石底座与暗铜立弧子午仪
  xuese() {
    const g = new THREE.Group();
    pebble(g, 0x4c2420, 1.02, 0.34, 0.82, [0, 0.28, 0], [0, 0.35, 0]);
    add(g, new THREE.TorusGeometry(0.95, 0.055, 10, 32), BRASS(0xb8683c), [0, 1.48, 0], [0, 0.32, 0]);
    add(g, new THREE.CylinderGeometry(0.032, 0.032, 1.9, 8), IRON(0x3a1512), [0, 1.48, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.08, h: 2.48, c: 0x8e3a28 }];
  },

  // 88. 黑暗的心：深炭木块托墨绿河石与独木小舟
  heian() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(2.2, 0.22, 1.4), WOOD(0x22201e), [0, 0.11, 0], [0, 0.2, 0]);
    pebble(g, 0x2a3428, 0.56, 0.38, 0.44, [-0.52, 0.5, -0.15]);
    add(g, new THREE.SphereGeometry(0.32, 14, 10), WOOD(0x6e543a), [0.38, 0.36, 0.18], [0, 0.55, 0], [2.4, 0.36, 0.65]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.32, h: 0.88, c: 0x3b352c }];
  },

  // 89. 鼠疫：冷灰方石城墙块与斜贴暗赭封条
  shuyi() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.75, 1.55, 0.72), STONE(0x6e6c66), [0, 0.775, 0], [0, 0.18, 0]);
    add(g, new THREE.BoxGeometry(0.76, 1.18, 0.16), IRON(0x282622), [0, 0.59, 0.32], [0, 0.18, 0]);
    add(g, new THREE.BoxGeometry(1.25, 0.12, 0.06), CERAMIC(0x9e442a), [0, 0.68, 0.42], [0, 0.18, 0.48]);
    add(g, new THREE.BoxGeometry(1.25, 0.12, 0.06), CERAMIC(0x9e442a), [0, 0.68, 0.42], [0, 0.18, -0.48]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 1.6, c: 0x726a62 }];
  },

  // 90. 草叶集：素白粗陶浅碟与三片青绿舒展草叶
  caoyeji() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1.02, 0.76, 0.24, 26), CERAMIC(0xebe5d8), [0, 0.12, 0]);
    add(g, new THREE.SphereGeometry(0.18, 12, 8), CERAMIC(0x26533a), [0, 1.25, 0], [0, 0, -0.18], [0.45, 5.2, 0.18]);
    add(g, new THREE.SphereGeometry(0.16, 12, 8), CERAMIC(0x7d9b4a), [-0.36, 1.05, 0.12], [0.08, 0.2, 0.36], [0.42, 4.4, 0.18]);
    add(g, new THREE.SphereGeometry(0.16, 12, 8), CERAMIC(0x3a6e4c), [0.38, 1.12, -0.1], [-0.06, -0.2, -0.4], [0.42, 4.6, 0.18]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 2.25, c: 0x5c7c52 }];
  },

  // 91. 恶之花·巴黎的忧郁：墨黑釉细茎小瓶插暗紫红花朵
  ezhihua() {
    const g = new THREE.Group();
    vase(g, 0x261e2b, 2.05, 0.48);
    add(g, new THREE.CylinderGeometry(0.025, 0.032, 1.25, 8), IRON(0x3e3246), [0.04, 2.35, 0], [0, 0, -0.12]);
    flower(g, 0x8a2444, 0xc89d56, [0.12, 2.98, 0.02], 0.78, 6);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.72, h: 3.16, c: 0x622a44 }];
  },

  // 92. 失乐园：暗石底座托朱红哑光禁果与斜倚金羽
  shileyuan() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.75, 0.2, 1.4), STONE(0x282428), [0, 0.1, 0]);
    const apPts = [[0, 0.08], [0.34, 0], [0.64, 0.28], [0.68, 0.68], [0.42, 1.02], [0.12, 0.94], [0, 0.9]];
    const ap = add(g, lathe(apPts, 24), CERAMIC(0xa82824), [-0.24, 0.2, 0]);
    ap.rotation.z = 0.08;
    add(g, new THREE.CylinderGeometry(0.025, 0.035, 0.34, 8), WOOD(0x4a311f), [-0.24, 1.2, 0], [0, 0, -0.16]);
    add(g, new THREE.SphereGeometry(0.26, 12, 8), BRASS(0xd4af5a), [0.62, 0.24, 0.28], [0, -0.45, 0.2], [2.4, 0.16, 0.52]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 1.38, c: 0x8e3a2c }];
  },

  // 93. 魔山：白瓷三角雪峰镇纸与透明细温度计
  moshan() {
    const g = new THREE.Group();
    add(g, new THREE.ConeGeometry(0.95, 1.85, 4), CERAMIC(0xeef2f5), [-0.25, 0.925, -0.1], [0, Math.PI / 4, 0]);
    add(g, new THREE.ConeGeometry(0.62, 1.2, 4), CERAMIC(0x4d6272), [0.52, 0.6, 0.15], [0, 0.4, 0]);
    add(g, new THREE.CylinderGeometry(0.075, 0.075, 2.25, 14), GLASS(0xdde8ec, 0.45), [0.15, 0.09, 0.85], [0, 0, Math.PI / 2]);
    add(g, new THREE.SphereGeometry(0.11, 12, 10), GLAZE(0xb83838), [-0.95, 0.09, 0.85]);
    return [{ g, side: -1, x: -9.3, z: 0.7, r: 1.28, h: 1.88, c: 0xc2ccd2 }];
  },

  // 94. 摩诃婆罗多：深木小底座上的黄铜镂空战车法轮
  mohe() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.75, 0.22, 0.82), WOOD(0x4a2a20), [0, 0.11, 0]);
    const w = new THREE.Group();
    add(w, new THREE.TorusGeometry(0.92, 0.085, 10, 32), BRASS(0xdba84d), [0, 0, 0]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      add(w, new THREE.CylinderGeometry(0.032, 0.032, 1.82, 8), BRASS(0xdba84d), [0, 0, 0], [0, 0, a]);
    }
    add(w, new THREE.CylinderGeometry(0.22, 0.22, 0.18, 18), GLAZE(0x9e3c24), [0, 0, 0], [Math.PI / 2, 0, 0]);
    w.position.set(0, 1.18, 0);
    w.rotation.y = 0.24;
    g.add(w);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 2.2, c: 0xba8b42 }];
  },

  // 95. 神曲：三层同心金属环（暗铁、青铜、亮金）
  shenqu() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.76, 0.84, 0.18, 24), IRON(0x282224), [0, 0.09, 0]);
    add(g, new THREE.TorusGeometry(1.02, 0.065, 12, 36), IRON(0x9e2b25), [0, 1.24, 0], [0.1, 0.22, 0]);
    add(g, new THREE.TorusGeometry(0.72, 0.058, 12, 32), M(0x4a666e, { rough: 0.36, gloss: 0.8, metal: 0.9 }), [0, 1.24, 0], [-0.25, -0.35, 0]);
    add(g, new THREE.TorusGeometry(0.42, 0.052, 12, 28), BRASS(0xe6ba5e), [0, 1.24, 0], [0.3, 0.55, 0]);
    add(g, new THREE.SphereGeometry(0.11, 12, 10), GLOW(0xf7dc92, 0.95), [0, 1.24, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 2.34, c: 0xb68b52 }];
  },

  // 96. 奥德赛：极简陶土小双耳瓶
  aodesai() {
    const g = new THREE.Group();
    const pts = [
      [0, 0], [0.38, 0], [0.28, 0.28], [0.68, 0.85], [0.76, 1.38],
      [0.54, 1.82], [0.26, 2.02], [0.24, 2.48], [0.42, 2.66], [0.34, 2.68],
    ];
    add(g, lathe(pts, 28), CERAMIC(0xc46c42));
    add(g, new THREE.TorusGeometry(0.76, 0.045, 8, 28), IRON(0x221c18), [0, 1.36, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.TorusGeometry(0.32, 0.06, 10, 20, Math.PI * 1.18), CERAMIC(0xc46c42), [-0.56, 1.82, 0], [0, 0, Math.PI * 0.44]);
    add(g, new THREE.TorusGeometry(0.32, 0.06, 10, 20, Math.PI * 1.18), CERAMIC(0xc46c42), [0.56, 1.82, 0], [0, 0, -Math.PI * 0.62]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.0, h: 2.7, c: 0xb86842 }];
  },
  // Kiro claude-sonnet-5.6 设计：6 本待上线扫描书摆件
  maikebai() {
    const g = new THREE.Group();
    pebble(g, 0x2b2e32, 0.8, 0.2, 0.65, [0, 0.2, 0], [0, 0.4, 0]);
    add(g, new THREE.ConeGeometry(0.14, 0.95, 4), IRON(0xbfb8a8), [0, 0.82, 0], [Math.PI, 0, 0], [1, 1, 0.35]);
    add(g, new THREE.BoxGeometry(0.55, 0.07, 0.11), BRASS(0xa68a4b), [0, 1.33, 0]);
    add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.32, 12), IRON(0x3a2a26), [0, 1.52, 0]);
    add(g, new THREE.SphereGeometry(0.09, 16, 12), BRASS(0xa68a4b), [0, 1.73, 0]);
    add(g, new THREE.TorusGeometry(0.3, 0.05, 8, 32), BRASS(0xa68a4b), [0.65, 0.06, 0.4], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      add(g, new THREE.ConeGeometry(0.07, 0.24, 4), BRASS(0xa68a4b), [0.65 + Math.cos(a) * 0.3, 0.2, 0.4 + Math.sin(a) * 0.3]);
    }
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 1.8, c: 0xa68a4b }];
  },
  huangtang() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.3, 0.36, 0.08, 32), IRON(0x1c2430), [-0.45, 0.04, 0]);
    add(g, new THREE.CylinderGeometry(0.035, 0.045, 1.55, 12), IRON(0x1c2430), [-0.45, 0.85, 0]);
    add(g, new THREE.SphereGeometry(0.13, 24, 16), GLOW(0xf0b85a, 0.95), [-0.45, 1.68, 0]);
    add(g, new THREE.ConeGeometry(0.2, 0.12, 24), IRON(0x1c2430), [-0.45, 1.84, 0]);
    add(g, new THREE.TorusGeometry(0.48, 0.035, 12, 64), GLAZE(0x6f9a87), [0.35, 0.52, 0]);
    add(g, new THREE.TorusGeometry(0.3, 0.025, 12, 48), GLAZE(0xa9bf9b), [0.35, 0.52, 0]);
    add(g, new THREE.OctahedronGeometry(0.11), GLOW(0xf4efd6, 0.9), [0.35, 0.52, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 1.9, c: 0x6f9a87 }];
  },
  yingwang() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1, 1.08, 0.1, 48), STONE(0xd9c7a0), [0, 0.05, 0]);
    add(g, new THREE.ConeGeometry(0.38, 1.15, 32), CERAMIC(0xede1c4), [-0.1, 0.45, 0], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 4; i++) {
      add(g, new THREE.TorusGeometry(0.34 - i * 0.07, 0.025, 8, 32), CERAMIC(0xc9ad83), [-0.05 - i * 0.19, 0.45, 0], [0, Math.PI / 2, 0]);
    }
    add(g, new THREE.SphereGeometry(0.37, 32, 16), CERAMIC(0xede1c4), [0.45, 0.45, 0], [0, 0, 0], [0.55, 1, 1]);
    add(g, new THREE.TorusGeometry(0.25, 0.03, 10, 40, Math.PI * 1.7), IRON(0x26332b), [0.45, 0.13, 0.65], [-Math.PI / 2, 0, 0.5]);
    add(g, new THREE.CircleGeometry(0.22, 32, 0.4, Math.PI * 1.6), GLASS(0xbfd8d6, 0.45), [0.45, 0.13, 0.65], [-Math.PI / 2, 0, 0.5]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 0.9, c: 0xc4542d }];
  },
  aoboluo() {
    const g = new THREE.Group();
    add(g, new THREE.SphereGeometry(0.7, 32, 20), PAPER(0x7a4e32), [-0.25, 0.22, 0], [0, 0, 0], [1.2, 0.32, 0.85]);
    add(g, new THREE.SphereGeometry(0.45, 32, 20), PAPER(0xc9a878), [-0.45, 0.55, -0.1], [0, 0, 0.2], [1.1, 0.45, 0.9]);
    add(g, new THREE.CylinderGeometry(0.17, 0.22, 0.12, 24), BRASS(0x9a7440), [0.68, 0.06, 0.15]);
    add(g, new THREE.SphereGeometry(0.3, 32, 20), BRASS(0x9a7440), [0.68, 0.5, 0.15], [0, 0, 0], [1, 1.3, 1]);
    add(g, new THREE.CylinderGeometry(0.11, 0.17, 0.2, 24), BRASS(0x9a7440), [0.68, 0.98, 0.15]);
    add(g, new THREE.SphereGeometry(0.07, 16, 12), WOOD(0x5c3822), [0.68, 1.14, 0.15]);
    for (const s of [-1, 1]) add(g, new THREE.TorusGeometry(0.11, 0.025, 8, 24), BRASS(0x9a7440), [0.68 + s * 0.34, 0.58, 0.15]);
    add(g, new THREE.CylinderGeometry(0.025, 0.035, 0.25, 10), BRASS(0x9a7440), [0.68, 0.32, 0.47], [Math.PI / 2, 0, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 1.2, c: 0x9a7440 }];
  },
  dugongbu() {
    const g = new THREE.Group();
    add(g, new THREE.SphereGeometry(0.8, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), WOOD(0x3b312a), [0.1, 0.3, 0.45], [0, 0, 0], [1.15, 0.36, 0.36]);
    add(g, new THREE.CylinderGeometry(0.79, 0.79, 0.02, 32), WOOD(0x6b5a48), [0.1, 0.3, 0.45], [0, 0, 0], [1.15, 1, 0.36]);
    add(g, new THREE.CylinderGeometry(0.24, 0.24, 0.5, 24, 1, false, 0, Math.PI), PAPER(0x4c5752), [0.1, 0.31, 0.45], [0, 0, Math.PI / 2]);
    pebble(g, 0x7e877f, 0.6, 0.35, 0.4, [-0.35, 0.3, -0.35], [0, 0.3, 0]);
    add(g, new THREE.BoxGeometry(0.42, 0.32, 0.34), WOOD(0x8a7458), [-0.35, 0.76, -0.3]);
    add(g, new THREE.ConeGeometry(0.42, 0.3, 4), PAPER(0x2c3330), [-0.35, 1.07, -0.3], [0, Math.PI / 4, 0]);
    add(g, new THREE.BoxGeometry(0.11, 0.12, 0.02), GLOW(0xf0b85a, 0.95), [-0.35, 0.77, -0.12]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 1.3, c: 0x6f7972 }];
  },
  hafeizi() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(1, 1, 0.07, 8), BRASS(0xc9a45c), [0, 0.035, 0]);
    add(g, new THREE.SphereGeometry(0.34, 32, 20), GLAZE(0x3f8f8c), [-0.35, 0.4, 0], [0, 0, 0], [1, 1.1, 1]);
    add(g, new THREE.CylinderGeometry(0.07, 0.13, 0.75, 24), GLAZE(0x3f8f8c), [-0.35, 1.08, 0]);
    add(g, new THREE.TorusGeometry(0.085, 0.025, 8, 32), BRASS(0xc9a45c), [-0.35, 1.46, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.SphereGeometry(0.3, 32, 20), GLAZE(0xb23a48), [0.4, 0.36, 0.2]);
    add(g, new THREE.CylinderGeometry(0.12, 0.07, 0.13, 6, 1, true), GLAZE(0x8f2c39), [0.4, 0.69, 0.2]);
    add(g, new THREE.SphereGeometry(0.13, 24, 16), CERAMIC(0xe8d8a8), [-0.35, 1.62, 0], [0, 0, 0], [1.4, 0.9, 0.85]);
    add(g, new THREE.SphereGeometry(0.08, 20, 14), CERAMIC(0xe8d8a8), [-0.19, 1.73, 0]);
    add(g, new THREE.ConeGeometry(0.025, 0.09, 8), BRASS(0xc9a45c), [-0.08, 1.73, 0], [0, 0, -Math.PI / 2]);
    add(g, new THREE.ConeGeometry(0.06, 0.3, 8), CERAMIC(0xbfa97a), [-0.6, 1.64, 0], [0, 0, Math.PI / 2 + 0.2]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 1.85, c: 0x3f8f8c }];
  },

  // ------------------------------------------------------------------ 第 5 批 20 本极简书桌摆件
  // 维特根斯坦的侄子：两座隔廊相望的疗养院几何方柱（白肺病楼与微倾灰精神病楼）配折叠旧报
  weitegen() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(2.15, 0.14, 1.15), STONE(0x6e7478), [0, 0.07, 0]);
    add(g, new THREE.BoxGeometry(0.56, 1.48, 0.56), CERAMIC(0xedebe4), [-0.54, 0.88, -0.06]);
    add(g, new THREE.BoxGeometry(0.56, 1.48, 0.56), STONE(0x3a3f44), [0.54, 0.88, -0.06], [0, 0.1, -0.06]);
    add(g, new THREE.BoxGeometry(0.22, 0.34, 0.04), GLAZE(0x8e3b33), [0.64, 0.96, 0.23], [0, 0.1, -0.06]);
    add(g, new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), BRASS(0xb89652), [0, 0.88, -0.06], [0, 0, Math.PI / 2]);
    add(g, new THREE.BoxGeometry(0.86, 0.06, 0.52), PAPER(0xe6dfd0), [-0.08, 0.17, 0.42], [0, 0.22, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 1.66, c: 0x6e7478 }];
  },

  // 约翰·克利斯朵夫：胡桃木黄铜节拍器与一卷乐谱纸
  kelisi() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.18, 0.58, 2.05, 4), WOOD(0x4c3424), [-0.15, 1.025, -0.05], [0, Math.PI / 4, 0]);
    add(g, new THREE.BoxGeometry(0.24, 1.45, 0.06), BRASS(0xd8a84e), [-0.15, 0.96, 0.27]);
    add(g, new THREE.CylinderGeometry(0.02, 0.02, 1.55, 8), IRON(0x1d2c3a), [-0.08, 1.05, 0.32], [0, 0, -0.18]);
    add(g, new THREE.BoxGeometry(0.16, 0.14, 0.08), BRASS(0xd8a84e), [0.02, 1.38, 0.33], [0, 0, -0.18]);
    add(g, new THREE.CylinderGeometry(0.16, 0.16, 1.45, 16), PAPER(0xf0e8d5), [0.68, 0.16, 0.36], [Math.PI / 2, 0, -0.35]);
    add(g, new THREE.TorusGeometry(0.165, 0.02, 8, 20), GLAZE(0x3e6275), [0.68, 0.16, 0.36], [0, -0.35, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 2.08, c: 0xd8a84e }];
  },

  // 玻璃球游戏：三颗透明悬浮感玻璃珠托在素陶浅盘上
  boliqiu() {
    const g = new THREE.Group();
    const dishPts = [[0, 0], [0.68, 0], [1.06, 0.2], [1.08, 0.28], [0.98, 0.28], [0.66, 0.1], [0, 0.08]];
    add(g, lathe(dishPts, 32), CERAMIC(0xebe7dc));
    add(g, new THREE.CylinderGeometry(0.018, 0.018, 1.15, 8), BRASS(0xc49b4e), [0, 0.66, 0]);
    add(g, new THREE.CylinderGeometry(0.016, 0.016, 0.78, 8), BRASS(0xc49b4e), [-0.46, 0.48, 0.24]);
    add(g, new THREE.CylinderGeometry(0.016, 0.016, 0.92, 8), BRASS(0xc49b4e), [0.48, 0.55, -0.18]);
    add(g, new THREE.SphereGeometry(0.32, 24, 18), GLASS(0x9ac6be, 0.52), [0, 1.48, 0]);
    add(g, new THREE.SphereGeometry(0.24, 22, 16), GLASS(0x6f8ea6, 0.52), [-0.46, 1.06, 0.24]);
    add(g, new THREE.SphereGeometry(0.26, 22, 16), GLASS(0xe8c47a, 0.54), [0.48, 1.2, -0.18]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 1.82, c: 0x7ba39c }];
  },

  // 昨日的世界：微倾古铜怀表与一页折角维也纳旧笺
  zuori() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.65, 0.12, 1.25), WOOD(0x3a2b2e), [0, 0.06, 0]);
    const w = new THREE.Group();
    add(w, new THREE.CylinderGeometry(0.68, 0.68, 0.22, 32), BRASS(0xd4ad62), [0, 0, 0], [Math.PI / 2, 0, 0]);
    add(w, new THREE.CylinderGeometry(0.56, 0.56, 0.24, 28), PAPER(0xede4d0), [0, 0, 0.01], [Math.PI / 2, 0, 0]);
    add(w, new THREE.BoxGeometry(0.04, 0.36, 0.04), IRON(0x2b2528), [0, 0.14, 0.14]);
    add(w, new THREE.BoxGeometry(0.035, 0.26, 0.04), IRON(0x2b2528), [-0.1, 0.04, 0.14], [0, 0, 1.15]);
    add(w, new THREE.TorusGeometry(0.14, 0.03, 8, 20), BRASS(0xd4ad62), [0, 0.78, 0]);
    w.position.set(-0.18, 0.84, -0.08);
    w.rotation.set(-0.24, 0.28, 0);
    g.add(w);
    add(g, new THREE.BoxGeometry(0.82, 0.04, 0.58), PAPER(0xede4d0), [0.46, 0.14, 0.36], [0, -0.3, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 1.72, c: 0xd4ad62 }];
  },

  // 日瓦戈医生：霜玻璃灯罩内一枝燃着的白蜡烛
  riwage() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.76, 0.84, 0.16, 28), IRON(0x1b2834), [0, 0.08, 0]);
    add(g, new THREE.CylinderGeometry(0.66, 0.66, 2.05, 28, 1, true), GLASS(0xe4edf2, 0.38), [0, 1.18, 0]);
    add(g, new THREE.TorusGeometry(0.66, 0.035, 8, 28), IRON(0x1b2834), [0, 2.2, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.CylinderGeometry(0.18, 0.2, 1.18, 20), CERAMIC(0xf2ece0), [0, 0.75, 0]);
    add(g, new THREE.SphereGeometry(0.12, 14, 10), GLOW(0xf0b24a, 0.96), [0, 1.5, 0], [0, 0, 0], [0.75, 1.55, 0.75]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.92, h: 2.25, c: 0xe8a848 }];
  },

  // 拉德茨基进行曲：黑金漆底座上的极简铜军号与绯红勋章
  ladeciji() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(2.15, 0.2, 0.88), IRON(0x1c1a18), [0, 0.1, 0]);
    add(g, new THREE.BoxGeometry(2.16, 0.05, 0.89), BRASS(0xc99838), [0, 0.12, 0]);
    const buglePts = [[0.05, 0], [0.06, 0.75], [0.12, 1.28], [0.28, 1.65], [0.46, 1.88], [0.42, 1.88], [0.1, 1.32]];
    add(g, lathe(buglePts, 24), BRASS(0xc99838), [-0.88, 0.52, -0.05], [0, 0, -Math.PI / 2]);
    add(g, new THREE.TorusGeometry(0.24, 0.035, 8, 24), BRASS(0xc99838), [-0.12, 0.42, -0.05], [0, 0, 0]);
    add(g, new THREE.CylinderGeometry(0.26, 0.26, 0.08, 24), GLAZE(0x98322e), [0.52, 0.24, 0.22]);
    add(g, new THREE.CylinderGeometry(0.11, 0.11, 0.1, 18), BRASS(0xc99838), [0.52, 0.25, 0.22]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.18, h: 1.02, c: 0xc99838 }];
  },

  // 死魂灵：深木槽立置铁木三驾马车车轮与红漆名册本
  sihunling() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.5, 0.18, 0.56), WOOD(0x523926), [-0.28, 0.09, -0.12]);
    const wh = new THREE.Group();
    add(wh, new THREE.TorusGeometry(0.86, 0.075, 10, 32), IRON(0x262220), [0, 0, 0]);
    add(wh, new THREE.CylinderGeometry(0.16, 0.16, 0.2, 18), WOOD(0x6e4d32), [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) {
      add(wh, new THREE.CylinderGeometry(0.026, 0.026, 1.66, 8), WOOD(0x6e4d32), [0, 0, 0], [0, 0, (i / 6) * Math.PI]);
    }
    wh.position.set(-0.28, 1.04, -0.12);
    wh.rotation.y = 0.22;
    g.add(wh);
    add(g, new THREE.BoxGeometry(0.92, 0.16, 1.18), PAPER(0xd5cbb8), [0.56, 0.08, 0.34], [0, -0.25, 0]);
    add(g, new THREE.CylinderGeometry(0.14, 0.15, 0.05, 16), GLAZE(0x9c3428), [0.58, 0.18, 0.38]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.2, h: 1.98, c: 0x8f6a43 }];
  },

  // 悲惨世界：银质双枝烛台（米里哀主教的救赎微光）
  beican() {
    const g = new THREE.Group();
    const silver = M(0xd9dee2, { rough: 0.26, gloss: 0.95, metal: 0.96 });
    const basePts = [[0, 0], [0.58, 0], [0.52, 0.14], [0.16, 0.34], [0.1, 1.25], [0.14, 1.38], [0, 1.38]];
    add(g, lathe(basePts, 24), silver);
    add(g, new THREE.TorusGeometry(0.62, 0.042, 10, 28, Math.PI), silver, [0, 1.56, 0], [0, 0, Math.PI]);
    for (const s of [-1, 1]) {
      add(g, new THREE.CylinderGeometry(0.22, 0.12, 0.14, 18), silver, [s * 0.62, 1.6, 0]);
      add(g, new THREE.CylinderGeometry(0.095, 0.105, 0.88, 16), CERAMIC(0xf2ece0), [s * 0.62, 2.08, 0]);
      add(g, new THREE.SphereGeometry(0.09, 12, 10), GLOW(0xffc966, 0.96), [s * 0.62, 2.66, 0], [0, 0, 0], [0.75, 1.5, 0.75]);
    }
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.95, h: 2.82, c: 0xd9dee2 }];
  },

  // 静静的顿河：深灰河石浅盆中嵌银青釉河带，盆沿斜倚细金麦穗
  dunhe() {
    const g = new THREE.Group();
    const basinPts = [[0, 0], [0.82, 0], [1.14, 0.24], [1.12, 0.42], [1.02, 0.42], [0.84, 0.16], [0, 0.14]];
    add(g, lathe(basinPts, 32), STONE(0x263136));
    add(g, new THREE.CylinderGeometry(0.94, 0.94, 0.05, 28), GLAZE(0x7ca0a8), [0, 0.2, 0]);
    pebble(g, 0x3b484e, 0.28, 0.16, 0.22, [-0.36, 0.28, -0.18], [0, 0.4, 0]);
    add(g, new THREE.CylinderGeometry(0.022, 0.028, 1.72, 8), BRASS(0xd8b86a), [0.18, 0.48, 0.24], [0, -0.35, 1.32]);
    for (let i = 0; i < 4; i++) {
      add(g, new THREE.SphereGeometry(0.08, 10, 8), BRASS(0xe2c478), [0.58 + i * 0.12, 0.58 + i * 0.03, 0.1 - i * 0.04], [0, 0, 0.4], [1.6, 0.65, 0.65]);
    }
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.18, h: 0.8, c: 0x7ca0a8 }];
  },

  // 布登勃洛克一家：汉萨红砖阶梯山墙宅邸微雕与铜质家族印章
  budeng() {
    const g = new THREE.Group();
    const brick = CERAMIC(0x7c3a32);
    add(g, new THREE.BoxGeometry(1.36, 1.15, 0.76), brick, [-0.2, 0.575, -0.08]);
    add(g, new THREE.BoxGeometry(1.04, 0.34, 0.74), brick, [-0.2, 1.32, -0.08]);
    add(g, new THREE.BoxGeometry(0.7, 0.32, 0.72), brick, [-0.2, 1.65, -0.08]);
    add(g, new THREE.BoxGeometry(0.36, 0.28, 0.7), brick, [-0.2, 1.95, -0.08]);
    add(g, new THREE.BoxGeometry(0.18, 0.24, 0.05), GLOW(0xd8ad56, 0.85), [-0.2, 1.34, 0.31]);
    add(g, new THREE.BoxGeometry(0.24, 0.38, 0.05), IRON(0x232629), [-0.2, 0.19, 0.31]);
    add(g, new THREE.CylinderGeometry(0.2, 0.24, 0.14, 20), BRASS(0xcca252), [0.76, 0.07, 0.36]);
    add(g, new THREE.CylinderGeometry(0.08, 0.12, 0.56, 16), WOOD(0x462d24), [0.76, 0.42, 0.36]);
    add(g, new THREE.SphereGeometry(0.12, 14, 12), WOOD(0x462d24), [0.76, 0.74, 0.36]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.1, h: 2.12, c: 0x7c3a32 }];
  },

  // 使女的故事：朱红斗篷配白翼帽极简雕塑
  shinv() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.28, 0.76, 1.95, 28), CERAMIC(0xa82024), [0, 0.975, 0]);
    add(g, new THREE.SphereGeometry(0.26, 20, 16), STONE(0x1e1b1c), [0, 2.2, 0.02]);
    add(g, new THREE.CylinderGeometry(0.42, 0.46, 0.62, 24, 1, true, -Math.PI * 0.78, Math.PI * 1.56), CERAMIC(0xfaf8f4), [0, 2.26, 0.06], [0.16, Math.PI, 0]);
    add(g, new THREE.SphereGeometry(0.42, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48), CERAMIC(0xfaf8f4), [0, 2.34, -0.02]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.86, h: 2.78, c: 0xa82024 }];
  },

  // 族长的秋天：风化石座上斜置的暗金勋绶奖章与干枯杏仁叶
  zuzhang() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.72, 0.36, 1.24), STONE(0x3a4842), [0, 0.18, 0]);
    add(g, new THREE.BoxGeometry(1.48, 0.08, 1.02), STONE(0x28342e), [0, 0.4, 0]);
    const med = new THREE.Group();
    add(med, new THREE.BoxGeometry(0.56, 0.06, 0.44), CERAMIC(0x9e4738), [0, 0, -0.26]);
    add(med, new THREE.CylinderGeometry(0.36, 0.36, 0.09, 24), BRASS(0xc99d44), [0, 0.02, 0.18]);
    add(med, new THREE.TorusGeometry(0.24, 0.03, 8, 20), BRASS(0xe2be6c), [0, 0.07, 0.18], [Math.PI / 2, 0, 0]);
    med.position.set(-0.22, 0.47, 0.06);
    med.rotation.y = -0.32;
    g.add(med);
    add(g, new THREE.SphereGeometry(0.24, 12, 8), CERAMIC(0x9a6d3e), [0.56, 0.48, 0.14], [0, 0.45, 0.14], [1.9, 0.16, 0.85]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.12, h: 0.72, c: 0xc99d44 }];
  },

  // 第二十二条军规：木柄军务公章与黄铜闭合悖论环
  ershier() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.9, 0.12, 1.15), STONE(0x404a3e), [0, 0.06, 0]);
    add(g, new THREE.BoxGeometry(0.76, 0.22, 0.48), WOOD(0x5c3f2a), [-0.46, 0.23, 0.12], [0, 0.24, 0]);
    add(g, new THREE.CylinderGeometry(0.11, 0.15, 0.72, 16), WOOD(0x5c3f2a), [-0.46, 0.68, 0.12]);
    add(g, new THREE.SphereGeometry(0.17, 16, 12), WOOD(0x5c3f2a), [-0.46, 1.08, 0.12]);
    add(g, new THREE.TorusGeometry(0.46, 0.065, 12, 32), BRASS(0xc8a052), [0.44, 0.64, -0.06], [0.22, -0.35, 0]);
    add(g, new THREE.TorusGeometry(0.46, 0.052, 10, 32), GLAZE(0xb82d26), [0.44, 0.64, -0.06], [-0.28, 0.45, 0.6]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 1.32, c: 0xb82d26 }];
  },

  // 大师和玛格丽特：黑猫贝希摩斯极简雕塑与金柄细手杖
  dashi() {
    const g = new THREE.Group();
    const cat = GLAZE(0x1b1922);
    add(g, new THREE.CylinderGeometry(0.32, 0.46, 1.24, 24), cat, [-0.22, 0.62, 0]);
    add(g, new THREE.SphereGeometry(0.34, 22, 18), cat, [-0.22, 1.42, 0.04]);
    add(g, new THREE.ConeGeometry(0.12, 0.28, 4), cat, [-0.4, 1.72, 0.04], [0, 0.3, 0.18]);
    add(g, new THREE.ConeGeometry(0.12, 0.28, 4), cat, [-0.04, 1.72, 0.04], [0, -0.3, -0.18]);
    add(g, new THREE.SphereGeometry(0.048, 10, 8), GLOW(0xe8a83e, 0.98), [-0.33, 1.46, 0.34]);
    add(g, new THREE.SphereGeometry(0.048, 10, 8), GLOW(0xe8a83e, 0.98), [-0.11, 1.46, 0.34]);
    add(g, new THREE.TorusGeometry(0.32, 0.055, 8, 24, Math.PI * 1.15), cat, [0.26, 0.34, -0.14], [0, 0.35, -0.4]);
    // golden-knobbed walking cane
    const cane = new THREE.Group();
    add(cane, new THREE.CylinderGeometry(0.032, 0.042, 2.35, 10), WOOD(0x281e1a), [0, 0, 0]);
    add(cane, new THREE.SphereGeometry(0.12, 16, 12), BRASS(0xd99e3e), [0, 1.22, 0]);
    cane.position.set(0.54, 1.14, 0.12);
    cane.rotation.set(0.08, 0, -0.26);
    g.add(cane);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 2.35, c: 0xd99e3e }];
  },

  // 正午的黑暗：黑曜石日食圆盘立于正午铜环内，前放一副细框夹鼻眼镜
  zhengwu() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.65, 0.16, 0.95), STONE(0xd8d2c6), [0, 0.08, 0]);
    add(g, new THREE.TorusGeometry(0.76, 0.055, 12, 36), BRASS(0x9a3426), [0, 1.02, -0.12]);
    add(g, new THREE.CylinderGeometry(0.66, 0.66, 0.14, 32), IRON(0x171718), [0, 1.02, -0.12], [Math.PI / 2, 0, 0]);
    // pince-nez spectacles resting in front
    add(g, new THREE.TorusGeometry(0.18, 0.022, 8, 24), IRON(0x222224), [-0.22, 0.18, 0.32], [Math.PI / 2, 0, 0]);
    add(g, new THREE.TorusGeometry(0.18, 0.022, 8, 24), IRON(0x222224), [0.22, 0.18, 0.32], [Math.PI / 2, 0, 0]);
    add(g, new THREE.TorusGeometry(0.08, 0.018, 8, 16, Math.PI), IRON(0x222224), [0, 0.18, 0.3], [Math.PI / 2, 0, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.0, h: 1.85, c: 0x9a3426 }];
  },

  // 动物农场：木栅栏立柱与七戒律小黑板铭牌
  dongwu() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.85, 0.12, 0.78), WOOD(0x4f3e30), [0, 0.06, 0]);
    add(g, new THREE.BoxGeometry(0.14, 1.48, 0.14), WOOD(0x6c523c), [-0.66, 0.8, -0.05]);
    add(g, new THREE.BoxGeometry(0.14, 1.48, 0.14), WOOD(0x6c523c), [0.66, 0.8, -0.05]);
    add(g, new THREE.BoxGeometry(1.62, 0.1, 0.06), WOOD(0x7c6048), [0, 0.56, -0.05]);
    add(g, new THREE.BoxGeometry(1.62, 0.1, 0.06), WOOD(0x7c6048), [0, 1.18, -0.05]);
    add(g, new THREE.BoxGeometry(0.98, 0.84, 0.08), IRON(0x1c1f1d), [0, 0.92, 0.04]);
    add(g, new THREE.BoxGeometry(0.68, 0.04, 0.02), PAPER(0xefe8d8), [0, 1.12, 0.09]);
    add(g, new THREE.BoxGeometry(0.54, 0.04, 0.02), PAPER(0xefe8d8), [-0.07, 0.98, 0.09]);
    add(g, new THREE.BoxGeometry(0.76, 0.07, 0.02), PAPER(0xefe8d8), [0, 0.72, 0.09]);
    add(g, new THREE.BoxGeometry(0.84, 0.05, 0.025), GLAZE(0x9c2b25), [0, 1.05, 0.095], [0, 0, 0.28]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 1.58, c: 0x9c2b25 }];
  },

  // 华氏451度：半开的旧火柴盒与两根火柴（其一尚带微红余烬）
  huashi451() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.42, 0.34, 0.92), CERAMIC(0x9c2e22), [-0.26, 0.17, -0.08], [0, 0.22, 0]);
    add(g, new THREE.BoxGeometry(1.24, 0.28, 0.8), PAPER(0xeae0cc), [0.22, 0.14, 0.04], [0, 0.22, 0]);
    add(g, new THREE.BoxGeometry(1.16, 0.22, 0.72), WOOD(0x3a2c24), [0.22, 0.17, 0.04], [0, 0.22, 0]);
    // resting matchstick 1 (unburnt)
    add(g, new THREE.BoxGeometry(1.22, 0.055, 0.055), PAPER(0xeae0cc), [-0.05, 0.38, 0.38], [0, -0.32, 0]);
    add(g, new THREE.SphereGeometry(0.07, 12, 10), GLAZE(0xb82c20), [0.54, 0.38, 0.58], [0, 0, 0], [1.3, 0.9, 0.9]);
    // matchstick 2 (half-charred with glowing ember)
    add(g, new THREE.BoxGeometry(0.88, 0.052, 0.052), IRON(0x221f1e), [0.26, 0.04, 0.68], [0, 0.18, 0]);
    add(g, new THREE.SphereGeometry(0.068, 12, 10), GLOW(0xf06828, 0.96), [0.7, 0.05, 0.6]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.18, h: 0.48, c: 0xd43e24 }];
  },

  // 台北人：素青瓷小茶杯置深木托碟，旁落一朵白玉兰花
  taibeiren() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.92, 0.76, 0.12, 28), WOOD(0x382822), [-0.14, 0.06, -0.04]);
    const c = cup(g, 0xa8c4bc, 1.05, 0.64);
    c.position.set(-0.14, 0.12, -0.04);
    add(g, new THREE.CylinderGeometry(0.52, 0.52, 0.04, 22), GLAZE(0x68867c), [-0.14, 0.96, -0.04]);
    flower(g, 0xf4efe4, 0xcfa862, [0.74, 0.16, 0.42], 0.92, 5);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 1.2, c: 0xa8c4bc }];
  },

  // 豹：西西里亲王的黄铜天文望远镜与石灰岩纹章印石
  bao() {
    const g = new THREE.Group();
    const stand = WOOD(0x422d22);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.35;
      add(g, new THREE.CylinderGeometry(0.032, 0.042, 1.38, 8), stand, [Math.cos(a) * 0.28, 0.62, Math.sin(a) * 0.28], [Math.sin(a) * 0.34, 0, -Math.cos(a) * 0.34]);
    }
    const scope = new THREE.Group();
    add(scope, new THREE.CylinderGeometry(0.18, 0.12, 1.65, 22), BRASS(0xc6923a), [0, 0, 0], [0, 0, Math.PI / 2]);
    add(scope, new THREE.CylinderGeometry(0.19, 0.19, 0.16, 22), IRON(0x1e2738), [0.78, 0, 0], [0, 0, Math.PI / 2]);
    add(scope, new THREE.CylinderGeometry(0.08, 0.1, 0.32, 16), BRASS(0xdab062), [-0.94, 0, 0], [0, 0, Math.PI / 2]);
    scope.position.set(0, 1.34, 0);
    scope.rotation.set(0, -0.28, 0.38);
    g.add(scope);
    add(g, new THREE.BoxGeometry(0.56, 0.24, 0.56), STONE(0xd8c7a8), [0.74, 0.12, 0.42], [0, 0.25, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 1.85, c: 0xc6923a }];
  },

  // 人间喜剧：巴尔扎克的深夜白瓷咖啡壶与两册叠放小书
  renjian() {
    const g = new THREE.Group();
    const potPts = [[0, 0], [0.46, 0], [0.58, 0.38], [0.52, 0.96], [0.34, 1.48], [0.4, 1.62], [0.34, 1.66], [0.14, 1.78], [0, 1.82]];
    add(g, lathe(potPts, 28), GLAZE(0xefe5d1), [-0.24, 0, -0.06]);
    add(g, new THREE.TorusGeometry(0.28, 0.045, 8, 22, Math.PI * 1.25), GLAZE(0xefe5d1), [-0.72, 1.05, -0.06], [0, 0, Math.PI * 0.4]);
    add(g, new THREE.CylinderGeometry(0.045, 0.08, 0.56, 12), GLAZE(0xefe5d1), [0.22, 1.18, -0.06], [0, 0, -0.78]);
    add(g, new THREE.TorusGeometry(0.41, 0.025, 8, 24), BRASS(0xcfa452), [-0.24, 1.56, -0.06], [Math.PI / 2, 0, 0]);
    add(g, new THREE.BoxGeometry(0.96, 0.16, 0.72), CERAMIC(0x8c2832), [0.56, 0.08, 0.34], [0, -0.26, 0]);
    add(g, new THREE.BoxGeometry(0.88, 0.14, 0.66), CERAMIC(0x32282c), [0.54, 0.23, 0.32], [0, -0.1, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.18, h: 1.86, c: 0xcfa452 }];
  },

  // 月亮与六便士：素白陶瓷满月圆盘配一枚小小旧银币
  yueliang() {
    const g = new THREE.Group();
    const stand = WOOD(0x2e231c);
    // minimalist wooden easel cradle holding the ceramic moon plate
    add(g, new THREE.BoxGeometry(0.92, 0.1, 0.62), stand, [-0.14, 0.05, -0.12], [0, 0.18, 0]);
    add(g, new THREE.BoxGeometry(0.1, 0.76, 0.08), stand, [-0.36, 0.38, -0.28], [0.28, 0.18, 0]);
    add(g, new THREE.BoxGeometry(0.1, 0.76, 0.08), stand, [0.06, 0.38, -0.36], [0.28, 0.18, 0]);
    // matte-white ceramic full-moon disc
    const plate = new THREE.Group();
    const dishPts = [[0, 0], [0.64, 0.02], [0.92, 0.1], [0.98, 0.17], [0.93, 0.2], [0.84, 0.14], [0.56, 0.07], [0, 0.06]];
    add(plate, lathe(dishPts, 36), CERAMIC(0xf3eee2), [0, 0, 0], [Math.PI / 2, 0, 0]);
    add(plate, new THREE.TorusGeometry(0.95, 0.022, 10, 36), GLAZE(0xe6decd), [0, 0, 0.16]);
    plate.position.set(-0.12, 1.02, -0.1);
    plate.rotation.set(-0.24, 0.18, 0);
    g.add(plate);
    // small tarnished silver sixpence coin resting in foreground
    const silver = M(0xc8cfd6, { rough: 0.38, gloss: 0.88, metal: 0.94 });
    add(g, new THREE.CylinderGeometry(0.24, 0.24, 0.045, 24), silver, [0.64, 0.024, 0.56]);
    add(g, new THREE.TorusGeometry(0.225, 0.016, 8, 24), M(0xe6ecf2, { rough: 0.28, gloss: 0.94, metal: 0.96 }), [0.64, 0.048, 0.56], [Math.PI / 2, 0, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 2.02, c: 0xf3eee2 }];
  },

  // 玫瑰的名字：极简八角石座配一朵暗红陶玫瑰
  meigui() {
    const g = new THREE.Group();
    // stepped octagonal abbey stone pedestal
    add(g, new THREE.CylinderGeometry(0.92, 0.98, 0.24, 8), STONE(0x6e6961), [0, 0.12, 0], [0, Math.PI / 8, 0]);
    add(g, new THREE.CylinderGeometry(0.76, 0.82, 0.68, 8), STONE(0x888278), [0, 0.58, 0], [0, Math.PI / 8, 0]);
    add(g, new THREE.CylinderGeometry(0.8, 0.78, 0.08, 8), BRASS(0xb89454), [0, 0.94, 0], [0, Math.PI / 8, 0]);
    // dark crimson terracotta rose resting atop the octagonal stone
    const rose = new THREE.Group();
    rose.position.set(0, 1.0, 0);
    const outerMat = CERAMIC(0x8a1c24);
    const innerMat = CERAMIC(0x69121a);
    const petalGeo = new THREE.SphereGeometry(0.26, 14, 10);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      add(rose, petalGeo, outerMat, [Math.cos(a) * 0.32, 0.14, Math.sin(a) * 0.32], [0, -a, 0.52], [1.15, 0.55, 0.9]);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.32;
      add(rose, petalGeo, innerMat, [Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16], [0, -a, 0.86], [0.78, 0.56, 0.68]);
    }
    add(rose, new THREE.SphereGeometry(0.13, 12, 10), CERAMIC(0x4e0c12), [0, 0.27, 0], [0, 0, 0], [1, 1.1, 1]);
    // two quiet dark leaves at base of rose
    add(rose, new THREE.SphereGeometry(0.22, 10, 8), CERAMIC(0x3a4636), [0.46, 0.04, 0.24], [0, -0.5, 0.12], [1.4, 0.18, 0.62]);
    add(rose, new THREE.SphereGeometry(0.18, 10, 8), CERAMIC(0x3a4636), [-0.42, 0.04, -0.22], [0, 2.5, 0.12], [1.3, 0.18, 0.58]);
    g.add(rose);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 1.45, c: 0x8a1c24 }];
  },

  // 傅科摆：黄铜弧形支架悬垂细铜球与刻度圆底
  fukebai() {
    const g = new THREE.Group();
    const brass = BRASS(0xcfa352);
    const darkBase = IRON(0x232126);
    // graduated circular base disc
    add(g, new THREE.CylinderGeometry(0.92, 0.98, 0.14, 32), darkBase, [0, 0.07, 0]);
    add(g, new THREE.TorusGeometry(0.84, 0.026, 8, 36), brass, [0, 0.145, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      add(g, new THREE.BoxGeometry(i % 3 === 0 ? 0.14 : 0.08, 0.015, 0.025), brass, [Math.cos(a) * 0.68, 0.148, Math.sin(a) * 0.68], [0, -a, 0]);
    }
    // graceful brass semicircular arch frame rising from rear rim to top apex
    add(g, new THREE.TorusGeometry(1.06, 0.042, 10, 36, Math.PI * 1.06), brass, [0, 1.18, 0], [0, 0, -Math.PI * 0.52]);
    add(g, new THREE.CylinderGeometry(0.08, 0.12, 0.14, 16), brass, [-0.84, 0.2, 0]);
    add(g, new THREE.SphereGeometry(0.075, 14, 12), brass, [0.06, 2.24, 0]);
    // fine brass wire + hanging brass bob & plummet tip
    const bob = new THREE.Group();
    bob.position.set(0.06, 2.22, 0);
    bob.rotation.set(0, 0, 0.12);
    add(bob, new THREE.CylinderGeometry(0.014, 0.014, 1.48, 8), brass, [0, -0.74, 0]);
    add(bob, new THREE.SphereGeometry(0.24, 22, 18), BRASS(0xdeb360), [0, -1.52, 0]);
    add(bob, new THREE.ConeGeometry(0.055, 0.18, 14), brass, [0, -1.8, 0], [Math.PI, 0, 0]);
    g.add(bob);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.08, h: 2.34, c: 0xcfa352 }];
  },

  // 死于威尼斯：深木贡多拉船形小托盘配一枝白水仙花
  weinisi() {
    const g = new THREE.Group();
    const darkWood = WOOD(0x2d1f19);
    const hull = new THREE.Group();
    hull.rotation.y = 0.24;
    // sleek dark-wood gondola tray hull
    add(hull, new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), darkWood, [0, 0.34, 0], [0, 0, 0], [1.42, 0.34, 0.44]);
    add(hull, new THREE.TorusGeometry(0.76, 0.045, 8, 28), WOOD(0x3f2c23), [0, 0.34, 0], [Math.PI / 2, 0, 0], [1.85, 0.58, 1]);
    // upturned prow & stern tips + tiny silver Venetian ferro ornament
    add(hull, new THREE.CylinderGeometry(0.035, 0.09, 0.52, 10), darkWood, [-1.34, 0.48, 0], [0, 0, 0.62]);
    add(hull, new THREE.CylinderGeometry(0.035, 0.08, 0.42, 10), darkWood, [1.32, 0.42, 0], [0, 0, -0.58]);
    add(hull, new THREE.BoxGeometry(0.06, 0.24, 0.04), M(0xc8cfd6, { rough: 0.32, gloss: 0.92, metal: 0.95 }), [-1.48, 0.72, 0], [0, 0, 0.24]);
    add(hull, new THREE.BoxGeometry(0.14, 0.08, 0.04), M(0xc8cfd6, { rough: 0.32, gloss: 0.92, metal: 0.95 }), [-1.42, 0.84, 0], [0, 0, -0.18]);
    // white narcissus stem + slender leaf + 6-petal white blossom with gold cup resting inside tray
    add(hull, new THREE.CylinderGeometry(0.022, 0.028, 1.56, 8), CERAMIC(0x3c523c), [0.12, 0.36, 0.02], [0.14, 0, 1.38]);
    add(hull, new THREE.BoxGeometry(0.92, 0.02, 0.09), CERAMIC(0x4a6349), [0.32, 0.26, -0.06], [0.18, 0.14, 0.16]);
    const bloom = flower(hull, 0xf7f4ec, 0xe2b648, [-0.52, 0.52, 0.06], 0.86, 6);
    bloom.rotation.set(0.35, 0.2, 0.3);
    add(bloom, new THREE.TorusGeometry(0.11, 0.032, 8, 16), GLAZE(0xe2b648), [0, 0.15, 0], [Math.PI / 2, 0, 0]);
    g.add(hull);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.45, h: 0.92, c: 0x3f2c23 }];
  },

  // 哲学研究：三块错落叠放的素木几何积木块
  zhexue() {
    const g = new THREE.Group();
    // 1. wide pale birch slab at base
    add(g, new THREE.BoxGeometry(1.52, 0.38, 0.92), WOOD(0xcbb390), [0, 0.19, 0], [0, 0.18, 0]);
    // 2. warm natural oak cube offset to the left
    add(g, new THREE.BoxGeometry(0.74, 0.68, 0.74), WOOD(0xa68762), [-0.24, 0.72, 0.05], [0, -0.24, 0]);
    // 3. darker walnut slender beam / prism resting asymmetrically atop
    add(g, new THREE.BoxGeometry(0.92, 0.34, 0.44), WOOD(0x765a40), [0.06, 1.23, -0.02], [0, 0.42, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.02, h: 1.44, c: 0xcbb390 }];
  },

  // ------------------------------------------------------------------ 第 7 批 18 本极简书桌摆件
  // 沙丘六部曲：沙丘素陶镇纸与深蓝香料晶体瓶
  shaniu() {
    const g = new THREE.Group();
    add(g, new THREE.SphereGeometry(0.92, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), STONE(0xc97e42), [-0.22, 0, 0.08], [0, 0.3, 0], [1.15, 0.48, 0.72]);
    add(g, new THREE.SphereGeometry(0.66, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), STONE(0x9e5628), [0.36, 0, -0.18], [0, -0.4, 0], [1.05, 0.42, 0.68]);
    add(g, new THREE.CylinderGeometry(0.18, 0.24, 0.68, 16), GLASS(0x2a7ab8, 0.72), [0.58, 0.34, 0.34]);
    add(g, new THREE.CylinderGeometry(0.08, 0.1, 0.2, 14), BRASS(0xd8b468), [0.58, 0.78, 0.34]);
    add(g, new THREE.OctahedronGeometry(0.14), GLAZE(0x184c78), [0.58, 0.3, 0.34]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.15, h: 0.96, c: 0xc97e42 }];
  },

  // 索拉里斯星：弧形黄铜观测舷窗环与悬浮洋面球
  suolalisi() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.54, 0.62, 0.12, 32), IRON(0x182c38), [0, 0.06, 0]);
    add(g, new THREE.TorusGeometry(0.58, 0.055, 14, 48), BRASS(0xd8c4a0), [0, 0.76, 0]);
    add(g, new THREE.SphereGeometry(0.32, 28, 20), GLAZE(0x5a96c8), [0, 0.76, 0], [0, 0, 0], [1.08, 0.92, 1.08]);
    add(g, new THREE.TorusGeometry(0.42, 0.018, 8, 36), GLAZE(0xc44838), [0, 0.76, 0], [Math.PI / 2.6, 0.3, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.0, h: 1.42, c: 0x5a96c8 }];
  },

  // 老实人：素陶花盆与斜倚黄铜小园艺铲
  laoshiren() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.42, 0.3, 0.56, 24), CERAMIC(0xc88a5e), [-0.22, 0.28, 0]);
    add(g, new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24), STONE(0x4a3b30), [-0.22, 0.54, 0]);
    add(g, new THREE.CylinderGeometry(0.025, 0.03, 0.42, 10), GLAZE(0x527a56), [-0.22, 0.74, 0]);
    add(g, new THREE.SphereGeometry(0.11, 16, 12), GLAZE(0xc44234), [-0.22, 0.98, 0]);
    add(g, new THREE.CylinderGeometry(0.04, 0.045, 0.64, 12), WOOD(0x5e422c), [0.46, 0.36, 0.14], [0, 0, -0.52]);
    add(g, new THREE.ConeGeometry(0.14, 0.42, 4), IRON(0x525b60), [0.22, 0.14, 0.14], [0, 0.3, Math.PI - 0.52]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.02, h: 1.12, c: 0x8aa684 }];
  },

  // 四个四重奏：四象限黄铜日晷盘与静止中心陀螺
  sige() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.86, 0.92, 0.1, 40), STONE(0xe5dfd2), [0, 0.05, 0]);
    add(g, new THREE.TorusGeometry(0.76, 0.028, 10, 48), BRASS(0xc8a45c), [0, 0.12, 0], [Math.PI / 2, 0, 0]);
    add(g, new THREE.BoxGeometry(1.48, 0.02, 0.03), IRON(0x2d2b28), [0, 0.11, 0]);
    add(g, new THREE.BoxGeometry(0.03, 0.02, 1.48), IRON(0x2d2b28), [0, 0.11, 0]);
    add(g, new THREE.ConeGeometry(0.24, 0.38, 24), BRASS(0xb84a36), [0, 0.31, 0], [Math.PI, 0, 0]);
    add(g, new THREE.CylinderGeometry(0.035, 0.035, 0.34, 12), BRASS(0xd8c49e), [0, 0.56, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.02, h: 0.78, c: 0xb84a36 }];
  },

  // 没有色彩的多崎作：胡桃木槽座上五枚立式色卡（红蓝白黑与空心白）
  duoqizuo() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.78, 0.14, 0.44), WOOD(0x543c2a), [0, 0.07, 0]);
    const cols = [0xb83b32, 0x2a5882, 0xf9f8f4, 0x242628, 0xd8d6d0];
    cols.forEach((hex, i) => {
      add(g, new THREE.BoxGeometry(0.24, 0.96, 0.06), i === 4 ? PAPER(hex) : CERAMIC(hex), [-0.64 + i * 0.32, 0.62, 0]);
    });
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 1.15, c: 0x2a5882 }];
  },

  // 永别了，武器：收束深铁细雨伞与黄铜弹壳
  yongbiele() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.06, 0.12, 1.72, 16), IRON(0x232b34), [-0.14, 0.86, 0], [0, 0, 0.14]);
    add(g, new THREE.TorusGeometry(0.11, 0.026, 8, 20, Math.PI), WOOD(0x6b4c32), [-0.36, 1.72, 0], [0, 0, 0.14]);
    add(g, new THREE.CylinderGeometry(0.12, 0.13, 0.36, 18), BRASS(0xc8a454), [0.46, 0.18, 0.24]);
    add(g, new THREE.CylinderGeometry(0.09, 0.12, 0.12, 18), BRASS(0xa8823c), [0.46, 0.42, 0.24]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.98, h: 1.85, c: 0x465460 }];
  },

  // 奥斯特利茨：安特卫普车站时钟座与微缩旧行李箱
  aositelici() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.16, 0.68, 0.44), WOOD(0x5a4636), [-0.18, 0.34, -0.06], [0, 0.18, 0]);
    add(g, new THREE.BoxGeometry(1.18, 0.05, 0.46), BRASS(0x9a7e56), [-0.18, 0.48, -0.06], [0, 0.18, 0]);
    add(g, new THREE.CylinderGeometry(0.36, 0.36, 0.1, 32), BRASS(0x2a2622), [0.48, 0.38, 0.3], [Math.PI / 2, 0, -0.22]);
    add(g, new THREE.CylinderGeometry(0.3, 0.3, 0.11, 32), PAPER(0xddd5c6), [0.48, 0.38, 0.3], [Math.PI / 2, 0, -0.22]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.08, h: 0.85, c: 0xc8bfa8 }];
  },

  // 喧哗与骚动：失针黄铜怀表与斜倚暗木栅栏桩
  xuanhua() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.56, 0.56, 0.14, 36), BRASS(0xb8964e), [-0.12, 0.07, 0.12]);
    add(g, new THREE.CylinderGeometry(0.46, 0.46, 0.15, 36), PAPER(0xf2ead8), [-0.12, 0.075, 0.12]);
    add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.17, 16), GLAZE(0x9e3c2e), [-0.12, 0.08, 0.12]);
    add(g, new THREE.BoxGeometry(0.14, 1.24, 0.14), WOOD(0x4c3a2c), [0.58, 0.62, -0.18], [0, 0.2, 0.08]);
    add(g, new THREE.BoxGeometry(0.14, 1.04, 0.14), WOOD(0x5e4938), [0.82, 0.52, -0.06], [0, 0.2, -0.06]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.08, h: 1.28, c: 0xc9a878 }];
  },

  // 忏悔录：裂成两半的素白石膏半模与赤红火漆印章
  chanhuilu() {
    const g = new THREE.Group();
    add(g, new THREE.SphereGeometry(0.54, 24, 18, 0, Math.PI), CERAMIC(0xdfd8c8), [-0.36, 0.54, 0], [0, -Math.PI / 2, 0.12]);
    add(g, new THREE.SphereGeometry(0.54, 24, 18, 0, Math.PI), CERAMIC(0xcfc6b4), [0.38, 0.54, 0], [0, Math.PI / 2, -0.14]);
    add(g, new THREE.CylinderGeometry(0.16, 0.18, 0.08, 24), GLAZE(0xa82c26), [0.02, 0.04, 0.42]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.08, h: 1.12, c: 0xa82c26 }];
  },

  // 基督的最后诱惑：深胡桃木极简十字与环绕黄铜细环
  jidu() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(0.56, 0.12, 0.56), STONE(0x4a382c), [0, 0.06, 0]);
    add(g, new THREE.BoxGeometry(0.14, 1.64, 0.14), WOOD(0x3a241a), [0, 0.94, 0]);
    add(g, new THREE.BoxGeometry(0.86, 0.14, 0.14), WOOD(0x3a241a), [0, 1.32, 0]);
    add(g, new THREE.TorusGeometry(0.34, 0.024, 10, 40), BRASS(0xd8a84c), [0, 1.32, 0], [0.22, 0.35, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.96, h: 1.82, c: 0xd8a84c }];
  },

  // 撒旦探戈：倾斜酒馆小木桌与铁铃酒杯
  sadantange() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.72, 0.72, 0.08, 28), WOOD(0x3a3028), [0, 0.72, 0], [0.06, 0, -0.05]);
    add(g, new THREE.CylinderGeometry(0.08, 0.12, 0.72, 16), WOOD(0x2a221c), [0, 0.36, 0]);
    add(g, new THREE.CylinderGeometry(0.32, 0.36, 0.06, 24), IRON(0x24201c), [0, 0.03, 0]);
    add(g, new THREE.CylinderGeometry(0.11, 0.08, 0.24, 16), GLASS(0xd8b67a, 0.65), [0.24, 0.88, 0.14]);
    add(g, new THREE.ConeGeometry(0.16, 0.28, 20), IRON(0x4a443e), [-0.26, 0.9, -0.1]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.98, h: 1.12, c: 0xd8b67a }];
  },

  // 权力与荣耀：倾倒深绿威士忌瓶与立姿小黄铜圣爵
  quanli() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.18, 0.18, 0.92, 20), GLASS(0x2a4434, 0.78), [-0.24, 0.18, 0.18], [0, 0.36, Math.PI / 2]);
    add(g, new THREE.CylinderGeometry(0.07, 0.09, 0.34, 16), GLASS(0x2a4434, 0.78), [0.36, 0.18, -0.04], [0, 0.36, Math.PI / 2]);
    add(g, new THREE.CylinderGeometry(0.18, 0.22, 0.08, 24), BRASS(0xe2b24e), [0.46, 0.04, -0.26]);
    add(g, new THREE.CylinderGeometry(0.04, 0.05, 0.44, 14), BRASS(0xe2b24e), [0.46, 0.3, -0.26]);
    add(g, new THREE.SphereGeometry(0.22, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), BRASS(0xe2b24e), [0.46, 0.72, -0.26]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.04, h: 0.88, c: 0xe2b24e }];
  },

  // 沉默：方形青铜踏绘浮雕板与深蓝海浪素石
  chenmo() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.16, 0.12, 1.38), BRASS(0x7c6a52), [0, 0.06, 0], [0, 0.14, 0]);
    add(g, new THREE.BoxGeometry(0.14, 0.06, 0.86), BRASS(0x9a8466), [0, 0.15, 0], [0, 0.14, 0]);
    add(g, new THREE.BoxGeometry(0.58, 0.06, 0.14), BRASS(0x9a8466), [0, 0.15, -0.14], [0, 0.14, 0]);
    add(g, new THREE.SphereGeometry(0.18, 20, 14), GLAZE(0xa83228), [0.56, 0.18, 0.46]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 0.42, c: 0xa83228 }];
  },

  // 巴托比症候群：一叠空白稿纸与横卧黑漆钢笔
  batuobi() {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      add(g, new THREE.BoxGeometry(1.18, 0.05, 1.54), PAPER(0xfaf8f4), [i * 0.015, 0.025 + i * 0.055, i * 0.01], [0, 0.08 - i * 0.03, 0]);
    }
    add(g, new THREE.CylinderGeometry(0.045, 0.045, 1.24, 16), IRON(0x1c1a18), [0.18, 0.29, 0.12], [0, -0.62, Math.PI / 2]);
    add(g, new THREE.ConeGeometry(0.045, 0.16, 14), BRASS(0xc9a454), [0.76, 0.29, 0.54], [0, -0.62, -Math.PI / 2]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.05, h: 0.42, c: 0xa6342a }];
  },

  // 火星编年史：红砂陶浅碟与银灰复古锥形小火箭
  huoxing() {
    const g = new THREE.Group();
    add(g, new THREE.CylinderGeometry(0.86, 0.68, 0.12, 32), CERAMIC(0x9e3b26), [0, 0.06, 0]);
    add(g, new THREE.ConeGeometry(0.24, 0.96, 24), CERAMIC(0xeae4d6), [0, 1.12, 0]);
    add(g, new THREE.CylinderGeometry(0.24, 0.18, 0.56, 24), CERAMIC(0xd4cfc2), [0, 0.38, 0]);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      add(g, new THREE.BoxGeometry(0.06, 0.38, 0.24), GLAZE(0xd86a44), [Math.cos(a) * 0.26, 0.26, Math.sin(a) * 0.26], [0, -a, 0]);
    }
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 0.98, h: 1.65, c: 0xd86a44 }];
  },

  // 沙之书：微启厚布面书与细颈黄铜沙漏
  shazhishu() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.06, 0.26, 1.38), PAPER(0x28364a), [-0.28, 0.13, 0], [0, 0.12, 0]);
    add(g, new THREE.BoxGeometry(0.98, 0.2, 1.3), PAPER(0xefe6d2), [-0.24, 0.15, 0], [0, 0.12, 0]);
    add(g, new THREE.CylinderGeometry(0.24, 0.24, 0.06, 24), BRASS(0xd8ae5a), [0.58, 0.03, 0.16]);
    add(g, new THREE.CylinderGeometry(0.24, 0.24, 0.06, 24), BRASS(0xd8ae5a), [0.58, 0.98, 0.16]);
    add(g, new THREE.ConeGeometry(0.18, 0.44, 20), GLASS(0xe8d8a8, 0.52), [0.58, 0.28, 0.16]);
    add(g, new THREE.ConeGeometry(0.18, 0.44, 20), GLASS(0xe8d8a8, 0.52), [0.58, 0.72, 0.16], [Math.PI, 0, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.08, h: 1.08, c: 0xd8ae5a }];
  },

  // 如果在冬夜，一个旅人：三层嵌套镂空金属书框与车站孤灯
  dongye() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(1.26, 0.1, 0.92), IRON(0x1c2733), [0, 0.05, 0]);
    [0.92, 0.66, 0.4].forEach((s, i) => {
      add(g, new THREE.TorusGeometry(s * 0.56, 0.03, 10, 4), i === 2 ? BRASS(0xe4b85a) : IRON(0x52687e), [0, 0.72, -0.18 + i * 0.18], [0, 0, Math.PI / 4]);
    });
    add(g, new THREE.SphereGeometry(0.12, 20, 14), GLOW(0xe4b85a, 0.95), [0, 0.72, 0.18]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.04, h: 1.32, c: 0xe4b85a }];
  },

  // 恐惧与战栗：玄武岩断崖双块与凌空跨越的黄铜抛物细弧
  kongju() {
    const g = new THREE.Group();
    add(g, new THREE.BoxGeometry(0.62, 0.92, 0.68), STONE(0x2e3642), [-0.52, 0.46, 0]);
    add(g, new THREE.BoxGeometry(0.56, 0.52, 0.64), STONE(0x242a34), [0.56, 0.26, 0.06]);
    add(g, new THREE.TorusGeometry(0.58, 0.026, 10, 40, Math.PI), BRASS(0xe2b65a), [0.02, 0.82, 0], [0, 0, 0.12]);
    add(g, new THREE.SphereGeometry(0.09, 18, 12), GLOW(0xf2e8d0, 0.92), [0.02, 1.4, 0]);
    return [{ g, side: -1, x: -9.2, z: 0.7, r: 1.06, h: 1.54, c: 0xe2b65a }];
  },
};

export class BookProps {
  constructor(app) {
    this.app = app;
    this.group = new THREE.Group();
    this.group.name = 'book-props';
    this.currentId = null;
    this.items = [];
    this.mats = [];
    this.alpha = 1;
  }

  /** Build the quiet prop(s) for the current book id (e.g. 'gus-cantan' -> 'cantan'). */
  setBook(rawId) {
    const id = String(rawId || '').replace(/^gus-/, '');
    if (id === this.currentId) return;
    this.clear();
    this.currentId = id;
    const fn = BUILDERS[id];
    if (!fn) return;
    const list = fn() || [];
    for (const it of list) {
      it.g.position.set(it.x, BASE_Y, Z0 + it.z);
      this.group.add(it.g);
      this.items.push(it);
      it.g.traverse((o) => {
        if (o.isMesh && o.material) this.mats.push(o.material);
      });
    }
    this.layout();
    this.app.invalidate();
  }

  clear() {
    for (const it of this.items) {
      this.group.remove(it.g);
      it.g.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose?.();
          o.material?.dispose?.();
        }
      });
    }
    this.items = [];
    this.mats = [];
  }

  /** Responsive placement so narrow portrait screens stay clean and never clip. */
  layout() {
    if (!this.items.length) return;
    const aspect = this.app.width / Math.max(1, this.app.height);
    const tight = aspect < 0.78;
    const scale = tight ? 0.9 : aspect < 1.15 ? 1.12 : 1.26;
    const xPull = tight ? 1.04 : 0.98;
    for (const it of this.items) {
      it.g.scale.setScalar(scale);
      it.g.position.set(it.x * xPull, BASE_Y, Z0 + it.z);
      it._wx = it.x * xPull;
      it._wz = Z0 + it.z;
      it._wr = it.r * scale;
      it._wh = it.h * scale;
    }
  }

  /** Sync visibility with the standing-shelf stage (hides cleanly when a book opens to read). */
  update() {
    if (!this.items.length) return;
    const reading = !!(this.app.reader && (this.app.reader.isOpen || this.app.reader.active));
    const s = reading ? 0 : (this.app.stage ? this.app.stage.uniforms.strength.value : 1);
    const show = s > 0.02;
    if (this.group.visible !== show) {
      this.group.visible = show;
      if (this.app.stage) this.app.stage.stale = true;
    }
    if (!show) return;
    if (Math.abs(s - this.alpha) > 0.005) {
      this.alpha = s;
      for (const m of this.mats) {
        const base = m.userData._baseOpacity ?? 1;
        const op = base * s;
        if (m.uniforms?.opacity) m.uniforms.opacity.value = op;
        else if ('opacity' in m) m.opacity = op;
        const tr = op < 0.995;
        if (m.transparent !== tr) {
          m.transparent = tr;
          m.depthWrite = !tr;
        }
      }
    }
  }

  /** Shadow / reflection proxy cylinders for stage.js so every prop casts a real soft shadow. */
  boxes() {
    if (!this.group.visible || !this.items.length) return [];
    return this.items.map((it) => ({
      x: it._wx ?? it.x,
      z: it._wz ?? (Z0 + it.z),
      yaw: 0,
      w: it._wr ?? it.r,
      t: -1, // round silhouette in stage.js
      y0: BASE_Y,
      y1: BASE_Y + (it._wh ?? it.h),
      color: new THREE.Color(it.c ?? 0x999999),
    }));
  }
}
