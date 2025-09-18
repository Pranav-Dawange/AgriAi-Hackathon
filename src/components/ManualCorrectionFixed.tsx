import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Undo, Redo, Square, Circle, Brush, Eraser, Save, RefreshCw, Download } from 'lucide-react';

interface BoundingBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'healthy' | 'cracked' | 'discolored' | 'mold';
}

interface BrushStroke {
  id: string;
  points: { x: number; y: number }[];
  type: 'healthy' | 'cracked' | 'discolored' | 'mold';
  brushSize: number;
}

interface ManualCorrectionProps {
  imageUrl: string;
  filename: string;
  onSave: (corrections: any) => void;
  onBack: () => void;
  dark: boolean;
}

export const ManualCorrection: React.FC<ManualCorrectionProps> = ({ 
  imageUrl, 
  filename, 
  onSave, 
  onBack, 
  dark 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'box' | 'brush' | 'eraser'>('box');
  const [seedType, setSeedType] = useState<'healthy' | 'cracked' | 'discolored' | 'mold'>('healthy');
  const [boundingBoxes, setBoundingBoxes] = useState<BoundingBox[]>([]);
  const [brushStrokes, setBrushStrokes] = useState<BrushStroke[]>([]);
  const [currentBox, setCurrentBox] = useState<Partial<BoundingBox> | null>(null);
  const [currentStroke, setCurrentStroke] = useState<BrushStroke | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [scale, setScale] = useState(1);
  const [brushSize, setBrushSize] = useState(10);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (imageRef.current && canvasRef.current && imageLoaded) {
      const canvas = canvasRef.current;
      const image = imageRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        
        const containerWidth = 800;
        const containerHeight = 600;
        const scaleX = containerWidth / image.naturalWidth;
        const scaleY = containerHeight / image.naturalHeight;
        const newScale = Math.min(scaleX, scaleY, 1);
        setScale(newScale);
        
        canvas.style.width = `${image.naturalWidth * newScale}px`;
        canvas.style.height = `${image.naturalHeight * newScale}px`;
        
        redrawCanvas();
      }
    }
  }, [imageLoaded, boundingBoxes, brushStrokes, currentBox, currentStroke, mousePosition]);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    const ctx = canvas?.getContext('2d');
    
    if (!canvas || !image || !ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);
    
    // Draw brush strokes
    brushStrokes.forEach(stroke => {
      if (stroke.points.length > 0) {
        ctx.strokeStyle = getColorForType(stroke.type);
        ctx.fillStyle = getColorForType(stroke.type);
        ctx.lineWidth = stroke.brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        if (stroke.points.length === 1) {
          // Single point - draw a circle
          const point = stroke.points[0];
          ctx.beginPath();
          ctx.arc(point.x, point.y, stroke.brushSize / 2, 0, 2 * Math.PI);
          ctx.fill();
        } else {
          // Multiple points - draw connected lines
          ctx.beginPath();
          ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
          for (let i = 1; i < stroke.points.length; i++) {
            ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
          }
          ctx.stroke();
          
          // Draw circles at each point for smoother appearance
          stroke.points.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, stroke.brushSize / 2, 0, 2 * Math.PI);
            ctx.fill();
          });
        }
      }
    });
    
    // Draw bounding boxes
    boundingBoxes.forEach(box => {
      ctx.strokeStyle = getColorForType(box.type);
      ctx.fillStyle = getColorForType(box.type) + '40';
      ctx.lineWidth = 2;
      
      ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.strokeRect(box.x, box.y, box.width, box.height);
      
      ctx.fillStyle = getColorForType(box.type);
      ctx.font = '14px Arial';
      ctx.fillText(box.type, box.x + 5, box.y - 5);
    });
    
    // Draw current stroke being drawn
    if (currentStroke && currentStroke.points.length > 0) {
      ctx.strokeStyle = getColorForType(currentStroke.type);
      ctx.fillStyle = getColorForType(currentStroke.type);
      ctx.lineWidth = currentStroke.brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      if (currentStroke.points.length === 1) {
        const point = currentStroke.points[0];
        ctx.beginPath();
        ctx.arc(point.x, point.y, currentStroke.brushSize / 2, 0, 2 * Math.PI);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(currentStroke.points[0].x, currentStroke.points[0].y);
        for (let i = 1; i < currentStroke.points.length; i++) {
          ctx.lineTo(currentStroke.points[i].x, currentStroke.points[i].y);
        }
        ctx.stroke();
        
        // Draw circles at each point for smoother appearance
        currentStroke.points.forEach(point => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, currentStroke.brushSize / 2, 0, 2 * Math.PI);
          ctx.fill();
        });
      }
    }
    
    // Draw current box being drawn
    if (currentBox && currentBox.x !== undefined && currentBox.y !== undefined && 
        currentBox.width !== undefined && currentBox.height !== undefined) {
      ctx.strokeStyle = getColorForType(seedType);
      ctx.fillStyle = getColorForType(seedType) + '40';
      ctx.lineWidth = 2;
      
      ctx.fillRect(currentBox.x, currentBox.y, currentBox.width, currentBox.height);
      ctx.strokeRect(currentBox.x, currentBox.y, currentBox.width, currentBox.height);
    }
    
    // Draw cursor indicator for brush/eraser
    if (mousePosition && (tool === 'brush' || tool === 'eraser') && !isDrawing) {
      ctx.strokeStyle = tool === 'eraser' ? '#FF0000' : getColorForType(seedType);
      ctx.fillStyle = tool === 'eraser' ? 'rgba(255, 0, 0, 0.2)' : getColorForType(seedType) + '20';
      ctx.lineWidth = 2;
      
      ctx.beginPath();
      ctx.arc(mousePosition.x, mousePosition.y, brushSize / 2, 0, 2 * Math.PI);
      ctx.stroke();
      if (tool === 'eraser') {
        ctx.fill();
      }
    }
  };

  const getColorForType = (type: string) => {
    switch (type) {
      case 'healthy': return '#22C55E';
      case 'cracked': return '#F59E0B';
      case 'discolored': return '#EF4444';
      case 'mold': return '#8B5CF6';
      default: return '#6B7280';
    }
  };

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / scale);
    const y = ((e.clientY - rect.top) / scale);
    
    return { x, y };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoordinates(e);
    setIsDrawing(true);
    
    if (tool === 'box') {
      setCurrentBox({ x, y, width: 0, height: 0 });
    } else if (tool === 'brush') {
      const newStroke: BrushStroke = {
        id: Math.random().toString(36).substring(7),
        points: [{ x, y }],
        type: seedType,
        brushSize
      };
      setCurrentStroke(newStroke);
      redrawCanvas();
    } else if (tool === 'eraser') {
      eraseAtPosition(x, y);
      redrawCanvas();
    }
  };

  const eraseAtPosition = (x: number, y: number) => {
    const eraserRadius = brushSize;
    
    // Remove brush strokes that intersect with eraser
    setBrushStrokes(prev => prev.filter(stroke => {
      return !stroke.points.some(point => {
        const distance = Math.sqrt((point.x - x) ** 2 + (point.y - y) ** 2);
        return distance <= eraserRadius;
      });
    }));
    
    // Remove bounding boxes that intersect with eraser
    setBoundingBoxes(prev => prev.filter(box => {
      return !(x >= box.x - eraserRadius && x <= box.x + box.width + eraserRadius && 
               y >= box.y - eraserRadius && y <= box.y + box.height + eraserRadius);
    }));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoordinates(e);
    
    // Update mouse position for cursor indicator
    setMousePosition({ x, y });
    
    if (!isDrawing) {
      // Just update cursor position and redraw if using brush/eraser tools
      if (tool === 'brush' || tool === 'eraser') {
        redrawCanvas();
      }
      return;
    }
    
    if (tool === 'box' && currentBox) {
      const width = x - (currentBox.x || 0);
      const height = y - (currentBox.y || 0);
      setCurrentBox({ ...currentBox, width, height });
      redrawCanvas();
    } else if (tool === 'brush' && currentStroke) {
      const updatedStroke = {
        ...currentStroke,
        points: [...currentStroke.points, { x, y }]
      };
      setCurrentStroke(updatedStroke);
      redrawCanvas();
    } else if (tool === 'eraser') {
      eraseAtPosition(x, y);
      redrawCanvas();
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    
    if (tool === 'box' && currentBox && currentBox.width && currentBox.height && 
        Math.abs(currentBox.width) > 10 && Math.abs(currentBox.height) > 10) {
      const newBox: BoundingBox = {
        id: Math.random().toString(36).substring(7),
        x: Math.min(currentBox.x || 0, (currentBox.x || 0) + (currentBox.width || 0)),
        y: Math.min(currentBox.y || 0, (currentBox.y || 0) + (currentBox.height || 0)),
        width: Math.abs(currentBox.width || 0),
        height: Math.abs(currentBox.height || 0),
        type: seedType
      };
      setBoundingBoxes(prev => [...prev, newBox]);
    } else if (tool === 'brush' && currentStroke && currentStroke.points.length > 0) {
      setBrushStrokes(prev => [...prev, currentStroke]);
    }
    
    setIsDrawing(false);
    setCurrentBox(null);
    setCurrentStroke(null);
    redrawCanvas();
  };

  const handleMouseLeave = () => {
    setIsDrawing(false);
    setMousePosition(null);
    setCurrentBox(null);
    setCurrentStroke(null);
    redrawCanvas();
  };

  const clearAll = () => {
    setBoundingBoxes([]);
    setBrushStrokes([]);
  };

  const handleSave = () => {
    onSave({ boxes: boundingBoxes, strokes: brushStrokes });
  };

  const exportAnnotations = () => {
    const annotationsData = {
      filename,
      imageWidth: imageRef.current?.naturalWidth || 0,
      imageHeight: imageRef.current?.naturalHeight || 0,
      boundingBoxes,
      brushStrokes
    };
    
    const blob = new Blob([JSON.stringify(annotationsData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_annotations.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Analysis</span>
        </button>
        
        <div className="bg-gradient-to-r from-green-50 to-amber-50 dark:from-green-900/20 dark:to-amber-900/20 p-6 rounded-2xl border border-green-200 dark:border-green-800">
          <h1 className="text-2xl font-bold text-green-900 dark:text-green-100 mb-2">Manual Seed Correction</h1>
          <p className="text-green-700 dark:text-green-300">
            Mark individual seeds manually if auto-detection fails. Use the drawing tools to adjust segmentation boundaries.
          </p>
          <div className="mt-3 text-sm text-green-600 dark:text-green-400">
            <strong>Instructions:</strong> Select a tool and seed type, then draw bounding boxes around seeds or use brush to paint areas. 
            Use eraser to remove unwanted annotations.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tools Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-2xl p-6 shadow-sm ring-1 ring-black/5 dark:ring-white/10 sticky top-24">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Drawing Tools</h3>
            
            {/* Tool Selection */}
            <div className="space-y-3 mb-6">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Tool</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setTool('box')}
                    className={`p-3 rounded-lg border transition-all ${
                      tool === 'box'
                        ? 'bg-green-600 text-white border-green-600'
                        : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-green-400'
                    }`}
                  >
                    <Square className="h-5 w-5 mx-auto" />
                  </button>
                  <button
                    onClick={() => setTool('brush')}
                    className={`p-3 rounded-lg border transition-all ${
                      tool === 'brush'
                        ? 'bg-green-600 text-white border-green-600'
                        : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-green-400'
                    }`}
                  >
                    <Brush className="h-5 w-5 mx-auto" />
                  </button>
                  <button
                    onClick={() => setTool('eraser')}
                    className={`p-3 rounded-lg border transition-all ${
                      tool === 'eraser'
                        ? 'bg-green-600 text-white border-green-600'
                        : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-green-400'
                    }`}
                  >
                    <Eraser className="h-5 w-5 mx-auto" />
                  </button>
                </div>
              </div>
              
              {/* Brush Size */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                  Brush Size: {brushSize}px
                </label>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              
              {/* Seed Type Selection */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Seed Type</label>
                <div className="space-y-2">
                  {[
                    { key: 'healthy', label: 'Healthy', color: '#22C55E' },
                    { key: 'cracked', label: 'Cracked', color: '#F59E0B' },
                    { key: 'discolored', label: 'Discolored', color: '#EF4444' },
                    { key: 'mold', label: 'Mold', color: '#8B5CF6' }
                  ].map(type => (
                    <button
                      key={type.key}
                      onClick={() => setSeedType(type.key as any)}
                      className={`w-full p-3 rounded-lg border transition-all flex items-center space-x-3 ${
                        seedType === type.key
                          ? 'border-2 bg-gray-50 dark:bg-slate-700'
                          : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                      }`}
                    >
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: type.color }} />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={clearAll}
                className="w-full p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 flex items-center justify-center space-x-2"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Clear All</span>
              </button>
              
              <button
                onClick={exportAnnotations}
                className="w-full p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 flex items-center justify-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
              
              <button
                onClick={handleSave}
                className="w-full p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>Save Corrections</span>
              </button>
            </div>
            
            {/* Statistics */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Annotations</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Bounding Boxes</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">{boundingBoxes.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Brush Strokes</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">{brushStrokes.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="lg:col-span-3">
          <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-2xl p-6 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{filename}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Use the tools to mark seeds. Box tool for precise boundaries, brush for freehand marking, eraser to remove annotations.
              </p>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-6 bg-gray-50/50 dark:bg-slate-900/50">
              <div className="relative inline-block">
                <img
                  ref={imageRef}
                  src={imageUrl}
                  alt={filename}
                  className="hidden"
                  onLoad={() => setImageLoaded(true)}
                />
                
                {imageLoaded && (
                  <canvas
                    ref={canvasRef}
                    className={`border border-gray-300 dark:border-gray-600 rounded-lg ${
                      tool === 'box' ? 'cursor-crosshair' : 
                      tool === 'brush' ? 'cursor-crosshair' : 
                      tool === 'eraser' ? 'cursor-crosshair' : 'cursor-default'
                    }`}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseLeave}
                  />
                )}
                
                {!imageLoaded && (
                  <div className="w-full h-96 flex items-center justify-center bg-gray-100 dark:bg-slate-700 rounded-lg">
                    <span className="text-gray-500 dark:text-gray-400">Loading image...</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-4 flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
              <span>Total annotations: {boundingBoxes.length + brushStrokes.length}</span>
              <span>Scale: {(scale * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};