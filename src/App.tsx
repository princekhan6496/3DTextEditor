import React, { useState, useRef, useEffect } from 'react';
import { Upload, Download, Type, Palette, Move, RotateCcw, Settings, Layers, Eye, EyeOff } from 'lucide-react';

interface TextStyle {
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  x: number;
  y: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  depth: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffset: number;
  bendIntensity: number;
  perspectiveDistance: number;
  maskMode: 'none' | 'behind' | 'over' | 'blend';
  opacity: number;
  skewX: number;
  skewY: number;
  scaleX: number;
  scaleY: number;
}

function App() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showDepthGuide, setShowDepthGuide] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [textStyle, setTextStyle] = useState<TextStyle>({
    text: 'Your 3D Text',
    fontSize: 48,
    fontFamily: 'Arial',
    color: '#ffffff',
    x: 50,
    y: 50,
    rotationX: 0,
    rotationY: 0,
    rotationZ: 0,
    depth: 20,
    shadowColor: '#000000',
    shadowBlur: 10,
    shadowOffset: 5,
    bendIntensity: 0,
    perspectiveDistance: 1000,
    maskMode: 'none',
    opacity: 1,
    skewX: 0,
    skewY: 0,
    scaleX: 1,
    scaleY: 1
  });

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0 && files[0].type.startsWith('image/')) {
      handleImageUpload(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const exportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = '3d-text-image.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const updateCanvas = () => {
    const canvas = canvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!canvas || !uploadedImage) return;

    const ctx = canvas.getContext('2d');
    const maskCtx = maskCanvas?.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      if (maskCanvas) {
        maskCanvas.width = img.width;
        maskCanvas.height = img.height;
      }
      
      // Draw the image
      ctx.drawImage(img, 0, 0);
      
      // Create depth mask if needed
      if (textStyle.maskMode !== 'none' && maskCtx) {
        maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        maskCtx.drawImage(img, 0, 0);
        
        // Apply grayscale filter for depth detection
        const imageData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
          const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
          data[i] = gray;
          data[i + 1] = gray;
          data[i + 2] = gray;
        }
        
        maskCtx.putImageData(imageData, 0, 0);
      }
      
      // Configure text style
      const fontSize = textStyle.fontSize * textStyle.scaleY;
      ctx.font = `bold ${fontSize}px ${textStyle.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Calculate position
      const x = (textStyle.x / 100) * canvas.width;
      const y = (textStyle.y / 100) * canvas.height;
      
      // Save context
      ctx.save();
      
      // Set global alpha for opacity
      ctx.globalAlpha = textStyle.opacity;
      
      // Apply transformations
      ctx.translate(x, y);
      ctx.rotate((textStyle.rotationZ * Math.PI) / 180);
      ctx.scale(textStyle.scaleX, textStyle.scaleY);
      ctx.transform(1, textStyle.skewY / 100, textStyle.skewX / 100, 1, 0, 0);
      
      // Apply bending effect
      if (textStyle.bendIntensity > 0) {
        const bendRadius = textStyle.bendIntensity * 10;
        const textWidth = ctx.measureText(textStyle.text).width;
        
        // Draw text with curve effect
        const chars = textStyle.text.split('');
        let currentX = -textWidth / 2;
        
        chars.forEach((char, index) => {
          const charWidth = ctx.measureText(char).width;
          const angle = (currentX / bendRadius) * (Math.PI / 180) * textStyle.bendIntensity;
          
          ctx.save();
          ctx.translate(currentX + charWidth / 2, 0);
          ctx.rotate(angle);
          ctx.translate(0, Math.sin(angle) * bendRadius);
          
          // Draw 3D depth layers for each character
          for (let i = textStyle.depth; i > 0; i--) {
            ctx.save();
            const depthAlpha = 0.1 + (i / textStyle.depth) * 0.3;
            ctx.fillStyle = `rgba(0, 0, 0, ${depthAlpha})`;
            ctx.fillText(char, i * 1.5, i * 1.5);
            ctx.restore();
          }
          
          // Draw main character
          ctx.fillStyle = textStyle.color;
          ctx.fillText(char, 0, 0);
          
          ctx.restore();
          currentX += charWidth;
        });
      } else {
        // Standard 3D effect by drawing multiple layers
        for (let i = textStyle.depth; i > 0; i--) {
          ctx.save();
          const depthAlpha = 0.1 + (i / textStyle.depth) * 0.3;
          let depthColor = 'rgba(0, 0, 0, ' + depthAlpha + ')';
          
          // Apply mask mode effects
          if (textStyle.maskMode === 'behind') {
            depthColor = `rgba(100, 100, 100, ${depthAlpha * 0.5})`;
          } else if (textStyle.maskMode === 'blend') {
            depthColor = `rgba(50, 50, 50, ${depthAlpha * 0.7})`;
          }
          
          ctx.fillStyle = depthColor;
          ctx.fillText(textStyle.text, i * 2, i * 2);
          ctx.restore();
        }
        
        // Draw the main text
        ctx.fillStyle = textStyle.color;
        ctx.fillText(textStyle.text, 0, 0);
      }
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${0.1 + (i / textStyle.depth) * 0.3})`;
        ctx.fillText(textStyle.text, i * 2, i * 2);
        ctx.restore();
      }
      
      // Restore context
      ctx.restore();
    };
    img.src = uploadedImage;
  };

  useEffect(() => {
    if (uploadedImage) {
      updateCanvas();
    }
  }, [uploadedImage, textStyle]);

  const generate3DTextStyle = (): React.CSSProperties => {
    const perspective = `${textStyle.perspectiveDistance}px`;
    
    return {
      fontSize: `${textStyle.fontSize * textStyle.scaleY}px`,
      fontFamily: textStyle.fontFamily,
      color: textStyle.color,
      position: 'absolute',
      left: `${textStyle.x}%`,
      top: `${textStyle.y}%`,
      transform: `
        translate(-50%, -50%)
        perspective(${perspective})
        rotateX(${textStyle.rotationX}deg)
        rotateY(${textStyle.rotationY}deg)
        rotateZ(${textStyle.rotationZ}deg)
        skew(${textStyle.skewX}deg, ${textStyle.skewY}deg)
        scale(${textStyle.scaleX}, ${textStyle.scaleY})
      `,
      textShadow: `
        ${textStyle.shadowOffset}px ${textStyle.shadowOffset}px ${textStyle.shadowBlur}px ${textStyle.shadowColor},
        ${textStyle.depth}px ${textStyle.depth}px 0 rgba(0,0,0,0.3),
        ${textStyle.depth * 2}px ${textStyle.depth * 2}px 0 rgba(0,0,0,0.2),
        ${textStyle.depth * 3}px ${textStyle.depth * 3}px 0 rgba(0,0,0,0.1)
      `,
      fontWeight: 'bold',
      userSelect: 'none',
      transformStyle: 'preserve-3d',
      opacity: textStyle.opacity,
      filter: textStyle.maskMode === 'behind' ? 'brightness(0.7) contrast(1.2)' : 'none',
      mixBlendMode: textStyle.maskMode === 'blend' ? 'multiply' : 'normal',
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            3D Text Image Editor
          </h1>
          <p className="text-xl text-gray-300">
            Create stunning 3D text overlays on your images
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Type className="w-5 h-5" />
                Text Settings
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Text</label>
                  <input
                    type="text"
                    value={textStyle.text}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, text: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your text"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Font Size: {textStyle.fontSize}px</label>
                  <input
                    type="range"
                    min="16"
                    max="120"
                    value={textStyle.fontSize}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Font Family</label>
                  <select
                    value={textStyle.fontFamily}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, fontFamily: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Arial">Arial</option>
                    <option value="Helvetica">Helvetica</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Verdana">Verdana</option>
                    <option value="Impact">Impact</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Text Color</label>
                  <input
                    type="color"
                    value={textStyle.color}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, color: e.target.value }))}
                    className="w-full h-10 bg-white/10 border border-white/20 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Move className="w-5 h-5" />
                Position & Transform
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">X Position: {textStyle.x}%</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={textStyle.x}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, x: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Y Position: {textStyle.y}%</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={textStyle.y}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, y: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Rotation X: {textStyle.rotationX}°</label>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={textStyle.rotationX}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, rotationX: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Rotation Y: {textStyle.rotationY}°</label>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={textStyle.rotationY}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, rotationY: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Rotation Z: {textStyle.rotationZ}°</label>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={textStyle.rotationZ}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, rotationZ: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">3D Depth: {textStyle.depth}px</label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={textStyle.depth}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, depth: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bend Intensity: {textStyle.bendIntensity}</label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.1"
                    value={textStyle.bendIntensity}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, bendIntensity: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Perspective: {textStyle.perspectiveDistance}px</label>
                  <input
                    type="range"
                    min="500"
                    max="2000"
                    value={textStyle.perspectiveDistance}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, perspectiveDistance: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5" />
                Advanced Effects
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Depth Mode</label>
                  <select
                    value={textStyle.maskMode}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, maskMode: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="none">Normal</option>
                    <option value="over">Over Objects</option>
                    <option value="behind">Behind Objects</option>
                    <option value="blend">Blend Mode</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Opacity: {Math.round(textStyle.opacity * 100)}%</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={textStyle.opacity}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, opacity: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Skew X: {textStyle.skewX}°</label>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    value={textStyle.skewX}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, skewX: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Skew Y: {textStyle.skewY}°</label>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    value={textStyle.skewY}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, skewY: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Scale X: {textStyle.scaleX.toFixed(1)}</label>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={textStyle.scaleX}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, scaleX: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Scale Y: {textStyle.scaleY.toFixed(1)}</label>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={textStyle.scaleY}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, scaleY: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <button
                  onClick={() => setShowDepthGuide(!showDepthGuide)}
                  className="w-full bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 border border-white/20 flex items-center justify-center gap-2"
                >
                  {showDepthGuide ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {showDepthGuide ? 'Hide' : 'Show'} Depth Guide
                </button>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Shadow Settings
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Shadow Color</label>
                  <input
                    type="color"
                    value={textStyle.shadowColor}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, shadowColor: e.target.value }))}
                    className="w-full h-10 bg-white/10 border border-white/20 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Shadow Blur: {textStyle.shadowBlur}px</label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={textStyle.shadowBlur}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, shadowBlur: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Shadow Offset: {textStyle.shadowOffset}px</label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={textStyle.shadowOffset}
                    onChange={(e) => setTextStyle(prev => ({ ...prev, shadowOffset: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Preview and Upload */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload Area */}
            {!uploadedImage && (
              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${
                  isDragging 
                    ? 'border-blue-500 bg-blue-500/10' 
                    : 'border-white/30 bg-white/5 hover:bg-white/10'
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Upload Your Image</h3>
                <p className="text-gray-400 mb-6">Drag and drop an image here, or click to browse</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
                >
                  Choose Image
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </div>
            )}

            {/* Preview Area */}
            {uploadedImage && (
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-white">Preview</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 border border-white/20"
                    >
                      Change Image
                    </button>
                    <button
                      onClick={exportImage}
                      className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                  </div>
                </div>
                
                <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ perspective: '1000px' }}>
                  <img
                    src={uploadedImage}
                    alt="Uploaded"
                    className={`w-full h-auto max-h-96 object-contain ${showDepthGuide ? 'opacity-50' : ''}`}
                  />
                  {showDepthGuide && (
                    <div className="absolute inset-0 bg-gradient-to-br from-red-500/30 via-yellow-500/30 to-blue-500/30 pointer-events-none">
                      <div className="absolute inset-0 bg-black/20"></div>
                      <div className="absolute top-4 left-4 text-white text-sm bg-black/50 px-2 py-1 rounded">
                        Depth Guide: Red=Front, Blue=Back
                      </div>
                    </div>
                  )}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={generate3DTextStyle()}
                  >
                    {textStyle.text}
                  </div>
                </div>
              </div>
            )}

            {/* Hidden Canvas for Export */}
            <canvas ref={canvasRef} className="hidden" />
            <canvas ref={maskCanvasRef} className="hidden" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;