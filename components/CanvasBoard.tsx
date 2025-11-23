import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Stroke, Point, CalcResult } from '../types';

interface CanvasBoardProps {
  isDark: boolean;
  onCanvasUpdate: (imageData: string) => void;
  strokes: Stroke[];
  setStrokes: React.Dispatch<React.SetStateAction<Stroke[]>>;
  result: CalcResult | null;
  onDrawStart: () => void;
}

export const CanvasBoard: React.FC<CanvasBoardProps> = ({ 
  isDark, 
  onCanvasUpdate, 
  strokes, 
  setStrokes,
  result,
  onDrawStart
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
  
  // Debounce timer for auto-calculation
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Setup Canvas Size & Context
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (canvas && container) {
      const { width, height } = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
      redraw();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, isDark, result]);

  useEffect(() => {
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  // Redraw all strokes and the result
  const redraw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear raw pixel space

    // If dark mode, the strokes should be white/bright. If light mode, black.
    const strokeColor = isDark ? '#ffffff' : '#1f2937';

    // Draw Strokes
    strokes.forEach(stroke => {
      if (stroke.points.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = stroke.width;
      
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    });

    // Draw Result if available and visible
    if (result) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        let hasPoints = false;

        strokes.forEach(stroke => {
            stroke.points.forEach(p => {
                hasPoints = true;
                if (p.x < minX) minX = p.x;
                if (p.x > maxX) maxX = p.x;
                if (p.y < minY) minY = p.y;
                if (p.y > maxY) maxY = p.y;
            });
        });

        if (hasPoints) {
            // Position result to the right of the bounding box
            const centerY = (minY + maxY) / 2;
            const startX = maxX + 30; // Padding from the expression

            // Use the 'Kalam' handwritten font
            ctx.font = "bold 56px 'Kalam', cursive";
            ctx.textBaseline = "middle";

            if (result.error) {
                ctx.fillStyle = "#ef4444"; // Red for error
                ctx.font = "bold 32px 'Kalam', cursive"; // Smaller for error
                ctx.fillText(result.error, startX, centerY);
            } else {
                ctx.fillStyle = isDark ? "#a78bfa" : "#7c3aed"; // Primary purple
                ctx.fillText(result.result.toString(), startX, centerY);
            }
        }
    }
  };

  useEffect(() => {
    redraw();
  }, [strokes, isDark, result]);

  const getPoint = (e: React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    // Notify parent to clear result when user starts writing again
    onDrawStart();
    
    setIsDrawing(true);
    const point = getPoint(e);
    setCurrentStroke([point]);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault(); // Stop scrolling on touch
    
    const point = getPoint(e);
    const newPoints = [...currentStroke, point];
    setCurrentStroke(newPoints);

    // Live drawing for performance (don't wait for state update to paint)
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && currentStroke.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = isDark ? '#ffffff' : '#1f2937';
      // Thicker strokes on touch devices usually feel better
      ctx.lineWidth = 'ontouchstart' in window ? 5 : 3; 
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      const lastPoint = currentStroke[currentStroke.length - 1];
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentStroke.length > 0) {
        const newStroke: Stroke = {
            points: currentStroke,
            color: isDark ? '#ffffff' : '#000000',
            width: 'ontouchstart' in window ? 5 : 3,
        };
        const updatedStrokes = [...strokes, newStroke];
        setStrokes(updatedStrokes);
        
        // Trigger AI analysis after a pause
        triggerAnalysis();
    }
    setCurrentStroke([]);
  };

  const triggerAnalysis = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    // Wait 1.0 seconds after drawing stops to send to AI
    timerRef.current = setTimeout(() => {
        const canvas = canvasRef.current;
        if(canvas) {
            // We need to capture the canvas. 
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            const tCtx = tempCanvas.getContext('2d');
            
            if (tCtx) {
                // Fill background
                tCtx.fillStyle = isDark ? '#111827' : '#ffffff';
                tCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
                // Draw image
                tCtx.drawImage(canvas, 0, 0);
                
                const dataUrl = tempCanvas.toDataURL('image/png');
                onCanvasUpdate(dataUrl);
            }
        }
    }, 1000);
  };

  return (
    <div ref={containerRef} className="w-full h-full relative touch-none cursor-crosshair">
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="block"
      />
      {strokes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40 select-none">
          <p className="text-2xl font-light text-gray-400 dark:text-gray-600 font-handwriting">
            Write a math problem... (e.g. 2 + 2 =)
          </p>
        </div>
      )}
    </div>
  );
};