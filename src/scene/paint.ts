import * as THREE from "three";

const texture = (width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not paint a scene texture");
  draw(ctx);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
};

export const pitchMap = () =>
  texture(1600, 1000, (ctx) => {
    for (let x = 0; x < 1600; x += 8) {
      const stripe = Math.floor(x / 80) % 2 === 0;
      ctx.fillStyle = stripe ? "#1a7a34" : "#21883c";
      ctx.fillRect(x, 0, 8, 1000);
      if (x % 40 === 0) {
        ctx.fillStyle = "rgba(255,255,255,0.03)";
        ctx.fillRect(x, 0, 2, 1000);
      }
    }
    ctx.strokeStyle = "#f4f7f2";
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, 1528, 928);
    ctx.beginPath();
    ctx.moveTo(800, 36);
    ctx.lineTo(800, 964);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(800, 500, 130, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(800, 500, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#f4f7f2";
    ctx.fill();
    ctx.strokeRect(36, 250, 230, 500);
    ctx.strokeRect(1334, 250, 230, 500);
    ctx.strokeRect(36, 370, 90, 260);
    ctx.strokeRect(1474, 370, 90, 260);
    ctx.beginPath();
    ctx.arc(210, 500, 4, 0, Math.PI * 2);
    ctx.arc(1390, 500, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(36, 36, 28, 0, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1564, 36, 28, Math.PI / 2, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(36, 964, 28, -Math.PI / 2, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1564, 964, 28, Math.PI, Math.PI * 1.5);
    ctx.stroke();
  });

export const netMap = () =>
  texture(256, 256, (ctx) => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(236, 240, 236, 0.85)";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 256; i += 18) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  });
