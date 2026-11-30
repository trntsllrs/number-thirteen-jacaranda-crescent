export class StreetRenderer {
  constructor(canvas, houses) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.houses = houses;

    this.cameraX = 1050;
    this.zoom = 1.0;
    this.isDragging = false;
    this.dragStartX = 0;
    this.cameraStartX = 0;

    this.playerX = 1280;
    this.targetPlayerX = 1280;

    this.petals = Array.from({ length: 48 }, () => ({
      x: Math.random() * 2400,
      y: Math.random() * 600,
      size: 2.5 + Math.random() * 3,
      speedX: 12 + Math.random() * 18,
      speedY: 8 + Math.random() * 12,
      phase: Math.random() * Math.PI * 2
    }));

    this.bmxKids = [
      { x: 200, speed: 68, color: '#e06c53', dir: 1 },
      { x: 1650, speed: 54, color: '#5fa8d3', dir: -1 }
    ];

    this.hoveredHouse = null;
    this.hoveredRoom = null;
    this.timeSec = 0;

    this.bindEvents();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  focusOnHouse(houseNumber) {
    const h = this.houses.find((item) => item.number === houseNumber);
    if (h) {
      this.cameraX = h.x + h.width / 2 - (this.canvas.width / 2) / this.zoom;
    }
  }

  bindEvents() {
    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.dragStartX = e.clientX;
      this.cameraStartX = this.cameraX;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isDragging) {
        const dx = (e.clientX - this.dragStartX) / this.zoom;
        this.cameraX = Math.max(-100, Math.min(2100, this.cameraStartX - dx));
      }
      this.updateHover(e.clientX, e.clientY);
    });

    window.addEventListener('mouseup', (e) => {
      const moved = Math.abs(e.clientX - this.dragStartX);
      this.isDragging = false;
      if (moved < 6 && this.onWorldClick) {
        const worldX = this.screenToWorldX(e.clientX);
        this.targetPlayerX = Math.max(80, Math.min(2120, worldX));
        this.onWorldClick(this.hoveredHouse, this.hoveredRoom);
      }
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          this.cameraX = Math.max(-100, Math.min(2100, this.cameraX + e.deltaX / this.zoom));
        } else {
          const factor = e.deltaY > 0 ? 0.92 : 1.08;
          this.zoom = Math.max(0.65, Math.min(1.55, this.zoom * factor));
        }
      },
      { passive: false }
    );
  }

  screenToWorldX(screenX) {
    return screenX / this.zoom + this.cameraX;
  }

  updateHover(clientX, clientY) {
    const worldX = this.screenToWorldX(clientX);
    const groundY = this.canvas.height * 0.74;
    const worldY = clientY / this.zoom;

    this.hoveredHouse = null;
    this.hoveredRoom = null;

    for (const h of this.houses) {
      if (worldX >= h.x - 10 && worldX <= h.x + h.width + 130 && worldY <= groundY + 30) {
        this.hoveredHouse = h;
        for (const r of h.rooms) {
          const rx = h.x + r.xOffset;
          if (worldX >= rx && worldX <= rx + r.width) {
            this.hoveredRoom = r;
            break;
          }
        }
        break;
      }
    }
  }

  getSkyPalette(hour) {
    if (hour < 5.5) {
      return { top: '#0e1428', bottom: '#232d4b', sunAlpha: 0.05, windowGlow: 0.9 };
    }
    if (hour < 7.5) {
      return { top: '#3c527a', bottom: '#f2a663', sunAlpha: 0.45, windowGlow: 0.5 };
    }
    if (hour < 16.5) {
      return { top: '#4a8fe7', bottom: '#b8e0f6', sunAlpha: 0.85, windowGlow: 0.08 };
    }
    if (hour < 19.2) {
      return { top: '#464d77', bottom: '#f4975c', sunAlpha: 0.65, windowGlow: 0.65 };
    }
    return { top: '#11162b', bottom: '#222842', sunAlpha: 0.05, windowGlow: 0.95 };
  }

  update(dt, hour) {
    this.timeSec += dt;

    const dx = this.targetPlayerX - this.playerX;
    if (Math.abs(dx) > 2) {
      this.playerX += Math.sign(dx) * Math.min(Math.abs(dx), 210 * dt);
    }

    const wind = Math.sin(this.timeSec * 0.8) * 0.5 + 0.8;
    for (const p of this.petals) {
      p.x += p.speedX * wind * dt;
      p.y += (p.speedY + Math.sin(this.timeSec * 2 + p.phase) * 6) * dt;
      if (p.x > 2350) p.x = -50;
      if (p.y > this.canvas.height * 0.84) {
        p.y = 40;
        p.x = Math.random() * 2300;
      }
    }

    const kidsOut = (hour >= 7.5 && hour <= 8.5) || (hour >= 15.25 && hour <= 18.5);
    if (kidsOut) {
      for (const kid of this.bmxKids) {
        kid.x += kid.speed * kid.dir * dt;
        if (kid.x > 2250) kid.dir = -1;
        if (kid.x < 40) kid.dir = 1;
      }
    }
  }

  render(hour) {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;
    const palette = this.getSkyPalette(hour);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.8);
    skyGrad.addColorStop(0, palette.top);
    skyGrad.addColorStop(1, palette.bottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = `rgba(255, 248, 236, ${0.18 + palette.sunAlpha * 0.35})`;
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 420 + this.timeSec * 6 - this.cameraX * 0.2) % (w + 400)) - 150;
      const cy = 95 + (i % 3) * 38;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy - 10, 56, 0, Math.PI * 2);
      ctx.arc(cx + 82, cy + 4, 42, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.cameraX, 0);

    const groundY = (h * 0.74) / this.zoom;

    ctx.fillStyle = hour >= 19.2 || hour < 5.5 ? '#1b2836' : '#658b78';
    ctx.beginPath();
    ctx.moveTo(-200, groundY);
    for (let x = -200; x <= 2500; x += 180) {
      ctx.quadraticCurveTo(x + 90, groundY - 95 - Math.sin(x * 0.01) * 28, x + 180, groundY);
    }
    ctx.fill();

    this.drawPowerlinesAndMagpies(ctx, groundY, hour);

    for (const house of this.houses) {
      this.drawHouseCutaway(ctx, house, groundY, hour, palette.windowGlow);
    }

    ctx.fillStyle = hour >= 19.2 || hour < 5.5 ? '#203329' : '#58824c';
    ctx.fillRect(-200, groundY, 2700, 32);

    ctx.strokeStyle = hour >= 19.2 || hour < 5.5 ? '#2d4739' : '#74a85c';
    ctx.lineWidth = 2;
    for (let gx = -100; gx < 2350; gx += 16) {
      const sway = Math.sin(this.timeSec * 2.4 + gx * 0.05) * 4;
      ctx.beginPath();
      ctx.moveTo(gx, groundY + 4);
      ctx.lineTo(gx + sway, groundY - 7);
      ctx.stroke();
    }

    ctx.fillStyle = '#33363f';
    ctx.fillRect(-200, groundY + 32, 2700, 140);

    ctx.strokeStyle = 'rgba(245, 238, 220, 0.45)';
    ctx.setLineDash([28, 24]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-200, groundY + 86);
    ctx.lineTo(2500, groundY + 86);
    ctx.stroke();
    ctx.setLineDash([]);

    const kidsOut = (hour >= 7.5 && hour <= 8.5) || (hour >= 15.25 && hour <= 18.5);
    if (kidsOut) {
      for (const kid of this.bmxKids) {
        this.drawBmxKid(ctx, kid.x, groundY + 62, kid.color, kid.dir);
      }
    }

    this.drawCharacter(
      ctx,
      this.playerX,
      groundY + 18,
      '#2d2926',
      '#e8b35a',
      'YOU (No. 13)',
      true
    );

    ctx.fillStyle = 'rgba(176, 136, 242, 0.78)';
    for (const p of this.petals) {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, p.phase, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawPowerlinesAndMagpies(ctx, groundY, hour) {
    const poleY = groundY - 295;
    ctx.strokeStyle = 'rgba(30, 32, 38, 0.55)';
    ctx.lineWidth = 1.4;

    for (let px = 80; px <= 2200; px += 520) {
      ctx.fillStyle = '#4a3d33';
      ctx.fillRect(px - 4, poleY, 8, 300);
      ctx.fillRect(px - 22, poleY + 12, 44, 5);

      ctx.beginPath();
      ctx.moveTo(px, poleY + 14);
      ctx.quadraticCurveTo(px + 260, poleY + 42, px + 520, poleY + 14);
      ctx.stroke();

      this.drawMagpie(ctx, px + 140, poleY + 25, hour);
      this.drawMagpie(ctx, px + 165, poleY + 26, hour);
    }
  }

  drawMagpie(ctx, x, y, hour) {
    const bob = Math.sin(this.timeSec * 3 + x) * 1.2;
    ctx.fillStyle = '#181a1f';
    ctx.beginPath();
    ctx.ellipse(x, y - 5 + bob, 6, 4.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4f4f6';
    ctx.fillRect(x - 3, y - 8 + bob, 5, 3);
    ctx.fillStyle = '#cfd4dc';
    ctx.beginPath();
    ctx.moveTo(x + 5, y - 6 + bob);
    ctx.lineTo(x + 11, y - 5 + bob);
    ctx.lineTo(x + 5, y - 3 + bob);
    ctx.fill();
  }

  drawHouseCutaway(ctx, house, groundY, hour, windowGlow) {
    const floorHeight = 96;
    const totalHeight = house.floors * floorHeight;
    const topY = groundY - totalHeight;
    const isHovered = this.hoveredHouse && this.hoveredHouse.number === house.number;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(house.x + 8, topY + 6, house.width, totalHeight);

    ctx.fillStyle = house.wallColor;
    ctx.fillRect(house.x, topY, house.width, totalHeight);

    ctx.fillStyle = house.roofColor;
    ctx.beginPath();
    ctx.moveTo(house.x - 16, topY);
    ctx.lineTo(house.x + house.width / 2, topY - 48);
    ctx.lineTo(house.x + house.width + 16, topY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1d2026';
    ctx.fillRect(house.x + house.width / 2 - 20, topY - 26, 40, 18);
    ctx.fillStyle = '#f5d28c';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`No. ${house.number}`, house.x + house.width / 2, topY - 13);

    for (const room of house.rooms) {
      if (room.isYard) {
        this.drawYardProp(ctx, house.x + room.xOffset, groundY, house.yardProp);
        continue;
      }

      const ry = groundY - (room.floor + 1) * floorHeight + 8;
      const rh = floorHeight - 14;
      const rx = house.x + room.xOffset;

      ctx.fillStyle = '#2c2623';
      ctx.fillRect(rx, ry, room.width, rh);

      const lampGrad = ctx.createRadialGradient(
        rx + room.width / 2,
        ry + 16,
        8,
        rx + room.width / 2,
        ry + rh / 2,
        room.width * 0.75
      );
      lampGrad.addColorStop(0, `rgba(255, 214, 138, ${0.26 + windowGlow * 0.48})`);
      lampGrad.addColorStop(1, 'rgba(255, 190, 105, 0.05)');
      ctx.fillStyle = lampGrad;
      ctx.fillRect(rx, ry, room.width, rh);

      ctx.fillStyle = 'rgba(255, 240, 215, 0.16)';
      ctx.fillRect(rx + 14, ry + rh - 22, 42, 22);
      ctx.fillRect(rx + room.width - 48, ry + rh - 34, 32, 34);

      ctx.fillStyle = 'rgba(255, 245, 228, 0.55)';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(room.label, rx + 8, ry + 14);
    }

    for (const occ of house.occupants) {
      if (occ.id === 'player') continue;
      const slot =
        occ.schedule.find((s) => hour >= s.startHour && hour < s.endHour) || occ.schedule[0];
      if (slot.room === 'street_away') continue;

      const room = house.rooms.find((r) => r.id === slot.room) || house.rooms[0];
      const charX = house.x + room.xOffset + room.width * 0.52;
      const charY = room.isYard ? groundY : groundY - room.floor * floorHeight - 6;
      this.drawCharacter(ctx, charX, charY, occ.hairColor, occ.shirtColor, occ.name, false);
    }

    if (isHovered) {
      ctx.strokeStyle = '#e8b35a';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(house.x - 2, topY - 2, house.width + 4, totalHeight + 4);
    }
  }

  drawYardProp(ctx, x, groundY, propType) {
    const sway = Math.sin(this.timeSec * 2.1 + x) * 5;
    if (propType === 'hills_hoist') {
      ctx.strokeStyle = '#b8c0c8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 48, groundY);
      ctx.lineTo(x + 48, groundY - 76);
      ctx.moveTo(x + 14, groundY - 76);
      ctx.lineTo(x + 82, groundY - 76);
      ctx.stroke();

      const colors = ['#f4f1ea', '#8ecae6', '#ffb703'];
      colors.forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(x + 22 + idx * 20, groundY - 75);
        ctx.lineTo(x + 34 + idx * 20, groundY - 75);
        ctx.lineTo(x + 36 + idx * 20 + sway, groundY - 52);
        ctx.lineTo(x + 22 + idx * 20 + sway, groundY - 54);
        ctx.closePath();
        ctx.fill();
      });
    } else if (propType === 'jacaranda') {
      ctx.fillStyle = '#5c4738';
      ctx.fillRect(x + 44, groundY - 68, 10, 68);
      ctx.fillStyle = 'rgba(150, 110, 224, 0.88)';
      ctx.beginPath();
      ctx.arc(x + 48 + sway * 0.5, groundY - 84, 38, 0, Math.PI * 2);
      ctx.arc(x + 24 + sway * 0.4, groundY - 72, 26, 0, Math.PI * 2);
      ctx.arc(x + 72 + sway * 0.4, groundY - 72, 26, 0, Math.PI * 2);
      ctx.fill();
    } else if (propType === 'veggie_patch') {
      ctx.fillStyle = '#5e432c';
      ctx.fillRect(x + 12, groundY - 14, 78, 14);
      ctx.fillStyle = '#6da34d';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(x + 24 + i * 18, groundY - 18, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawCharacter(ctx, x, footY, hairColor, shirtColor, label, isPlayer) {
    const hairSway = Math.sin(this.timeSec * 3.2 + x) * 2.5;
    ctx.fillStyle = shirtColor;
    ctx.fillRect(x - 7, footY - 28, 14, 18);
    ctx.fillStyle = '#2b303a';
    ctx.fillRect(x - 6, footY - 10, 5, 10);
    ctx.fillRect(x + 1, footY - 10, 5, 10);
    ctx.fillStyle = '#f2cbb0';
    ctx.beginPath();
    ctx.arc(x, footY - 35, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(x, footY - 37, 7.5, Math.PI, Math.PI * 2);
    ctx.lineTo(x + 9 + hairSway, footY - 31);
    ctx.lineTo(x - 7, footY - 33);
    ctx.fill();

    ctx.font = isPlayer ? 'bold 10px sans-serif' : '9px sans-serif';
    ctx.fillStyle = isPlayer ? '#ffd166' : 'rgba(255, 248, 236, 0.85)';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, footY - 47);
  }

  drawBmxKid(ctx, x, y, shirtColor, dir) {
    ctx.strokeStyle = '#181a1f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x - 10, y, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 10, y, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e8b35a';
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x, y - 9);
    ctx.lineTo(x + 10, y);
    ctx.stroke();
    ctx.fillStyle = shirtColor;
    ctx.fillRect(x - 4, y - 22, 8, 12);
    ctx.fillStyle = '#f2cbb0';
    ctx.beginPath();
    ctx.arc(x + dir * 2, y - 27, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}
