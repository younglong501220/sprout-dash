import { Player, Platform, MysteryBlock, Coin, Enemy, MushroomItem, Particle, GoalFlag, GameZone } from './types';

export function drawBackground(ctx: CanvasRenderingContext2D, cameraX: number, width: number, height: number, zone: GameZone = 'overworld') {
  if (zone === 'underground') {
    // Classic pitch black underground cavern
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, width, height);

    // Subtle background cavern pillars
    ctx.fillStyle = '#0d1527';
    for (let i = 0; i < 6; i++) {
      const px = i * 160 - (cameraX * 0.2) % 160;
      ctx.fillRect(px, 40, 40, height - 80);
    }
    return;
  }

  // Overworld sky: warm morning gradient (original look)
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#8ecae6');
  sky.addColorStop(0.7, '#ffe8c2');
  sky.addColorStop(1, '#ffd6a5');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Far pine-tree ridge
  const ridgeOffset = -(cameraX * 0.15) % 240;
  ctx.fillStyle = '#9cc5a1';
  for (let i = -1; i < Math.ceil(width / 40) + 6; i++) {
    const tx = ridgeOffset + i * 40;
    const th = 60 + ((i * 37) % 5) * 10;
    ctx.beginPath();
    ctx.moveTo(tx, height - 50);
    ctx.lineTo(tx + 20, height - 50 - th);
    ctx.lineTo(tx + 40, height - 50);
    ctx.closePath();
    ctx.fill();
  }

  // Near pine trees
  const treeOffset = -(cameraX * 0.35) % 300;
  for (let i = -1; i < Math.ceil(width / 150) + 3; i++) {
    const tx = treeOffset + i * 150 + 30;
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(tx + 16, height - 80, 8, 30);
    ctx.fillStyle = '#2d6a4f';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(tx - 4 + k * 4, height - 70 - k * 22);
      ctx.lineTo(tx + 20, height - 112 - k * 22);
      ctx.lineTo(tx + 44 - k * 4, height - 70 - k * 22);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Long streaky clouds
  const cloudOffset = -(cameraX * 0.1) % 500;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = -1; i < Math.ceil(width / 250) + 3; i++) {
    const cx = cloudOffset + i * 250;
    const cy = 50 + (i % 2) * 40;
    ctx.beginPath();
    ctx.roundRect(cx, cy, 120, 12, 6);
    ctx.roundRect(cx + 30, cy - 10, 80, 10, 5);
    ctx.fill();
  }
}

export function drawPlatforms(ctx: CanvasRenderingContext2D, platforms: Platform[], timeMs: number = 0) {
  platforms.forEach((p) => {
    if (p.type === 'pipe') {
      // Hollow tree stump (original): bark body, ringed top, moss tufts
      ctx.fillStyle = '#7a4a24';
      ctx.fillRect(p.x, p.y + 10, p.w, p.h - 10);
      ctx.fillStyle = '#5c3518';
      for (let bx = p.x + 6; bx < p.x + p.w - 2; bx += 10) {
        ctx.fillRect(bx, p.y + 14, 3, p.h - 18);
      }
      ctx.strokeStyle = '#3b210d';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y + 10, p.w, p.h - 10);
      // Cut top with rings
      ctx.fillStyle = '#d9a86c';
      ctx.beginPath();
      ctx.ellipse(p.x + p.w / 2, p.y + 10, p.w / 2 + 3, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#a8743e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(p.x + p.w / 2, p.y + 10, p.w / 3, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#2d1a0b';
      ctx.beginPath();
      ctx.ellipse(p.x + p.w / 2, p.y + 10, p.w / 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Moss tufts
      ctx.fillStyle = '#6dbb4a';
      ctx.fillRect(p.x - 2, p.y + 16, 8, 4);
      ctx.fillRect(p.x + p.w - 7, p.y + 22, 9, 4);

      // If this stump is a warp hole, draw a pulsing arrow hint
      if (p.isWarpPipe) {
        const bounce = Math.sin(timeMs * 0.008) * 4;
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        // Downward arrow
        ctx.moveTo(p.x + p.w / 2, p.y - 10 + bounce);
        ctx.lineTo(p.x + p.w / 2 - 8, p.y - 20 + bounce);
        ctx.lineTo(p.x + p.w / 2 + 8, p.y - 20 + bounce);
        ctx.closePath();
        ctx.fill();

        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('▼ 鑽進樹洞', p.x + p.w / 2, p.y - 24 + bounce);
      }
    } else if (p.type === 'underground_brick') {
      // Blue subterranean bricks
      ctx.fillStyle = '#0058a0';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#002040';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);

      const brickSize = 30;
      const count = Math.floor(p.w / brickSize);
      ctx.fillStyle = '#0080d0';
      for (let b = 0; b < count; b++) {
        const bx = p.x + b * brickSize;
        ctx.fillRect(bx + 2, p.y + 2, brickSize - 4, p.h - 4);
      }
    } else if (p.type === 'underground_ground') {
      // Blue stone floor
      ctx.fillStyle = '#004080';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#0070c0';
      ctx.fillRect(p.x, p.y, p.w, 8);
      ctx.strokeStyle = '#001830';
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    } else if (p.type === 'brick') {
      // Wooden plank platform (original)
      ctx.fillStyle = '#c99a5b';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#a8743e';
      for (let ly = p.y + 6; ly < p.y + p.h; ly += 10) {
        ctx.fillRect(p.x, ly, p.w, 2);
      }
      ctx.fillStyle = '#5c3a1e';
      for (let nx = p.x + 6; nx < p.x + p.w - 3; nx += 24) {
        ctx.fillRect(nx, p.y + 3, 2, 2);
      }
      ctx.strokeStyle = '#5c3a1e';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    } else {
      ctx.fillStyle = '#9c6644';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#7f5539';
      for (let sx = p.x + 10; sx < p.x + p.w; sx += 34) ctx.fillRect(sx, p.y + 20, 6, 4);
      ctx.fillStyle = '#74c69d';
      ctx.fillRect(p.x, p.y, p.w, 8);
      ctx.fillStyle = '#52b788';
      for (let gx = p.x; gx < p.x + p.w; gx += 12) ctx.fillRect(gx, p.y + 8, 6, 3);
    }
  });
}

export function drawMysteryBlocks(ctx: CanvasRenderingContext2D, blocks: MysteryBlock[], timeMs: number) {
  blocks.forEach((b) => {
    const yPos = b.y - b.bumpOffset;
    if (b.hit) {
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(b.x, yPos, b.w, b.h);
      ctx.strokeStyle = '#4a2810';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, yPos, b.w, b.h);
    } else {
      // Rune crystal block (original)
      const glow = (Math.sin(timeMs * 0.006) + 1) / 2;
      ctx.fillStyle = '#1f6f78';
      ctx.fillRect(b.x, yPos, b.w, b.h);
      ctx.strokeStyle = '#0b2f33';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, yPos, b.w, b.h);
      ctx.fillStyle = `rgba(127, 255, 212, ${0.55 + glow * 0.45})`;
      const cx = b.x + b.w / 2;
      const cy = yPos + b.h / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 6, cy);
      ctx.lineTo(cx, cy + 8);
      ctx.lineTo(cx - 6, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0b2f33';
      ctx.fillRect(cx - 1, cy - 3, 2, 6);
    }
  });
}

export function drawCoins(ctx: CanvasRenderingContext2D, coins: Coin[], timeSec: number) {
  coins.forEach((c) => {
    if (c.collected) return;
    const spin = Math.abs(Math.sin(timeSec * 5 + c.spinOffset));
    const width = Math.max(3, 14 * spin);

    ctx.save();
    ctx.translate(c.x + 8, c.y + 8);
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.ellipse(0, 0, width / 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  });
}

export function drawEnemies(ctx: CanvasRenderingContext2D, enemies: Enemy[], timeSec: number) {
  enemies.forEach((enemy) => {
    if (!enemy.alive && !enemy.squished) return;

    const cx = enemy.x + enemy.w / 2;
    if (enemy.squished) {
      ctx.fillStyle = '#6a3d9a';
      ctx.beginPath();
      ctx.ellipse(cx, enemy.y + enemy.h - 4, enemy.w / 2, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Thorn Beetle: purple dome shell with spikes and one big eye
    const step = Math.sin(timeSec * 10) > 0;
    const baseY = enemy.y + enemy.h - 5;
    ctx.fillStyle = '#6a3d9a';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 6, enemy.w / 2, enemy.h / 2 + 2, 0, Math.PI, 0);
    ctx.lineTo(enemy.x + enemy.w, baseY);
    ctx.lineTo(enemy.x, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2e1547';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Spikes
    ctx.fillStyle = '#e0d4f5';
    for (let i = -1; i <= 1; i++) {
      const sx = cx + i * 8;
      ctx.beginPath();
      ctx.moveTo(sx - 3, enemy.y + 6 + Math.abs(i) * 3);
      ctx.lineTo(sx, enemy.y - 2 + Math.abs(i) * 3);
      ctx.lineTo(sx + 3, enemy.y + 6 + Math.abs(i) * 3);
      ctx.closePath();
      ctx.fill();
    }
    // Single eye
    ctx.fillStyle = '#fff6a8';
    ctx.beginPath();
    ctx.arc(cx, baseY - 10, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a0d26';
    ctx.fillRect(cx - 1, baseY - 13, 3, 6);
    // Legs
    ctx.fillStyle = '#2e1547';
    const o = step ? 2 : -2;
    ctx.fillRect(enemy.x + 3 + o, baseY, 4, 5);
    ctx.fillRect(cx - 2, baseY, 4, 5);
    ctx.fillRect(enemy.x + enemy.w - 7 - o, baseY, 4, 5);
  });
}

export function drawMushroom(ctx: CanvasRenderingContext2D, m: MushroomItem) {
  // Sun Berry power-up (original)
  if (!m.active) return;
  const y = m.emerging ? m.emergeY : m.y;
  const cx = m.x + m.w / 2;
  const cy = y + 13;

  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b86e00';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff1b8';
  ctx.beginPath();
  ctx.arc(cx - 4, cy - 4, 3, 0, Math.PI * 2);
  ctx.fill();
  // Leaf + stem
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.ellipse(cx + 5, cy - 11, 6, 3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(cx - 1, cy - 14, 2, 5);
}

export function drawPlayer(ctx: CanvasRenderingContext2D, p: Player, isWon: boolean) {
  if (p.isInvulnerable && Math.floor(p.invulnerableTimer * 20) % 2 === 0) {
    return;
  }

  ctx.save();
  ctx.translate(p.x, p.y);

  if (p.facing === 'left') {
    ctx.translate(p.w, 0);
    ctx.scale(-1, 1);
  }

  // Pip the sprout kid (original character)
  const w = p.w;
  const h = p.h;
  const isJumping = !p.isGrounded;
  const run = !isJumping && Math.abs(p.vx) > 0.2 && Math.floor(Date.now() / 120) % 2 === 0;
  const leaf = p.isSuper ? '#ffb703' : '#52b788';
  const leafDark = p.isSuper ? '#b86e00' : '#2d6a4f';

  // Sprout leaves on top of the head
  ctx.fillStyle = leaf;
  ctx.strokeStyle = leafDark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(w / 2 - 5, h * 0.1, 6, 3, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(w / 2 + 6, h * 0.08, 7, 3.5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = leafDark;
  ctx.fillRect(w / 2 - 1, h * 0.1, 2, h * 0.12);

  // Round head (pale bean shape)
  ctx.fillStyle = '#f4e3c1';
  ctx.strokeStyle = '#5a4630';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.36, w / 2 - 1, h * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Big eye + blush
  ctx.fillStyle = '#1b1b1b';
  ctx.beginPath();
  ctx.ellipse(w * 0.66, h * 0.34, 2.2, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(w * 0.66, h * 0.31, 1, 1);
  ctx.fillStyle = '#f4978e';
  ctx.fillRect(w * 0.74, h * 0.41, 4, 2);

  // Scarf
  ctx.fillStyle = '#e76f51';
  ctx.fillRect(3, h * 0.5, w - 6, h * 0.07);
  ctx.fillRect(2, h * 0.53, 5, h * (isJumping ? 0.08 : 0.14));

  // Tunic
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.moveTo(5, h * 0.57);
  ctx.lineTo(w - 5, h * 0.57);
  ctx.lineTo(w - 3, h * 0.82);
  ctx.lineTo(3, h * 0.82);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1d3557';
  ctx.stroke();
  // Satchel strap
  ctx.fillStyle = '#a8743e';
  ctx.fillRect(w * 0.3, h * 0.57, 3, h * 0.25);

  // Boots
  ctx.fillStyle = '#6b4226';
  if (isJumping) {
    ctx.fillRect(3, h * 0.82, 9, h * 0.13);
    ctx.fillRect(w - 12, h * 0.78, 9, h * 0.13);
  } else if (run) {
    ctx.fillRect(1, h * 0.84, 10, h * 0.16);
    ctx.fillRect(w - 10, h * 0.84, 10, h * 0.16);
  } else {
    ctx.fillRect(4, h * 0.84, 9, h * 0.16);
    ctx.fillRect(w - 13, h * 0.84, 9, h * 0.16);
  }

  if (isWon) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('♪', w / 2, -4);
  }

  ctx.restore();
}

export function drawGoal(ctx: CanvasRenderingContext2D, goal: GoalFlag) {
  // Bell tower goal (original): wooden post, bell, and banner that slides down
  ctx.fillStyle = '#5c3a1e';
  ctx.fillRect(goal.x - 6, goal.y + goal.h - 16, goal.w + 12, 16);
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(goal.x, goal.y, goal.w, goal.h - 16);
  ctx.strokeStyle = '#3b210d';
  ctx.lineWidth = 1;
  for (let ry = goal.y + 10; ry < goal.y + goal.h - 16; ry += 18) {
    ctx.beginPath();
    ctx.moveTo(goal.x, ry);
    ctx.lineTo(goal.x + goal.w, ry);
    ctx.stroke();
  }

  // Bell on top
  ctx.fillStyle = '#e9c46a';
  ctx.strokeStyle = '#8a6d1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(goal.x + goal.w / 2 - 9, goal.y - 2);
  ctx.quadraticCurveTo(goal.x + goal.w / 2 - 8, goal.y - 20, goal.x + goal.w / 2, goal.y - 20);
  ctx.quadraticCurveTo(goal.x + goal.w / 2 + 8, goal.y - 20, goal.x + goal.w / 2 + 9, goal.y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Banner (moves with flagY)
  ctx.fillStyle = '#e76f51';
  ctx.fillRect(goal.x + goal.w, goal.flagY, 30, 22);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(goal.x + goal.w + 15, goal.flagY + 11, 5, 0, Math.PI * 2);
  ctx.fill();

  // Treehouse cottage at the end of the level
  const hx = 2170;
  const hy = 230;
  const hw = 120;
  const hh = 120;
  ctx.fillStyle = '#8d6e4f';
  ctx.fillRect(hx + 10, hy + 30, hw - 20, hh - 30);
  ctx.strokeStyle = '#3b210d';
  ctx.lineWidth = 2;
  ctx.strokeRect(hx + 10, hy + 30, hw - 20, hh - 30);
  // Leafy roof
  ctx.fillStyle = '#40916c';
  ctx.beginPath();
  ctx.ellipse(hx + hw / 2, hy + 26, hw / 2 + 8, 34, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#52b788';
  ctx.beginPath();
  ctx.ellipse(hx + hw / 2 - 20, hy + 14, 24, 16, 0, Math.PI, 0);
  ctx.fill();
  // Round door + window
  ctx.fillStyle = '#2d1a0b';
  ctx.beginPath();
  ctx.arc(hx + hw / 2, hy + hh - 24, 16, Math.PI, 0);
  ctx.rect(hx + hw / 2 - 16, hy + hh - 24, 32, 24);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(hx + 30, hy + 56, 8, 0, Math.PI * 2);
  ctx.fill();
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach((p) => {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.text) {
      ctx.fillStyle = p.color;
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.restore();
  });
}
