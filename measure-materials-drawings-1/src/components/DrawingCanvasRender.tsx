interface Point {
  x: number;
  y: number;
}

interface Measurement {
  id: string;
  points: Point[];
  type: 'length' | 'area';
  value: number;
  unit: string;
  label: string;
  color: string;
  height?: number;
  pixelsPerMm?: number;
}

const MEASUREMENT_COLORS = [
  { fill: 'rgba(59, 130, 246, 0.25)', stroke: '#3b82f6', name: 'Blue' },
  { fill: 'rgba(16, 185, 129, 0.25)', stroke: '#10b981', name: 'Green' },
  { fill: 'rgba(245, 158, 11, 0.25)', stroke: '#f59e0b', name: 'Amber' },
  { fill: 'rgba(139, 92, 246, 0.25)', stroke: '#8b5cf6', name: 'Purple' },
  { fill: 'rgba(239, 68, 68, 0.25)', stroke: '#ef4444', name: 'Red' },
  { fill: 'rgba(236, 72, 153, 0.25)', stroke: '#ec4899', name: 'Pink' }
];

const getColorByName = (colorName: string) => {
  return MEASUREMENT_COLORS.find(c => c.name === colorName) || MEASUREMENT_COLORS[0];
};

const drawMeasurement = (ctx: CanvasRenderingContext2D, measurement: Measurement) => {
  const color = getColorByName(measurement.color);
  const { points, type } = measurement;
  
  if (points.length < 2) return;
  
  ctx.save();
  
  if (type === 'length' && points.length === 2) {
    // Draw line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    ctx.lineTo(points[1].x, points[1].y);
    ctx.strokeStyle = color.stroke;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Draw endpoints
    points.forEach((point, index) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = color.stroke;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Draw point number
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText((index + 1).toString(), point.x, point.y + 3);
    });
    
    // Draw measurement label
    const midX = (points[0].x + points[1].x) / 2;
    const midY = (points[0].y + points[1].y) / 2;
    
    ctx.fillStyle = color.stroke;
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = color.stroke;
    ctx.lineWidth = 3;
    ctx.strokeText(`${measurement.value.toFixed(2)} ${measurement.unit}`, midX, midY - 10);
    ctx.fillText(`${measurement.value.toFixed(2)} ${measurement.unit}`, midX, midY - 10);
    
  } else if (type === 'area' && points.length >= 3) {
    // Draw filled polygon
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.closePath();
    
    ctx.fillStyle = color.fill;
    ctx.fill();
    ctx.strokeStyle = color.stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw vertices
    points.forEach((point, index) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = color.stroke;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Draw point number
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText((index + 1).toString(), point.x, point.y + 3);
    });
    
    // Draw area label at centroid
    let centroidX = 0, centroidY = 0;
    points.forEach(point => {
      centroidX += point.x;
      centroidY += point.y;
    });
    centroidX /= points.length;
    centroidY /= points.length;
    
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = color.stroke;
    ctx.lineWidth = 3;
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.strokeText(`${measurement.value.toFixed(2)} ${measurement.unit}`, centroidX, centroidY);
    ctx.fillText(`${measurement.value.toFixed(2)} ${measurement.unit}`, centroidX, centroidY);
  }
  
  ctx.restore();
};

const drawCurrentPoints = (ctx: CanvasRenderingContext2D, points: Point[]) => {
  if (points.length === 0) return;
  
  ctx.save();
  
  // Draw points
  points.forEach((point, index) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 8, 0, 2 * Math.PI);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw point number
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText((index + 1).toString(), point.x, point.y + 4);
  });
  
  // Draw connecting lines
  if (points.length > 1) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  
  ctx.restore();
};

export const drawCanvas = (
  canvas: HTMLCanvasElement,
  imageUrl: string,
  measurements: Measurement[],
  currentPoints: Point[]
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  
  // Enable high-DPI rendering
  const devicePixelRatio = window.devicePixelRatio || 1;
  
  const img = new Image();
  img.onload = () => {
    // Set canvas size to match image
    canvas.width = img.width * devicePixelRatio;
    canvas.height = img.height * devicePixelRatio;
    canvas.style.width = img.width + 'px';
    canvas.style.height = img.height + 'px';
    
    // Scale context for high-DPI
    ctx.scale(devicePixelRatio, devicePixelRatio);
    
    // Clear and draw image
    ctx.clearRect(0, 0, img.width, img.height);
    ctx.drawImage(img, 0, 0, img.width, img.height);
    
    // Draw all measurements
    measurements.forEach(measurement => {
      drawMeasurement(ctx, measurement);
    });
    
    // Draw current points being drawn
    drawCurrentPoints(ctx, currentPoints);
  };
  
  img.src = imageUrl;
};