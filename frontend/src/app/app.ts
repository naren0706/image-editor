import { Component, signal, effect, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface UploadedImage {
  id: string;
  name: string;
  src: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements AfterViewInit {
  @ViewChild('editorCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  // App state
  uploadedImages = signal<UploadedImage[]>([]);
  activeImageId = signal<string | null>(null);
  loading = signal<boolean>(false);
  presets = signal<any[]>([]);
  activePresetId = signal<string | null>(null);
  saving = signal<boolean>(false);

  // Settings signals
  presetName = signal<string>('My Custom Border');
  borderWidthTop = signal<number>(40);
  borderWidthRight = signal<number>(40);
  borderWidthBottom = signal<number>(40);
  borderWidthLeft = signal<number>(40);
  linkBorders = signal<boolean>(true);
  borderRadiusImage = signal<number>(12);
  borderRadiusOuter = signal<number>(12);
  borderType = signal<'solid' | 'gradient' | 'grid'>('solid');
  borderColor = signal<string>('#ffffff');
  borderGradientAngle = signal<number>(45);
  borderGradientStops = signal<string[]>(['#00f2fe', '#9b51e0', '#ff007f']);

  // Shadow signals
  shadowBlur = signal<number>(30);
  shadowSpread = signal<number>(-5);
  shadowColor = signal<string>('#000000');
  shadowOpacity = signal<number>(0.2);
  shadowOffsetX = signal<number>(0);
  shadowOffsetY = signal<number>(15);

  // Grid signals
  gridType = signal<'square' | 'dots' | 'isometric' | 'polar'>('square');
  gridSize = signal<number>(20);
  gridThickness = signal<number>(1);
  gridColor = signal<string>('rgba(255, 255, 255, 0.25)');
  gridColorSecondary = signal<string>('rgba(255, 255, 255, 0.1)');

  // Layout ratio
  aspectRatio = signal<'free' | '1:1' | '4:5' | '16:9' | '9:16'>('free');
  forcedOrientation = signal<'original' | 'portrait' | 'landscape'>('original');

  // Text signals
  captionText = signal<string>('');
  captionFont = signal<string>('Outfit');
  captionSize = signal<number>(20);
  captionColor = signal<string>('#333333');

  // Export is always lossless PNG at original resolution

  // Image load tracking
  private imageElement = new Image();
  private imageLoaded = false;

  constructor() {
    // Redraw whenever any signal state changes
    effect(() => {
      this.borderWidthTop();
      this.borderWidthRight();
      this.borderWidthBottom();
      this.borderWidthLeft();
      this.borderRadiusImage();
      this.borderRadiusOuter();
      this.borderType();
      this.borderColor();
      this.borderGradientAngle();
      this.borderGradientStops();
      this.shadowBlur();
      this.shadowSpread();
      this.shadowColor();
      this.shadowOpacity();
      this.shadowOffsetX();
      this.shadowOffsetY();
      this.gridType();
      this.gridSize();
      this.gridThickness();
      this.gridColor();
      this.gridColorSecondary();
      this.aspectRatio();
      this.forcedOrientation();
      this.captionText();
      this.captionFont();
      this.captionSize();
      this.captionColor();
      this.activeImageId();

      this.drawCanvas();
    });
  }

  ngAfterViewInit() {
    this.fetchPresets();
    this.loadDemoImage();
  }

  // Load a sample image automatically
  loadDemoImage() {
    const demoCanvas = document.createElement('canvas');
    demoCanvas.width = 900;
    demoCanvas.height = 600;
    const dctx = demoCanvas.getContext('2d');
    if (dctx) {
      // Draw grid blueprint background
      const grad = dctx.createLinearGradient(0, 0, 900, 600);
      grad.addColorStop(0, '#060f1b');
      grad.addColorStop(1, '#0e233a');
      dctx.fillStyle = grad;
      dctx.fillRect(0, 0, 900, 600);

      // Draw grid overlay in the demo image to look technical
      dctx.strokeStyle = 'rgba(0, 242, 254, 0.08)';
      dctx.lineWidth = 1;
      for (let x = 0; x < 900; x += 30) {
        dctx.beginPath(); dctx.moveTo(x, 0); dctx.lineTo(x, 600); dctx.stroke();
      }
      for (let y = 0; y < 600; y += 30) {
        dctx.beginPath(); dctx.moveTo(0, y); dctx.lineTo(900, y); dctx.stroke();
      }

      // Draw glowing circle
      const rGrad = dctx.createRadialGradient(450, 300, 50, 450, 300, 250);
      rGrad.addColorStop(0, 'rgba(0, 242, 254, 0.15)');
      rGrad.addColorStop(1, 'rgba(155, 81, 224, 0)');
      dctx.fillStyle = rGrad;
      dctx.beginPath();
      dctx.arc(450, 300, 250, 0, Math.PI * 2);
      dctx.fill();

      // Title
      dctx.fillStyle = '#ffffff';
      dctx.font = 'bold 44px Outfit';
      dctx.textAlign = 'center';
      dctx.fillText('GRAPHIFY PREVIEW', 450, 280);

      dctx.fillStyle = '#00f2fe';
      dctx.font = '16px "JetBrains Mono"';
      dctx.fillText('v1.2 // Adjust Export Resolution & Quality Sliders', 450, 330);

      // Technical HUD lines
      dctx.strokeStyle = 'rgba(0, 242, 254, 0.4)';
      dctx.lineWidth = 2;
      dctx.beginPath();
      dctx.moveTo(400, 360);
      dctx.lineTo(500, 360);
      dctx.stroke();

      const dataUrl = demoCanvas.toDataURL('image/png');
      this.uploadedImages.set([
        {
          id: 'demo',
          name: 'demo-blueprint.png',
          src: dataUrl
        }
      ]);
      this.activeImageId.set('demo');
      this.loadImage(dataUrl);
    }
  }

  // Handle border link slider
  onBorderWidthChange(value: number, direction: string) {
    if (this.linkBorders()) {
      this.borderWidthTop.set(value);
      this.borderWidthRight.set(value);
      this.borderWidthBottom.set(value);
      this.borderWidthLeft.set(value);
    } else {
      if (direction === 'top') this.borderWidthTop.set(value);
      if (direction === 'right') this.borderWidthRight.set(value);
      if (direction === 'bottom') this.borderWidthBottom.set(value);
      if (direction === 'left') this.borderWidthLeft.set(value);
    }
  }

  // File loading methods (Multiple uploads)
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.onFilesAdded(input.files);
    }
  }

  // Drag and Drop (Multiple uploads)
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.onFilesAdded(event.dataTransfer.files);
    }
  }

  onFilesAdded(files: FileList) {
    this.loading.set(true);
    const newImages: UploadedImage[] = [];
    let loadedCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) {
        loadedCount++;
        if (loadedCount === files.length && newImages.length > 0) {
          this.mergeNewImages(newImages);
        }
        continue;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        newImages.push({
          id: Date.now().toString() + '-' + i + '-' + Math.random().toString(36).substr(2, 5),
          name: file.name,
          src: result
        });

        loadedCount++;
        if (loadedCount === files.length) {
          this.mergeNewImages(newImages);
        }
      };
      reader.onerror = () => {
        loadedCount++;
        if (loadedCount === files.length && newImages.length > 0) {
          this.mergeNewImages(newImages);
        }
      };
      reader.readAsDataURL(file);
    }
  }

  private mergeNewImages(newImages: UploadedImage[]) {
    if (newImages.length === 0) {
      this.loading.set(false);
      return;
    }

    const current = this.uploadedImages();
    if (current.length === 1 && current[0].id === 'demo') {
      this.uploadedImages.set(newImages);
      this.selectImage(newImages[0].id);
    } else {
      this.uploadedImages.set([...current, ...newImages]);
      if (!this.activeImageId()) {
        this.selectImage(newImages[0].id);
      }
    }
    this.loading.set(false);
  }

  selectImage(id: string) {
    this.activeImageId.set(id);
    const img = this.uploadedImages().find(x => x.id === id);
    if (img) {
      this.loadImage(img.src);
    }
  }

  removeImage(id: string, event: Event) {
    event.stopPropagation();
    const current = this.uploadedImages();
    const index = current.findIndex(x => x.id === id);
    if (index === -1) return;

    const updated = current.filter(x => x.id !== id);
    this.uploadedImages.set(updated);

    if (this.activeImageId() === id) {
      if (updated.length > 0) {
        const nextActiveIndex = Math.min(index, updated.length - 1);
        this.selectImage(updated[nextActiveIndex].id);
      } else {
        this.activeImageId.set(null);
        this.imageLoaded = false;
        if (this.canvasRef) {
          const canvas = this.canvasRef.nativeElement;
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    }
  }

  private loadImage(src: string) {
    this.loading.set(true);
    this.imageLoaded = false;
    this.imageElement.src = src;
    this.imageElement.onload = () => {
      this.imageLoaded = true;
      this.loading.set(false);
      this.drawCanvas();
    };
    this.imageElement.onerror = () => {
      this.loading.set(false);
      alert('Failed to load image.');
    };
  }

  // Canvas drawing core (Live Preview is 1x for visual fidelity)
  drawCanvas() {
    if (!this.canvasRef || !this.imageLoaded) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgWidth = this.imageElement.naturalWidth;
    const imgHeight = this.imageElement.naturalHeight;

    const padTop = this.borderWidthTop();
    const padRight = this.borderWidthRight();
    const padBottom = this.borderWidthBottom();
    const padLeft = this.borderWidthLeft();

    let canvasW = imgWidth + padLeft + padRight;
    let canvasH = imgHeight + padTop + padBottom;

    let imgDrawX = padLeft;
    let imgDrawY = padTop;
    let imgDrawW = imgWidth;
    let imgDrawH = imgHeight;

    let r = 1.0;
    let isFixed = false;
    const ratio = this.aspectRatio();
    const forced = this.forcedOrientation();

    if (ratio !== 'free') {
      isFixed = true;
      if (ratio === '1:1') r = 1.0;
      else if (ratio === '4:5') r = 4 / 5;
      else if (ratio === '16:9') r = 16 / 9;
      else if (ratio === '9:16') r = 9 / 16;

      if (forced === 'portrait' && r > 1) {
        r = 1 / r;
      } else if (forced === 'landscape' && r < 1) {
        r = 1 / r;
      }
    } else {
      if (forced === 'portrait' && imgWidth > imgHeight) {
        isFixed = true;
        r = 4 / 5;
      } else if (forced === 'landscape' && imgHeight > imgWidth) {
        isFixed = true;
        r = 5 / 4;
      }
    }

    if (isFixed) {
      const minW = imgWidth + padLeft + padRight;
      const minH = imgHeight + padTop + padBottom;

      if (minW / minH > r) {
        canvasW = minW;
        canvasH = canvasW / r;
      } else {
        canvasH = minH;
        canvasW = canvasH * r;
      }

      const extraW = canvasW - minW;
      const extraH = canvasH - minH;

      imgDrawX = padLeft + extraW / 2;
      imgDrawY = padTop + extraH / 2;
    }

    canvas.width = canvasW;
    canvas.height = canvasH;
    ctx.clearRect(0, 0, canvasW, canvasH);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, canvasW, canvasH, this.borderRadiusOuter());
    ctx.clip();

    const bType = this.borderType();
    if (bType === 'solid') {
      ctx.fillStyle = this.borderColor();
      ctx.fillRect(0, 0, canvasW, canvasH);
    } else if (bType === 'gradient') {
      const angleRad = (this.borderGradientAngle() * Math.PI) / 180;
      const cx = canvasW / 2;
      const cy = canvasH / 2;
      const radDist = Math.sqrt(canvasW * canvasW + canvasH * canvasH) / 2;

      const x1 = cx - radDist * Math.cos(angleRad);
      const y1 = cy - radDist * Math.sin(angleRad);
      const x2 = cx + radDist * Math.cos(angleRad);
      const y2 = cy + radDist * Math.sin(angleRad);

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      const stops = this.borderGradientStops();
      stops.forEach((stop, index) => {
        grad.addColorStop(index / (stops.length - 1), stop);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvasW, canvasH);
    } else if (bType === 'grid') {
      ctx.fillStyle = this.borderColor();
      ctx.fillRect(0, 0, canvasW, canvasH);

      ctx.strokeStyle = this.gridColor();
      ctx.lineWidth = this.gridThickness();

      const gType = this.gridType();
      const gSize = this.gridSize();

      if (gType === 'square') {
        for (let x = 0; x <= canvasW; x += gSize) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasH); ctx.stroke();
        }
        for (let y = 0; y <= canvasH; y += gSize) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasW, y); ctx.stroke();
        }

        ctx.strokeStyle = this.gridColorSecondary();
        ctx.lineWidth = this.gridThickness() * 1.5;
        for (let x = 0; x <= canvasW; x += gSize * 5) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasH); ctx.stroke();
        }
        for (let y = 0; y <= canvasH; y += gSize * 5) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasW, y); ctx.stroke();
        }
      } else if (gType === 'dots') {
        ctx.fillStyle = this.gridColor();
        for (let x = 0; x <= canvasW + gSize; x += gSize) {
          for (let y = 0; y <= canvasH + gSize; y += gSize) {
            ctx.beginPath();
            ctx.arc(x, y, this.gridThickness() + 0.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (gType === 'isometric') {
        const size = gSize;
        const slope = Math.tan(30 * Math.PI / 180);
        for (let x = 0; x <= canvasW + size * 2; x += size * Math.sqrt(3)) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasH); ctx.stroke();
        }
        const stepY = size * 1.5;
        for (let y = -canvasH; y <= canvasH * 2; y += stepY) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasW, y + canvasW * slope); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasW, y - canvasW * slope); ctx.stroke();
        }
      } else if (gType === 'polar') {
        const cx = canvasW / 2;
        const cy = canvasH / 2;
        const maxRadius = Math.sqrt(cx * cx + cy * cy);
        for (let polarR = gSize; polarR <= maxRadius; polarR += gSize) {
          ctx.beginPath(); ctx.arc(cx, cy, polarR, 0, Math.PI * 2); ctx.stroke();
        }
        for (let angle = 0; angle < 360; angle += 30) {
          const rad = (angle * Math.PI) / 180;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + maxRadius * Math.cos(rad), cy + maxRadius * Math.sin(rad));
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // Draw Image Shadow
    const blur = this.shadowBlur();
    const spread = this.shadowSpread();
    const opacity = this.shadowOpacity();
    if (blur > 0 || spread !== 0 || opacity > 0) {
      ctx.save();
      ctx.shadowColor = this.hexToRgbA(this.shadowColor(), opacity);
      ctx.shadowBlur = blur;
      ctx.shadowOffsetX = this.shadowOffsetX();
      ctx.shadowOffsetY = this.shadowOffsetY();

      const shadowX = imgDrawX - spread;
      const shadowY = imgDrawY - spread;
      const shadowW = imgDrawW + 2 * spread;
      const shadowH = imgDrawH + 2 * spread;
      const shadowR = Math.max(0, this.borderRadiusImage() + spread);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.99)';
      ctx.beginPath();
      ctx.roundRect(shadowX, shadowY, shadowW, shadowH, shadowR);
      ctx.fill();
      ctx.restore();
    }

    // Draw clipped image
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgDrawX, imgDrawY, imgDrawW, imgDrawH, this.borderRadiusImage());
    ctx.clip();
    ctx.drawImage(this.imageElement, imgDrawX, imgDrawY, imgDrawW, imgDrawH);
    ctx.restore();

    // Draw text overlay
    const textVal = this.captionText();
    if (textVal.trim() !== '') {
      ctx.save();
      ctx.fillStyle = this.captionColor();
      ctx.font = `${this.captionSize()}px "${this.captionFont()}"`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const textY = canvasH - (padBottom / 2);
      ctx.fillText(textVal, canvasW / 2, textY);
      ctx.restore();
    }
  }

  // Download — renders main canvas directly to a lossless PNG blob
  downloadImage() {
    if (!this.canvasRef || !this.imageLoaded) {
      alert('Please upload an image first.');
      return;
    }
    this.loading.set(true);
    const canvas = this.canvasRef.nativeElement;
    const activeImg = this.uploadedImages().find(x => x.id === this.activeImageId());
    const nameSeed = activeImg ? activeImg.name.replace(/\.[^.]+$/, '') : 'graphify';

    canvas.toBlob(blob => {
      this.loading.set(false);
      if (!blob) { alert('Failed to generate image.'); return; }
      this.triggerDownload(URL.createObjectURL(blob), `${nameSeed}-graphify.png`);
    }, 'image/png');
  }

  // Opens the rendered image in a new tab — right-click → Save As works from here
  openInNewTab() {
    if (!this.canvasRef || !this.imageLoaded) {
      alert('Please upload an image first.');
      return;
    }
    const canvas = this.canvasRef.nativeElement;
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const tab = window.open(url, '_blank');
      if (!tab) alert('Pop-up blocked — please allow pop-ups for localhost.');
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }, 'image/png');
  }

  // Appends a hidden <a> to body, clicks it, then removes it and revokes the URL
  private triggerDownload(blobUrl: string, filename: string) {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
  }

  // Render a specific image URL with settings and scale onto an offscreen canvas
  private renderImageAndGetURL(src: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context could not be created'));
          return;
        }

        // Always render at original resolution (scale = 1, no quality loss)
        const scale = 1;
        const imgWidth = img.naturalWidth;
        const imgHeight = img.naturalHeight;

        const padTop = this.borderWidthTop();
        const padRight = this.borderWidthRight();
        const padBottom = this.borderWidthBottom();
        const padLeft = this.borderWidthLeft();

        let canvasW = imgWidth + padLeft + padRight;
        let canvasH = imgHeight + padTop + padBottom;

        let imgDrawX = padLeft;
        let imgDrawY = padTop;
        let imgDrawW = imgWidth;
        let imgDrawH = imgHeight;

        let r = 1.0;
        let isFixed = false;
        const ratio = this.aspectRatio();
        const forced = this.forcedOrientation();

        if (ratio !== 'free') {
          isFixed = true;
          if (ratio === '1:1') r = 1.0;
          else if (ratio === '4:5') r = 4 / 5;
          else if (ratio === '16:9') r = 16 / 9;
          else if (ratio === '9:16') r = 9 / 16;

          if (forced === 'portrait' && r > 1) r = 1 / r;
          else if (forced === 'landscape' && r < 1) r = 1 / r;
        } else {
          if (forced === 'portrait' && img.naturalWidth > img.naturalHeight) {
            isFixed = true;
            r = 4 / 5;
          } else if (forced === 'landscape' && img.naturalHeight > img.naturalWidth) {
            isFixed = true;
            r = 5 / 4;
          }
        }

        if (isFixed) {
          const minW = imgWidth + padLeft + padRight;
          const minH = imgHeight + padTop + padBottom;

          if (minW / minH > r) {
            canvasW = minW;
            canvasH = canvasW / r;
          } else {
            canvasH = minH;
            canvasW = canvasH * r;
          }

          const extraW = canvasW - minW;
          const extraH = canvasH - minH;

          imgDrawX = padLeft + extraW / 2;
          imgDrawY = padTop + extraH / 2;
        }

        canvas.width = canvasW;
        canvas.height = canvasH;

        // Background
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(0, 0, canvasW, canvasH, this.borderRadiusOuter() * scale);
        ctx.clip();

        const bType = this.borderType();
        if (bType === 'solid') {
          ctx.fillStyle = this.borderColor();
          ctx.fillRect(0, 0, canvasW, canvasH);
        } else if (bType === 'gradient') {
          const angleRad = (this.borderGradientAngle() * Math.PI) / 180;
          const cx = canvasW / 2;
          const cy = canvasH / 2;
          const radDist = Math.sqrt(canvasW * canvasW + canvasH * canvasH) / 2;

          const x1 = cx - radDist * Math.cos(angleRad);
          const y1 = cy - radDist * Math.sin(angleRad);
          const x2 = cx + radDist * Math.cos(angleRad);
          const y2 = cy + radDist * Math.sin(angleRad);

          const grad = ctx.createLinearGradient(x1, y1, x2, y2);
          const stops = this.borderGradientStops();
          stops.forEach((stop, index) => {
            grad.addColorStop(index / (stops.length - 1), stop);
          });
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvasW, canvasH);
        } else if (bType === 'grid') {
          ctx.fillStyle = this.borderColor();
          ctx.fillRect(0, 0, canvasW, canvasH);

          ctx.strokeStyle = this.gridColor();
          ctx.lineWidth = this.gridThickness() * scale;

          const gType = this.gridType();
          const gSize = this.gridSize() * scale;

          if (gType === 'square') {
            for (let x = 0; x <= canvasW; x += gSize) {
              ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasH); ctx.stroke();
            }
            for (let y = 0; y <= canvasH; y += gSize) {
              ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasW, y); ctx.stroke();
            }

            ctx.strokeStyle = this.gridColorSecondary();
            ctx.lineWidth = this.gridThickness() * 1.5 * scale;
            for (let x = 0; x <= canvasW; x += gSize * 5) {
              ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasH); ctx.stroke();
            }
            for (let y = 0; y <= canvasH; y += gSize * 5) {
              ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasW, y); ctx.stroke();
            }
          } else if (gType === 'dots') {
            ctx.fillStyle = this.gridColor();
            for (let x = 0; x <= canvasW + gSize; x += gSize) {
              for (let y = 0; y <= canvasH + gSize; y += gSize) {
                ctx.beginPath(); ctx.arc(x, y, (this.gridThickness() + 0.5) * scale, 0, Math.PI * 2); ctx.fill();
              }
            }
          } else if (gType === 'isometric') {
            const size = gSize;
            const slope = Math.tan(30 * Math.PI / 180);
            for (let x = 0; x <= canvasW + size * 2; x += size * Math.sqrt(3)) {
              ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasH); ctx.stroke();
            }
            const stepY = size * 1.5;
            for (let y = -canvasH; y <= canvasH * 2; y += stepY) {
              ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasW, y + canvasW * slope); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvasW, y - canvasW * slope); ctx.stroke();
            }
          } else if (gType === 'polar') {
            const cx = canvasW / 2;
            const cy = canvasH / 2;
            const maxRadius = Math.sqrt(cx * cx + cy * cy);
            for (let polarR = gSize; polarR <= maxRadius; polarR += gSize) {
              ctx.beginPath(); ctx.arc(cx, cy, polarR, 0, Math.PI * 2); ctx.stroke();
            }
            for (let angle = 0; angle < 360; angle += 30) {
              const rad = (angle * Math.PI) / 180;
              ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + maxRadius * Math.cos(rad), cy + maxRadius * Math.sin(rad)); ctx.stroke();
            }
          }
        }
        ctx.restore();

        // Shadow
        const blurRadiusVal = this.shadowBlur() * scale;
        const shadowSpreadVal = this.shadowSpread() * scale;
        const shadowOpacityVal = this.shadowOpacity();
        if (blurRadiusVal > 0 || shadowSpreadVal !== 0 || shadowOpacityVal > 0) {
          ctx.save();
          ctx.shadowColor = this.hexToRgbA(this.shadowColor(), shadowOpacityVal);
          ctx.shadowBlur = blurRadiusVal;
          ctx.shadowOffsetX = this.shadowOffsetX() * scale;
          ctx.shadowOffsetY = this.shadowOffsetY() * scale;

          const shadowX = imgDrawX - shadowSpreadVal;
          const shadowY = imgDrawY - shadowSpreadVal;
          const shadowW = imgDrawW + 2 * shadowSpreadVal;
          const shadowH = imgDrawH + 2 * shadowSpreadVal;
          const shadowR = Math.max(0, (this.borderRadiusImage() + this.shadowSpread()) * scale);

          ctx.fillStyle = 'rgba(0, 0, 0, 0.99)';
          ctx.beginPath();
          ctx.roundRect(shadowX, shadowY, shadowW, shadowH, shadowR);
          ctx.fill();
          ctx.restore();
        }

        // Image Clip
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(imgDrawX, imgDrawY, imgDrawW, imgDrawH, this.borderRadiusImage() * scale);
        ctx.clip();
        ctx.drawImage(img, imgDrawX, imgDrawY, imgDrawW, imgDrawH);
        ctx.restore();

        // Caption
        const textVal = this.captionText();
        if (textVal.trim() !== '') {
          ctx.save();
          ctx.fillStyle = this.captionColor();
          ctx.font = `${this.captionSize() * scale}px "${this.captionFont()}"`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const textY = canvasH - (padBottom / 2);
          ctx.fillText(textVal, canvasW / 2, textY);
          ctx.restore();
        }

        // Lossless PNG via Blob — avoids data URL size limits in browsers
        canvas.toBlob(blob => {
          if (!blob) {
            reject(new Error('Canvas toBlob() returned null'));
            return;
          }
          resolve(URL.createObjectURL(blob));
        }, 'image/png');
      };
      img.onerror = (err) => reject(err);
    });
  }

  // Batch downloader
  async downloadAll() {
    const list = this.uploadedImages();
    if (list.length === 0) {
      alert('Please upload images first.');
      return;
    }

    this.loading.set(true);

    try {
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (item.id === 'demo' && list.length > 1) {
          continue;
        }

        const blobUrl = await this.renderImageAndGetURL(item.src);
        const nameSeed = item.name.split('.')[0];
        this.triggerDownload(blobUrl, `${nameSeed}-graphify.png`);

        // Wait between downloads so the browser doesn't block them
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (err) {
      console.error('Batch download error:', err);
      alert('An error occurred during batch image exporting.');
    } finally {
      this.loading.set(false);
    }
  }

  // Presets API handlers
  fetchPresets() {
    fetch('http://localhost:3000/api/presets')
      .then(res => res.json())
      .then(data => {
        this.presets.set(data);
      })
      .catch(err => {
        console.error('Failed to load presets:', err);
      });
  }

  savePreset() {
    const name = this.presetName().trim();
    if (!name) {
      alert('Please enter a name for the preset.');
      return;
    }

    this.saving.set(true);
    const presetData = {
      name,
      borderWidthTop: this.borderWidthTop(),
      borderWidthRight: this.borderWidthRight(),
      borderWidthBottom: this.borderWidthBottom(),
      borderWidthLeft: this.borderWidthLeft(),
      borderRadiusImage: this.borderRadiusImage(),
      borderRadiusOuter: this.borderRadiusOuter(),
      borderType: this.borderType(),
      borderColor: this.borderColor(),
      borderGradientAngle: this.borderGradientAngle(),
      borderGradientStops: this.borderGradientStops(),
      shadowBlur: this.shadowBlur(),
      shadowSpread: this.shadowSpread(),
      shadowColor: this.shadowColor(),
      shadowOpacity: this.shadowOpacity(),
      shadowOffsetX: this.shadowOffsetX(),
      shadowOffsetY: this.shadowOffsetY(),
      gridType: this.gridType(),
      gridSize: this.gridSize(),
      gridThickness: this.gridThickness(),
      gridColor: this.gridColor(),
      gridColorSecondary: this.gridColorSecondary(),
      aspectRatio: this.aspectRatio(),
      captionText: this.captionText(),
      captionFont: this.captionFont(),
      captionSize: this.captionSize(),
      captionColor: this.captionColor()
    };

    fetch('http://localhost:3000/api/presets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(presetData)
    })
      .then(res => res.json())
      .then(data => {
        this.saving.set(false);
        this.presetName.set('');
        this.activePresetId.set(data.id);
        this.fetchPresets();
      })
      .catch(err => {
        this.saving.set(false);
        console.error('Failed to save preset:', err);
        alert('Could not save preset to server.');
      });
  }

  loadPreset(preset: any) {
    this.activePresetId.set(preset.id);

    this.borderWidthTop.set(preset.borderWidthTop);
    this.borderWidthRight.set(preset.borderWidthRight);
    this.borderWidthBottom.set(preset.borderWidthBottom);
    this.borderWidthLeft.set(preset.borderWidthLeft);
    this.borderRadiusImage.set(preset.borderRadiusImage);
    this.borderRadiusOuter.set(preset.borderRadiusOuter);
    this.borderType.set(preset.borderType);
    this.borderColor.set(preset.borderColor);

    if (preset.borderGradientAngle !== undefined) this.borderGradientAngle.set(preset.borderGradientAngle);
    if (preset.borderGradientStops !== undefined) this.borderGradientStops.set(preset.borderGradientStops);

    this.shadowBlur.set(preset.shadowBlur);
    this.shadowSpread.set(preset.shadowSpread);
    this.shadowColor.set(preset.shadowColor);
    this.shadowOpacity.set(preset.shadowOpacity);
    this.shadowOffsetX.set(preset.shadowOffsetX);
    this.shadowOffsetY.set(preset.shadowOffsetY);

    if (preset.gridType !== undefined) this.gridType.set(preset.gridType);
    if (preset.gridSize !== undefined) this.gridSize.set(preset.gridSize);
    if (preset.gridThickness !== undefined) this.gridThickness.set(preset.gridThickness);
    if (preset.gridColor !== undefined) this.gridColor.set(preset.gridColor);
    if (preset.gridColorSecondary !== undefined) this.gridColorSecondary.set(preset.gridColorSecondary);

    this.aspectRatio.set(preset.aspectRatio);
    this.captionText.set(preset.captionText || '');
    this.captionFont.set(preset.captionFont || 'Outfit');
    this.captionSize.set(preset.captionSize || 20);
    this.captionColor.set(preset.captionColor || '#333333');
  }

  deletePreset(id: string, event: Event) {
    event.stopPropagation();
    if (!confirm('Are you sure you want to delete this preset?')) return;

    fetch(`http://localhost:3000/api/presets/${id}`, { method: 'DELETE' })
      .then(() => {
        if (this.activePresetId() === id) {
          this.activePresetId.set(null);
        }
        this.fetchPresets();
      })
      .catch(err => {
        console.error('Failed to delete preset:', err);
      });
  }

  // Helper: Hex color to RGBA
  private hexToRgbA(hex: string, opacity: number): string {
    let c;
    if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
      c = hex.substring(1).split('');
      if (c.length === 3) {
        c = [c[0], c[0], c[1], c[1], c[2], c[2]];
      }
      const val = parseInt('0x' + c.join(''));
      return `rgba(${(val >> 16) & 255}, ${(val >> 8) & 255}, ${val & 255}, ${opacity})`;
    }
    return hex;
  }
}
