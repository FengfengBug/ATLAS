import * as THREE from 'three';
import type { MuseumStagePalette } from './museumStagePalette';
import type { MuseumArtVariant } from './museumPrototypeData';

type Draw = (ctx: CanvasRenderingContext2D) => void;

function withAlpha(ctx: CanvasRenderingContext2D, alpha: number, draw: Draw) {
  ctx.save();
  ctx.globalAlpha = alpha;
  draw(ctx);
  ctx.restore();
}

function strokePath(ctx: CanvasRenderingContext2D, draw: Draw, color: string, width: number, alpha = 1) {
  withAlpha(ctx, alpha, () => {
    ctx.beginPath();
    draw(ctx);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  });
}

function fillPath(ctx: CanvasRenderingContext2D, draw: Draw, color: string, alpha = 1) {
  withAlpha(ctx, alpha, () => {
    ctx.beginPath();
    draw(ctx);
    ctx.fillStyle = color;
    ctx.fill();
  });
}

function drawBase(ctx: CanvasRenderingContext2D, palette: MuseumStagePalette) {
  const background = ctx.createLinearGradient(0, 0, 720, 900);
  background.addColorStop(0, palette.artBg);
  background.addColorStop(1, palette.artBgAlt);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 720, 900);

  withAlpha(ctx, 0.6, () => {
    ctx.strokeStyle = palette.artGrid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= 720; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 900);
      ctx.stroke();
    }
    for (let y = 0; y <= 900; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(720, y);
      ctx.stroke();
    }
  });

  withAlpha(ctx, 0.14, () => {
    const glow = ctx.createRadialGradient(520, 220, 20, 520, 220, 460);
    glow.addColorStop(0, palette.artAccent);
    glow.addColorStop(1, palette.artBg);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 720, 900);
  });

  ctx.strokeStyle = palette.artLine;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.7;
  ctx.strokeRect(24, 24, 672, 852);
  ctx.globalAlpha = 1;
}

function drawArch(ctx: CanvasRenderingContext2D, palette: MuseumStagePalette) {
  strokePath(
    ctx,
    (c) => {
      c.moveTo(120, 780);
      c.lineTo(120, 426);
      c.bezierCurveTo(120, 296, 227, 196, 360, 196);
      c.bezierCurveTo(493, 196, 600, 296, 600, 426);
      c.lineTo(600, 780);
      c.closePath();
    },
    palette.artInk,
    2.4,
  );
  fillPath(
    ctx,
    (c) => {
      c.moveTo(120, 780);
      c.lineTo(120, 426);
      c.bezierCurveTo(120, 296, 227, 196, 360, 196);
      c.bezierCurveTo(493, 196, 600, 296, 600, 426);
      c.lineTo(600, 780);
      c.closePath();
    },
    palette.artAccent,
    0.1,
  );
  strokePath(ctx, (c) => {
    c.moveTo(180, 780);
    c.lineTo(180, 442);
    c.bezierCurveTo(180, 332, 260, 256, 360, 256);
    c.bezierCurveTo(460, 256, 540, 332, 540, 442);
    c.lineTo(540, 780);
  }, palette.artInk, 1.4, 0.72);
  strokePath(ctx, (c) => {
    c.moveTo(240, 780);
    c.lineTo(240, 458);
    c.bezierCurveTo(240, 368, 293, 316, 360, 316);
    c.bezierCurveTo(427, 316, 480, 368, 480, 458);
    c.lineTo(480, 780);
  }, palette.artInk, 1.2, 0.5);
  strokePath(ctx, (c) => {
    c.moveTo(300, 780);
    c.lineTo(300, 474);
    c.bezierCurveTo(300, 405, 327, 376, 360, 376);
    c.bezierCurveTo(393, 376, 420, 405, 420, 474);
    c.lineTo(420, 780);
  }, palette.artAccent, 1.8);
  ctx.save();
  ctx.setLineDash([4, 10]);
  strokePath(ctx, (c) => {
    c.moveTo(360, 150);
    c.lineTo(360, 780);
  }, palette.artLine, 1);
  ctx.restore();
  strokePath(ctx, (c) => {
    c.moveTo(72, 780);
    c.lineTo(648, 780);
    c.moveTo(90, 812);
    c.lineTo(630, 812);
  }, palette.artInk, 1.2, 0.56);
  fillPath(ctx, (c) => c.arc(510, 300, 44, 0, Math.PI * 2), palette.artAccent, 0.9);
  strokePath(ctx, (c) => c.arc(510, 300, 64, 0, Math.PI * 2), palette.artAccent, 1.2, 0.55);
  strokePath(ctx, (c) => {
    c.moveTo(98, 110);
    c.lineTo(142, 110);
    c.moveTo(120, 88);
    c.lineTo(120, 132);
  }, palette.artInk, 1.6, 0.65);
}

function drawStrata(ctx: CanvasRenderingContext2D, palette: MuseumStagePalette) {
  fillPath(ctx, (c) => {
    c.moveTo(36, 316);
    c.bezierCurveTo(170, 262, 276, 362, 404, 318);
    c.bezierCurveTo(520, 278, 606, 292, 684, 260);
    c.lineTo(684, 420);
    c.lineTo(36, 420);
    c.closePath();
  }, palette.artAccent, 0.16);
  strokePath(ctx, (c) => {
    c.moveTo(36, 420);
    c.bezierCurveTo(190, 370, 312, 458, 454, 410);
    c.bezierCurveTo(555, 376, 624, 398, 684, 374);
  }, palette.artInk, 2.2);
  strokePath(ctx, (c) => {
    c.moveTo(36, 486);
    c.bezierCurveTo(172, 440, 298, 520, 432, 480);
    c.bezierCurveTo(544, 448, 620, 466, 684, 440);
  }, palette.artInk, 1.5, 0.72);
  strokePath(ctx, (c) => {
    c.moveTo(36, 552);
    c.bezierCurveTo(198, 502, 304, 580, 464, 536);
    c.bezierCurveTo(562, 510, 628, 520, 684, 500);
  }, palette.artAccent2, 2, 0.85);
  strokePath(ctx, (c) => {
    c.moveTo(36, 618);
    c.bezierCurveTo(186, 572, 314, 648, 448, 606);
    c.bezierCurveTo(558, 574, 624, 592, 684, 568);
  }, palette.artInk, 1.3, 0.58);
  strokePath(ctx, (c) => {
    c.moveTo(36, 684);
    c.bezierCurveTo(204, 640, 328, 704, 474, 666);
    c.bezierCurveTo(566, 642, 630, 652, 684, 634);
  }, palette.artInk, 1.2, 0.42);
  ctx.save();
  ctx.setLineDash([3, 12]);
  strokePath(ctx, (c) => {
    c.moveTo(170, 196);
    c.lineTo(170, 760);
    c.moveTo(360, 164);
    c.lineTo(360, 780);
    c.moveTo(548, 190);
    c.lineTo(548, 756);
  }, palette.artLine, 1);
  ctx.restore();
  fillPath(ctx, (c) => c.arc(360, 278, 68, 0, Math.PI * 2), palette.artBg);
  strokePath(ctx, (c) => c.arc(360, 278, 68, 0, Math.PI * 2), palette.artAccent, 1.8);
  fillPath(ctx, (c) => c.arc(360, 278, 30, 0, Math.PI * 2), palette.artAccent);
  strokePath(ctx, (c) => {
    c.moveTo(120, 760);
    c.lineTo(600, 760);
  }, palette.artInk, 1.4, 0.7);
  strokePath(ctx, (c) => {
    c.moveTo(560, 104);
    c.lineTo(560, 192);
    c.moveTo(516, 148);
    c.lineTo(604, 148);
  }, palette.artInk, 1.4, 0.48);
}

function drawTide(ctx: CanvasRenderingContext2D, palette: MuseumStagePalette) {
  fillPath(ctx, (c) => c.arc(360, 390, 172, 0, Math.PI * 2), palette.artAccent, 0.12);
  strokePath(ctx, (c) => c.arc(360, 390, 172, 0, Math.PI * 2), palette.artInk, 1.8);
  strokePath(ctx, (c) => c.arc(360, 390, 128, 0, Math.PI * 2), palette.artInk, 1.3, 0.7);
  strokePath(ctx, (c) => c.arc(360, 390, 82, 0, Math.PI * 2), palette.artAccent, 2);
  fillPath(ctx, (c) => c.arc(360, 390, 36, 0, Math.PI * 2), palette.artAccent);
  const waves: Array<[number, string, number, number]> = [
    [572, palette.artInk, 2.2, 1],
    [628, palette.artAccent2, 1.8, 0.8],
    [684, palette.artInk, 1.4, 0.55],
    [740, palette.artInk, 1.2, 0.34],
  ];
  waves.forEach(([y, color, width, alpha]) => {
    strokePath(ctx, (c) => {
      c.moveTo(50, y);
      c.bezierCurveTo(122, y - 66, 196, y + 66, 268, y);
      c.bezierCurveTo(340, y - 66, 414, y + 66, 486, y);
      c.bezierCurveTo(558, y - 66, 622, y + 48, 670, y - 2);
    }, color, width, alpha);
  });
  ctx.save();
  ctx.setLineDash([2, 12]);
  strokePath(ctx, (c) => {
    c.moveTo(360, 122);
    c.lineTo(360, 760);
  }, palette.artLine, 1);
  ctx.restore();
  strokePath(ctx, (c) => {
    c.moveTo(76, 170);
    c.lineTo(76, 254);
    c.lineTo(160, 254);
  }, palette.artInk, 1.4, 0.55);
}

function drawSalt(ctx: CanvasRenderingContext2D, palette: MuseumStagePalette) {
  strokePath(ctx, (c) => {
    [
      [72, 720, 328, 124],
      [184, 780, 440, 184],
      [296, 824, 552, 228],
      [408, 852, 656, 300],
      [648, 720, 392, 124],
      [536, 780, 280, 184],
      [424, 824, 168, 228],
      [312, 852, 64, 300],
    ].forEach(([x1, y1, x2, y2]) => {
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
    });
  }, palette.artLine, 1, 0.65);
  fillPath(ctx, (c) => c.arc(360, 436, 186, 0, Math.PI * 2), palette.artAccent, 0.08);
  strokePath(ctx, (c) => c.arc(360, 436, 186, 0, Math.PI * 2), palette.artAccent, 1.5);
  const dots: Array<[number, number, number, number]> = [
    [360, 436, 34, 1],
    [258, 404, 15, 0.8],
    [456, 402, 19, 0.8],
    [312, 330, 11, 0.65],
    [422, 334, 12, 0.65],
    [286, 508, 13, 0.72],
    [432, 506, 10, 0.72],
    [366, 562, 8, 0.6],
    [180, 300, 7, 0.45],
    [538, 320, 9, 0.45],
    [196, 596, 8, 0.42],
    [548, 584, 7, 0.42],
    [140, 438, 6, 0.38],
    [588, 452, 8, 0.38],
  ];
  dots.forEach(([x, y, r, alpha]) => fillPath(ctx, (c) => c.arc(x, y, r, 0, Math.PI * 2), palette.artInk, alpha));
  strokePath(ctx, (c) => {
    c.moveTo(360, 196);
    c.lineTo(472, 260);
    c.lineTo(472, 388);
    c.lineTo(360, 452);
    c.lineTo(248, 388);
    c.lineTo(248, 260);
    c.closePath();
    c.moveTo(248, 260);
    c.lineTo(360, 324);
    c.lineTo(472, 260);
    c.moveTo(248, 388);
    c.lineTo(360, 452);
    c.lineTo(472, 388);
    c.moveTo(360, 196);
    c.lineTo(360, 452);
  }, palette.artAccent, 1.5, 0.82);
  strokePath(ctx, (c) => c.rect(98, 130, 56, 56), palette.artInk, 1.2, 0.5);
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawEcho(ctx: CanvasRenderingContext2D, palette: MuseumStagePalette) {
  strokePath(ctx, (c) => roundRectPath(c, 96, 150, 528, 620, 264), palette.artInk, 1.8, 0.6);
  strokePath(ctx, (c) => roundRectPath(c, 154, 214, 412, 526, 206), palette.artInk, 1.5, 0.72);
  strokePath(ctx, (c) => roundRectPath(c, 212, 278, 296, 432, 148), palette.artAccent, 2);
  fillPath(ctx, (c) => roundRectPath(c, 266, 338, 188, 340, 94), palette.artAccent, 0.14);
  strokePath(ctx, (c) => roundRectPath(c, 266, 338, 188, 340, 94), palette.artInk, 1.4);
  fillPath(ctx, (c) => c.ellipse(360, 520, 52, 86, 0, 0, Math.PI * 2), palette.artAccent);
  strokePath(ctx, (c) => c.ellipse(360, 520, 78, 118, 0, 0, Math.PI * 2), palette.artAccent, 1.2, 0.7);
  strokePath(ctx, (c) => {
    c.moveTo(72, 770);
    c.lineTo(648, 770);
    c.moveTo(72, 800);
    c.lineTo(648, 800);
  }, palette.artInk, 1.2, 0.5);
  ctx.save();
  ctx.setLineDash([4, 10]);
  strokePath(ctx, (c) => {
    c.moveTo(360, 110);
    c.lineTo(360, 198);
    c.moveTo(360, 734);
    c.lineTo(360, 806);
  }, palette.artLine, 1);
  ctx.restore();
  strokePath(ctx, (c) => {
    c.moveTo(562, 122);
    c.lineTo(562, 170);
    c.moveTo(538, 146);
    c.lineTo(586, 146);
  }, palette.artInk, 1.4, 0.55);
}

function drawFold(ctx: CanvasRenderingContext2D, palette: MuseumStagePalette) {
  fillPath(ctx, (c) => {
    c.moveTo(48, 742);
    c.lineTo(360, 150);
    c.lineTo(672, 742);
    c.closePath();
  }, palette.artAccent, 0.12);
  strokePath(ctx, (c) => {
    c.moveTo(48, 742);
    c.lineTo(360, 150);
    c.lineTo(672, 742);
    c.closePath();
  }, palette.artInk, 1.8);
  strokePath(ctx, (c) => {
    c.moveTo(360, 150);
    c.lineTo(360, 742);
    c.moveTo(48, 742);
    c.lineTo(672, 742);
  }, palette.artInk, 1.4, 0.65);
  fillPath(ctx, (c) => {
    c.moveTo(126, 742);
    c.lineTo(360, 296);
    c.lineTo(594, 742);
    c.closePath();
  }, palette.artBgAlt, 0.5);
  strokePath(ctx, (c) => {
    c.moveTo(126, 742);
    c.lineTo(360, 296);
    c.lineTo(594, 742);
    c.closePath();
  }, palette.artAccent, 1.8);
  fillPath(ctx, (c) => {
    c.moveTo(208, 742);
    c.lineTo(360, 430);
    c.lineTo(512, 742);
    c.closePath();
  }, palette.artAccent, 0.2);
  strokePath(ctx, (c) => {
    c.moveTo(208, 742);
    c.lineTo(360, 430);
    c.lineTo(512, 742);
    c.closePath();
  }, palette.artInk, 1.3);
  strokePath(ctx, (c) => {
    c.moveTo(360, 430);
    c.lineTo(360, 742);
  }, palette.artAccent2, 1.6, 0.8);
  ctx.save();
  ctx.setLineDash([4, 10]);
  strokePath(ctx, (c) => {
    c.moveTo(84, 250);
    c.lineTo(210, 112);
    c.moveTo(636, 250);
    c.lineTo(510, 112);
  }, palette.artLine, 1);
  ctx.restore();
  strokePath(ctx, (c) => c.arc(360, 240, 32, 0, Math.PI * 2), palette.artAccent, 1.6);
  fillPath(ctx, (c) => c.arc(360, 240, 8, 0, Math.PI * 2), palette.artAccent);
  strokePath(ctx, (c) => {
    c.moveTo(100, 696);
    c.lineTo(620, 696);
    c.moveTo(100, 712);
    c.lineTo(620, 712);
  }, palette.artInk, 1, 0.36);
}

function drawAperture(ctx: CanvasRenderingContext2D, palette: MuseumStagePalette) {
  fillPath(ctx, (c) => {
    c.moveTo(86, 92);
    c.lineTo(316, 770);
    c.lineTo(114, 770);
    c.bezierCurveTo(98, 558, 82, 332, 86, 92);
    c.closePath();
  }, palette.artAccent, 0.14);
  fillPath(ctx, (c) => {
    c.moveTo(634, 92);
    c.lineTo(404, 770);
    c.lineTo(606, 770);
    c.bezierCurveTo(622, 558, 638, 332, 634, 92);
    c.closePath();
  }, palette.artAccent2, 0.14);
  strokePath(ctx, (c) => {
    c.moveTo(86, 92);
    c.lineTo(316, 770);
    c.moveTo(634, 92);
    c.lineTo(404, 770);
  }, palette.artInk, 1.4, 0.56);
  fillPath(ctx, (c) => c.arc(360, 448, 176, 0, Math.PI * 2), palette.artBg);
  strokePath(ctx, (c) => c.arc(360, 448, 176, 0, Math.PI * 2), palette.artInk, 1.8);
  strokePath(ctx, (c) => c.arc(360, 448, 130, 0, Math.PI * 2), palette.artInk, 1.2, 0.6);
  strokePath(ctx, (c) => c.arc(360, 448, 84, 0, Math.PI * 2), palette.artAccent, 2);
  fillPath(ctx, (c) => c.arc(360, 448, 30, 0, Math.PI * 2), palette.artAccent);
  strokePath(ctx, (c) => {
    c.moveTo(72, 770);
    c.lineTo(648, 770);
  }, palette.artInk, 1.8);
  strokePath(ctx, (c) => {
    c.moveTo(114, 770);
    c.bezierCurveTo(150, 700, 240, 700, 276, 770);
    c.moveTo(444, 770);
    c.bezierCurveTo(480, 700, 570, 700, 606, 770);
  }, palette.artAccent, 1.4, 0.7);
  ctx.save();
  ctx.setLineDash([3, 12]);
  strokePath(ctx, (c) => {
    c.moveTo(360, 92);
    c.lineTo(360, 250);
    c.moveTo(360, 646);
    c.lineTo(360, 770);
  }, palette.artLine, 1);
  ctx.restore();
  strokePath(ctx, (c) => {
    c.moveTo(310, 188);
    c.lineTo(410, 188);
  }, palette.artInk, 1.4, 0.6);
}

export function drawMuseumArtCanvas(
  canvas: HTMLCanvasElement,
  variant: MuseumArtVariant,
  palette: MuseumStagePalette,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const designWidth = 720;
  const designHeight = 900;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(canvas.width / designWidth, 0, 0, canvas.height / designHeight, 0, 0);
  drawBase(ctx, palette);

  if (variant === 'arch') drawArch(ctx, palette);
  else if (variant === 'strata') drawStrata(ctx, palette);
  else if (variant === 'tide') drawTide(ctx, palette);
  else if (variant === 'salt') drawSalt(ctx, palette);
  else if (variant === 'echo') drawEcho(ctx, palette);
  else if (variant === 'fold') drawFold(ctx, palette);
  else drawAperture(ctx, palette);

  strokePath(ctx, (c) => {
    c.moveTo(48, 850);
    c.lineTo(128, 850);
  }, palette.artInk, 1.6, 0.72);
  fillPath(ctx, (c) => c.arc(662, 842, 8, 0, Math.PI * 2), palette.artAccent);
}

export function createMuseumArtTexture(
  variant: MuseumArtVariant,
  palette: MuseumStagePalette,
  size: 'high' | 'balanced' | 'lite',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  if (size === 'high') {
    canvas.width = 720;
    canvas.height = 900;
  } else if (size === 'balanced') {
    canvas.width = 512;
    canvas.height = 640;
  } else {
    canvas.width = 360;
    canvas.height = 450;
  }
  drawMuseumArtCanvas(canvas, variant, palette);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = size === 'high' ? 4 : 1;
  texture.needsUpdate = true;
  return texture;
}