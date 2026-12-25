import { useState } from 'react';
import { Flame, FlaskConical, Share2, Sparkles, Trophy, Download } from 'lucide-react';
import { getLevel } from '@/lib/progression';
import { TRICKS } from '@/lib/desmos-presets';
import type { ProgressState } from '@/lib/storage';

const CARD_WIDTH = 800;
const CARD_HEIGHT = 450;

function getTopDesmosTrick(progress: ProgressState) {
  const checked = TRICKS.filter((t) => progress.desmosChecks.includes(t.id));
  const lastChecked = checked[checked.length - 1];
  return lastChecked ?? TRICKS[0]!;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

async function renderProgressCardPng(progress: ProgressState): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const level = getLevel(progress.xp);
  const topTrick = getTopDesmosTrick(progress);
  const hasMasteredTrick = progress.desmosChecks.length > 0;

  // Soft lavender pastel gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  bg.addColorStop(0, '#EBE3F7');
  bg.addColorStop(0.55, '#F5EAF6');
  bg.addColorStop(1, '#FCECF2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Subtle decorative pastel orbs
  ctx.fillStyle = 'rgba(139, 108, 200, 0.10)';
  ctx.beginPath();
  ctx.arc(715, 75, 110, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(232, 160, 191, 0.16)';
  ctx.beginPath();
  ctx.arc(85, 395, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(170, 224, 198, 0.18)';
  ctx.beginPath();
  ctx.arc(655, 385, 70, 0, Math.PI * 2);
  ctx.fill();

  // Inner rounded white card
  ctx.save();
  ctx.shadowColor = 'rgba(92, 66, 148, 0.10)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  drawRoundedRect(ctx, 40, 36, 720, 378, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, 40, 36, 720, 378, 28);
  ctx.strokeStyle = 'rgba(139, 108, 200, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Sparkle accents
  ctx.fillStyle = '#8B6CC8';
  ctx.font = '700 22px Quicksand, Nunito, system-ui, sans-serif';
  ctx.fillText('✦', 706, 86);
  ctx.fillStyle = '#D97B9D';
  ctx.font = '700 16px Quicksand, Nunito, system-ui, sans-serif';
  ctx.fillText('✧', 682, 108);

  // Brand icon + app name
  const icon = await loadImage('/favicon.png');
  if (icon) {
    ctx.save();
    drawRoundedRect(ctx, 76, 68, 58, 58, 16);
    ctx.clip();
    ctx.drawImage(icon, 76, 68, 58, 58);
    ctx.restore();
    drawRoundedRect(ctx, 76, 68, 58, 58, 16);
    ctx.strokeStyle = 'rgba(139, 108, 200, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    drawRoundedRect(ctx, 76, 68, 58, 58, 16);
    ctx.fillStyle = '#EFE9F8';
    ctx.fill();
    ctx.fillStyle = '#7353BA';
    ctx.font = '800 26px Quicksand, Nunito, system-ui, sans-serif';
    ctx.fillText('S', 96, 106);
  }

  ctx.fillStyle = '#3B2F4D';
  ctx.font = '800 30px Quicksand, Nunito, system-ui, sans-serif';
  const brandPrefix = 'SAT Sprint';
  ctx.fillText(brandPrefix, 150, 97);
  const prefixWidth = ctx.measureText(brandPrefix).width;
  ctx.fillStyle = '#7353BA';
  ctx.fillText('.', 150 + prefixWidth, 97);

  ctx.fillStyle = '#7A6E8C';
  ctx.font = '600 14px Nunito, system-ui, sans-serif';
  ctx.fillText('Small steps. Big scores.', 150, 120);

  // Top-right badge pill
  drawRoundedRect(ctx, 518, 76, 154, 34, 17);
  ctx.fillStyle = '#F2ECFA';
  ctx.fill();
  ctx.fillStyle = '#7353BA';
  ctx.font = '800 12px Nunito, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PROGRESS SNAPSHOT', 595, 97);
  ctx.textAlign = 'left';

  // Three pastel stat tiles
  const tileY = 158;
  const tileH = 148;
  const tileW = 204;
  const gap = 18;
  const startX = 76;

  // Tile 1: Level & XP
  drawRoundedRect(ctx, startX, tileY, tileW, tileH, 20);
  ctx.fillStyle = '#F1EBF9';
  ctx.fill();
  ctx.strokeStyle = 'rgba(115, 83, 186, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#7353BA';
  ctx.font = '800 11px Nunito, system-ui, sans-serif';
  ctx.fillText('LEVEL & XP', startX + 20, tileY + 32);

  ctx.fillStyle = '#3B2F4D';
  ctx.font = '800 28px Quicksand, Nunito, system-ui, sans-serif';
  ctx.fillText(`Level ${level.number}`, startX + 20, tileY + 72);

  ctx.fillStyle = '#7353BA';
  ctx.font = '700 16px Nunito, system-ui, sans-serif';
  ctx.fillText(truncateText(ctx, level.name, tileW - 40), startX + 20, tileY + 100);

  ctx.fillStyle = '#6A5C7E';
  ctx.font = '700 14px Nunito, system-ui, sans-serif';
  ctx.fillText(`${level.xp} XP total`, startX + 20, tileY + 128);

  // Tile 2: Streak
  const tile2X = startX + tileW + gap;
  drawRoundedRect(ctx, tile2X, tileY, tileW, tileH, 20);
  ctx.fillStyle = '#FBECE4';
  ctx.fill();
  ctx.strokeStyle = 'rgba(205, 108, 134, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#B85B7B';
  ctx.font = '800 11px Nunito, system-ui, sans-serif';
  ctx.fillText('STUDY STREAK', tile2X + 20, tileY + 32);

  ctx.fillStyle = '#3B2F4D';
  ctx.font = '800 40px Quicksand, Nunito, system-ui, sans-serif';
  ctx.fillText(`${progress.streak}`, tile2X + 20, tileY + 86);

  ctx.fillStyle = '#B85B7B';
  ctx.font = '700 16px Nunito, system-ui, sans-serif';
  ctx.fillText(progress.streak === 1 ? 'day in a row' : 'days in a row', tile2X + 20, tileY + 114);

  ctx.fillStyle = '#7A6E8C';
  ctx.font = '600 12px Nunito, system-ui, sans-serif';
  ctx.fillText(
    progress.streak > 0 ? 'Consistency is paying off' : 'Ready for day one',
    tile2X + 20,
    tileY + 134,
  );

  // Tile 3: Top Desmos Trick
  const tile3X = tile2X + tileW + gap;
  drawRoundedRect(ctx, tile3X, tileY, tileW, tileH, 20);
  ctx.fillStyle = '#E8F6EE';
  ctx.fill();
  ctx.strokeStyle = 'rgba(65, 138, 102, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#3A7D5C';
  ctx.font = '800 11px Nunito, system-ui, sans-serif';
  ctx.fillText('TOP DESMOS TRICK', tile3X + 20, tileY + 32);

  ctx.fillStyle = '#2D4B3C';
  ctx.font = '800 22px Quicksand, Nunito, system-ui, sans-serif';
  ctx.fillText(truncateText(ctx, topTrick.title, tileW - 40), tile3X + 20, tileY + 74);

  ctx.fillStyle = '#3A7D5C';
  ctx.font = '700 14px Nunito, system-ui, sans-serif';
  ctx.fillText(truncateText(ctx, topTrick.subtitle, tileW - 40), tile3X + 20, tileY + 102);

  ctx.fillStyle = '#4B6F5C';
  ctx.font = '600 12px Nunito, system-ui, sans-serif';
  ctx.fillText(
    hasMasteredTrick
      ? `${progress.desmosChecks.length}/${TRICKS.length} tricks mastered`
      : 'Featured trick to try',
    tile3X + 20,
    tileY + 128,
  );

  // XP progress bar section
  const barX = 76;
  const barY = 342;
  const barW = 648;
  const barH = 12;

  ctx.fillStyle = '#7353BA';
  ctx.font = '700 13px Nunito, system-ui, sans-serif';
  const progressLabel = level.next
    ? `${level.earned} / ${level.needed} XP toward ${level.next}`
    : 'Top level reached · SAT Boss';
  ctx.fillText(progressLabel, barX, barY - 11);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#6A5C7E';
  ctx.fillText(`${Math.round(level.percent)}%`, barX + barW, barY - 11);
  ctx.textAlign = 'left';

  drawRoundedRect(ctx, barX, barY, barW, barH, 6);
  ctx.fillStyle = '#EDE6F7';
  ctx.fill();

  const fillW = Math.max(barH, (barW * Math.min(100, Math.max(0, level.percent))) / 100);
  drawRoundedRect(ctx, barX, barY, fillW, barH, 6);
  const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  barGrad.addColorStop(0, '#8A67D2');
  barGrad.addColorStop(1, '#D382A5');
  ctx.fillStyle = barGrad;
  ctx.fill();

  // Footer
  ctx.fillStyle = '#8B7F9E';
  ctx.font = '600 12px Nunito, system-ui, sans-serif';
  ctx.fillText('One question at a time.', barX, 386);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#B85B7B';
  ctx.font = '700 12px Nunito, system-ui, sans-serif';
  ctx.fillText('You’ve got this! ♡', barX + barW, 386);
  ctx.textAlign = 'left';

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not export card image'));
    }, 'image/png');
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ShareProgressCard({ progress }: { progress: ProgressState }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const level = getLevel(progress.xp);
  const topTrick = getTopDesmosTrick(progress);

  const handleShare = async () => {
    setBusy(true);
    setStatus('');
    try {
      const blob = await renderProgressCardPng(progress);
      const filename = 'sat-sprint-progress.png';
      const file = new File([blob], filename, { type: 'image/png' });
      const canNativeShare =
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] });

      if (canNativeShare) {
        try {
          await navigator.share({
            title: 'My SAT Sprint Progress',
            text: `Level ${level.number} ${level.name} · ${progress.xp} XP · ${progress.streak}-day streak on SAT Sprint!`,
            files: [file],
          });
          setStatus('Progress card shared!');
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          // Fall back to download if native sharing fails
        }
      }

      downloadBlob(blob, filename);
      setStatus('Progress card downloaded as an 800×450 PNG!');
    } catch {
      setStatus('Could not create the card right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="bento share-progress-card">
      <div className="section-heading">
        <h2>
          <span className="section-icon purple">
            <Share2 size={17} />
          </span>
          Share Progress Card
        </h2>
        <span className="pill pale">800 × 450 PNG</span>
      </div>

      <div className="share-preview" aria-label="Preview of your shareable progress card">
        <div className="share-preview-top">
          <div className="share-preview-brand">
            <strong>
              SAT Sprint<span>.</span>
            </strong>
            <small>Small steps. Big scores.</small>
          </div>
          <Sparkles size={16} className="share-preview-sparkle" />
        </div>

        <div className="share-preview-stats">
          <div className="share-stat lavender">
            <span className="share-stat-label">
              <Trophy size={12} /> Level & XP
            </span>
            <strong>Lv. {level.number}</strong>
            <small>
              {level.name} · {level.xp} XP
            </small>
          </div>

          <div className="share-stat peach">
            <span className="share-stat-label">
              <Flame size={12} /> Streak
            </span>
            <strong>
              {progress.streak} {progress.streak === 1 ? 'day' : 'days'}
            </strong>
            <small>Keep it glowing</small>
          </div>

          <div className="share-stat mint">
            <span className="share-stat-label">
              <FlaskConical size={12} /> Top Desmos
            </span>
            <strong>{topTrick.title}</strong>
            <small>{topTrick.subtitle}</small>
          </div>
        </div>
      </div>

      <div className="share-card-footer">
        <p>
          {status || 'Share your streak on mobile or save a pastel snapshot to your device.'}
        </p>
        <button className="btn-primary small share-btn" onClick={handleShare} disabled={busy}>
          {busy ? (
            'Creating…'
          ) : (
            <>
              <Download size={14} /> Share Card
            </>
          )}
        </button>
      </div>
    </section>
  );
}
