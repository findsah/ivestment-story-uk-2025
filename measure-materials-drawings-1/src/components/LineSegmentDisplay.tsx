import React from 'react';
import { Badge } from '@/components/ui/badge';

interface Point {
  x: number;
  y: number;
}

interface LineSegmentDisplayProps {
  points: Point[];
  pixelsPerMm: number;
  label: string;
  colorClasses: {
    bg: string;
    text: string;
    border: string;
  };
}

const LineSegmentDisplay: React.FC<LineSegmentDisplayProps> = ({
  points,
  pixelsPerMm,
  label,
  colorClasses
}) => {
  const calculateDistance = (p1: Point, p2: Point): number => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const pixelDistance = Math.sqrt(dx * dx + dy * dy);
    return pixelDistance / pixelsPerMm / 1000; // Convert to meters
  };

  const getLineSegments = () => {
    if (points.length < 2) return [];
    
    const segments = [];
    for (let i = 0; i < points.length; i++) {
      const nextIndex = (i + 1) % points.length;
      const distance = calculateDistance(points[i], points[nextIndex]);
      segments.push({
        id: `${i}-${nextIndex}`,
        length: distance,
        label: `Side ${i + 1}`
      });
    }
    return segments;
  };

  const segments = getLineSegments();

  if (segments.length === 0) return null;

  return (
    <div className="mt-2 space-y-1">
      <div className={`text-xs font-medium ${colorClasses.text}`}>
        Line Segments:
      </div>
      {segments.map((segment) => (
        <div key={segment.id} className="flex justify-between text-xs">
          <span className={colorClasses.text}>{segment.label}:</span>
          <Badge variant="outline" className={`text-xs ${colorClasses.text} ${colorClasses.border}`}>
            {segment.length.toFixed(2)}m
          </Badge>
        </div>
      ))}
    </div>
  );
};

export default LineSegmentDisplay;