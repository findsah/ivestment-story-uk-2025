import React from 'react';

interface Point { x: number; y: number; }

interface Measurement {
  id: string; points: Point[]; type: 'length' | 'area'; value: number; unit: string;
  label: string; color: string; height?: number; pixelsPerMm?: number;
  taskType?: string; customName?: string;
}

const COLORS = [
  { fill: 'rgba(59, 130, 246, 0.3)', stroke: '#3b82f6', name: 'Blue' },
  { fill: 'rgba(16, 185, 129, 0.3)', stroke: '#10b981', name: 'Green' },
  { fill: 'rgba(245, 158, 11, 0.3)', stroke: '#f59e0b', name: 'Amber' },
  { fill: 'rgba(139, 92, 246, 0.3)', stroke: '#8b5cf6', name: 'Purple' },
  { fill: 'rgba(239, 68, 68, 0.3)', stroke: '#ef4444', name: 'Red' },
  { fill: 'rgba(236, 72, 153, 0.3)', stroke: '#ec4899', name: 'Pink' }
];

export const renderCanvas = (
  canvas: HTMLCanvasElement,
  imageUrl: string,
  measurements: Measurement[],
  currentPoints: Point[],
  imgDimensions: { width: number; height: number },
  setImgDimensions: (dims: { width: number; height: number }) => void,
  setCanvasDimensions: (dims: { width: number; height: number }) => void
) => {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  
  const devicePixelRatio = window.devicePixelRatio || 1;
  
  const img = new Image();
  img.onload = () => {
    setImgDimensions({ width: img.width, height: img.height });
    
    const containerWidth = canvas.parentElement?.clientWidth || 800;
    const aspectRatio = img.width / img.height;
    let displayWidth = Math.min(containerWidth - 40, img.width);
    let displayHeight = displayWidth / aspectRatio;
    
    if (displayHeight > 500) {
      displayHeight = 500;
      displayWidth = displayHeight * aspectRatio;
    }
    
    // Store canvas display dimensions for coordinate conversion
    setCanvasDimensions({ width: displayWidth, height: displayHeight });
    
    canvas.width = displayWidth * devicePixelRatio;
    canvas.height = displayHeight * devicePixelRatio;
    canvas.style.width = displayWidth + 'px';
    canvas.style.height = displayHeight + 'px';
    
    ctx.scale(devicePixelRatio, devicePixelRatio);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    ctx.clearRect(0, 0, displayWidth, displayHeight);
    ctx.drawImage(img, 0, 0, displayWidth, displayHeight);
    
    // Calculate scale factors for converting image coordinates to canvas coordinates
    const scaleX = displayWidth / img.width;
    const scaleY = displayHeight / img.height;
    
    // Render measurements with proper coordinate scaling
    measurements.forEach((measurement) => {
      if (!measurement.points || measurement.points.length < 2) return;
      
      const colorData = COLORS.find(c => c.name === measurement.color) || COLORS[0];
      const scaledPoints = measurement.points.map(p => ({
        x: Math.max(0, Math.min(p.x * scaleX, displayWidth)),
        y: Math.max(0, Math.min(p.y * scaleY, displayHeight))
      }));
      
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = colorData.stroke;
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      
      if (measurement.type === 'length') {
        ctx.beginPath();
        ctx.moveTo(scaledPoints[0].x, scaledPoints[0].y);
        ctx.lineTo(scaledPoints[1].x, scaledPoints[1].y);
        ctx.stroke();
      } else if (measurement.type === 'area') {
        ctx.fillStyle = colorData.fill;
        ctx.beginPath();
        ctx.moveTo(scaledPoints[0].x, scaledPoints[0].y);
        scaledPoints.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      
      // Enhanced point rendering with bounds checking
      ctx.shadowColor = 'transparent';
      scaledPoints.forEach(point => {
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = 2;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = 'white';
        ctx.fill();
        
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = colorData.stroke;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3, 0, 2 * Math.PI);
        ctx.fillStyle = colorData.stroke;
        ctx.fill();
      });
    });
    
    // Render current points with proper coordinate scaling and bounds checking
    if (currentPoints.length > 0) {
      const scaledCurrentPoints = currentPoints.map(p => ({
        x: Math.max(0, Math.min(p.x * scaleX, displayWidth)),
        y: Math.max(0, Math.min(p.y * scaleY, displayHeight))
      }));
      
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 5;
      ctx.setLineDash([8, 8]);
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 2;
      
      if (scaledCurrentPoints.length > 1) {
        ctx.beginPath();
        scaledCurrentPoints.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        });
        if (scaledCurrentPoints.length >= 3) ctx.closePath();
        ctx.stroke();
      }
      
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 3;
      scaledCurrentPoints.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 10, 0, 2 * Math.PI);
        ctx.fillStyle = 'white';
        ctx.fill();
        
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 4;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#10b981';
        ctx.fill();
      });
      
      ctx.setLineDash([]);
      ctx.shadowColor = 'transparent';
    }
  };
  img.src = imageUrl;
};