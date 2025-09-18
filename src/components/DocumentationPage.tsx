import React from 'react';
import { ArrowLeft, Camera, Sun, Ruler, CheckCircle, AlertTriangle, Lightbulb, BookOpen, Download } from 'lucide-react';

interface DocumentationPageProps {
  onBack: () => void;
  dark: boolean;
}

export const DocumentationPage: React.FC<DocumentationPageProps> = ({ onBack, dark }) => {
  const downloadGuide = () => {
    // Create a simple text guide for download
    const guideContent = `
SEED IMAGE PREPARATION GUIDE
===========================

LIGHTING SETUP:
- Use natural daylight or LED lights (5000K-6500K)
- Ensure even illumination across the entire surface
- Avoid shadows and reflections
- Position lights at 45-degree angles for optimal results

SEED PLACEMENT:
- Use a clean, neutral background (white or light gray)
- Ensure seeds don't overlap or touch each other
- Maintain consistent spacing between seeds
- Arrange seeds in a single layer only

CAMERA SPECIFICATIONS:
- Minimum resolution: 1920x1080 (2MP)
- Recommended resolution: 3840x2160 (4K)
- Use macro lens for detailed close-ups
- Maintain consistent camera height (20-30cm above seeds)

BEST PRACTICES:
- Clean seeds before imaging to remove debris
- Use consistent seed orientation when possible
- Ensure stable camera mounting to avoid blur
- Take multiple shots for batch consistency
- Maintain room temperature (20-25°C)
- Control humidity levels (40-60% RH)

TROUBLESHOOTING:
- Blurry images: Check camera stability and focus
- Poor contrast: Adjust lighting or background
- Shadows: Use diffused lighting or light tent
- Color issues: Calibrate white balance

For technical support, contact: support@seedanalyzer.ai
    `;
    
    const blob = new Blob([guideContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'seed_preparation_guide.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>
        
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-100 to-amber-100 dark:from-green-900/30 dark:to-amber-900/30 px-4 py-2 rounded-full text-sm font-medium mb-6 ring-1 ring-green-200 dark:ring-green-800 text-green-800 dark:text-green-200">
            <BookOpen className="h-4 w-4" />
            <span>Complete Preparation Guide</span>
          </div>
          
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-4">
            How to Prepare <span className="text-green-600">Perfect Seed Images</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Follow these comprehensive guidelines to capture high-quality seed images that maximize 
            the accuracy of our AI analysis system.
          </p>
          
          <button
            onClick={downloadGuide}
            className="mt-6 inline-flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-sm hover:shadow-md"
          >
            <Download className="h-5 w-5" />
            <span>Download Complete Guide</span>
          </button>
        </div>
      </div>

      {/* Quick Tips Banner */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 mb-12">
        <div className="flex items-start space-x-4">
          <div className="bg-amber-100 dark:bg-amber-900/40 p-3 rounded-xl">
            <Lightbulb className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-100 mb-2">Quick Success Tips</h3>
            <ul className="text-amber-800 dark:text-amber-200 space-y-1">
              <li>• Use bright, even lighting without shadows</li>
              <li>• Keep seeds separated on a clean white background</li>
              <li>• Ensure your camera is steady and in focus</li>
              <li>• Take multiple shots for better accuracy</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="space-y-12">
        {/* Lighting Setup */}
        <section className="bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-2xl p-8 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-xl">
              <Sun className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Lighting Setup</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Optimal Lighting Conditions</h3>
              <ul className="space-y-3">
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Natural daylight (preferred)</span>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Use diffused natural light or LED lights with 5000K-6500K color temperature</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">Even illumination</span>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Ensure uniform brightness across the entire seed area</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">45-degree angle lighting</span>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Position lights at 45-degree angles to minimize shadows and reflections</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="bg-gray-50 dark:bg-slate-700 rounded-xl p-6">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Lighting Checklist</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded border-gray-300" />
                  <span className="text-gray-700 dark:text-gray-300">No harsh shadows visible</span>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded border-gray-300" />
                  <span className="text-gray-700 dark:text-gray-300">No reflective glare on seeds</span>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded border-gray-300" />
                  <span className="text-gray-700 dark:text-gray-300">Consistent color temperature</span>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded border-gray-300" />
                  <span className="text-gray-700 dark:text-gray-300">All seeds clearly visible</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Seed Placement */}
        <section className="bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-2xl p-8 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-xl">
              <Ruler className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Seed Placement Best Practices</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Background Setup</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Use clean white or light gray background</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Ensure background is larger than seed area</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Remove dust and debris from surface</span>
                </li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Seed Arrangement</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Keep seeds separated (no touching)</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Arrange in single layer only</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Maintain consistent spacing</span>
                </li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Quantity Guidelines</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">50-200 seeds per image (optimal)</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Avoid overcrowding the frame</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Leave border space around edges</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Camera Specifications */}
        <section className="bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-2xl p-8 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl">
              <Camera className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recommended Camera Specifications</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Technical Requirements</h3>
              <div className="space-y-4">
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Resolution</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Minimum: 1920×1080 (2MP)</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Recommended: 3840×2160 (4K)</p>
                </div>
                
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Lens Type</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Standard lens: 35-85mm equivalent</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Macro lens: For detailed close-ups</p>
                </div>
                
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Camera Height</h4>
                  <p className="text-sm text-green-600 dark:text-green-400">20-30cm above seed surface</p>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Camera Settings</h3>
              <div className="bg-gray-50 dark:bg-slate-700 rounded-xl p-6">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">ISO</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">100-400</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Aperture</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">f/8 - f/11</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Focus Mode</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Manual/Single AF</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">White Balance</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Daylight/Auto</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">File Format</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">JPEG/PNG</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Examples Section */}
        <section className="bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-2xl p-8 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Ideal vs Non-Ideal Examples</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Good Examples */}
            <div className="border-2 border-green-200 dark:border-green-800 rounded-xl p-6 bg-green-50/50 dark:bg-green-900/10">
              <div className="flex items-center space-x-2 mb-4">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">Ideal Images</h3>
              </div>
              <ul className="space-y-2 text-sm text-green-800 dark:text-green-200">
                <li>• Clear, sharp focus on all seeds</li>
                <li>• Even lighting without shadows</li>
                <li>• Clean white background</li>
                <li>• Seeds well-separated</li>
                <li>• Good contrast between seeds and background</li>
                <li>• Consistent image quality</li>
                <li>• No motion blur or camera shake</li>
              </ul>
            </div>
            
            {/* Bad Examples */}
            <div className="border-2 border-red-200 dark:border-red-800 rounded-xl p-6 bg-red-50/50 dark:bg-red-900/10">
              <div className="flex items-center space-x-2 mb-4">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <h3 className="text-lg font-semibold text-red-900 dark:text-red-100">Avoid These Issues</h3>
              </div>
              <ul className="space-y-2 text-sm text-red-800 dark:text-red-200">
                <li>• Blurry or out-of-focus images</li>
                <li>• Harsh shadows or uneven lighting</li>
                <li>• Cluttered or dark backgrounds</li>
                <li>• Overlapping or touching seeds</li>
                <li>• Poor contrast or color distortion</li>
                <li>• Multiple layers of seeds</li>
                <li>• Reflections or glare on seeds</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Environmental Conditions */}
        <section className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl p-8 border border-blue-200 dark:border-blue-800">
          <h2 className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-6">Environmental Conditions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900/40 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🌡️</span>
              </div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Temperature</h3>
              <p className="text-blue-800 dark:text-blue-200 text-sm">Maintain room temperature between 20-25°C for consistent results</p>
            </div>
            
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900/40 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💧</span>
              </div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Humidity</h3>
              <p className="text-blue-800 dark:text-blue-200 text-sm">Keep humidity levels between 40-60% RH to prevent seed changes</p>
            </div>
            
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900/40 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🌪️</span>
              </div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Air Flow</h3>
              <p className="text-blue-800 dark:text-blue-200 text-sm">Minimize air movement to prevent seed displacement during imaging</p>
            </div>
          </div>
        </section>

        {/* Troubleshooting */}
        <section className="bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-2xl p-8 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Common Issues & Solutions</h2>
          
          <div className="space-y-6">
            {[
              {
                problem: "Images appear blurry or out of focus",
                solutions: ["Use a tripod or stable surface", "Check camera autofocus settings", "Ensure sufficient lighting", "Use timer or remote shutter release"]
              },
              {
                problem: "Seeds are hard to distinguish from background",
                solutions: ["Use white or light gray background", "Improve lighting setup", "Adjust camera white balance", "Increase contrast in camera settings"]
              },
              {
                problem: "Shadows affecting seed visibility",
                solutions: ["Use diffused lighting sources", "Position lights at 45-degree angles", "Add fill lighting from opposite side", "Use light tent or softbox"]
              },
              {
                problem: "Color accuracy issues",
                solutions: ["Calibrate camera white balance", "Use consistent lighting temperature", "Avoid mixed lighting sources", "Post-process for color correction"]
              }
            ].map((item, index) => (
              <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <span>{item.problem}</span>
                </h3>
                <ul className="space-y-1">
                  {item.solutions.map((solution, idx) => (
                    <li key={idx} className="flex items-start space-x-2 text-sm text-gray-600 dark:text-gray-300">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{solution}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="mt-16 text-center p-8 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-2xl border border-green-200 dark:border-green-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Need More Help?</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Our technical support team is here to help you achieve the best results with your seed analysis.
        </p>
        <div className="flex justify-center space-x-4">
          <a 
            href="mailto:support@seedanalyzer.ai" 
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-all"
          >
            Contact Support
          </a>
          <button 
            onClick={downloadGuide}
            className="bg-white dark:bg-slate-700 text-green-600 dark:text-green-400 px-6 py-3 rounded-xl font-semibold border border-green-200 dark:border-green-800 hover:bg-green-50 dark:hover:bg-slate-600 transition-all"
          >
            Download Guide
          </button>
        </div>
      </div>
    </div>
  );
};