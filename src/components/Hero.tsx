import React from 'react';
import { ArrowRight, CheckCircle, BarChart3, Download, Wheat, Sprout, Shield } from 'lucide-react';

interface HeroProps {
  onGetStarted: () => void;
  dark: boolean;
}

export const Hero: React.FC<HeroProps> = ({ onGetStarted, dark }) => {
  return (
    <div className="relative overflow-hidden">
      {/* Agricultural gradient background */}
      <div className="absolute inset-0 -z-10 bg-farm-gradient dark:from-sage-900 dark:via-soil-800 dark:to-earth-900" />
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-sage-200/40 dark:bg-sage-700/20 blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-harvest-200/40 dark:bg-harvest-700/20 blur-3xl" />
      <div className="ag-pattern absolute inset-0" />

      {/* Main Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 bg-white/70 dark:bg-sage-800/70 backdrop-blur px-4 py-2 rounded-full text-sm font-medium mb-8 ring-1 ring-sage-200/50 dark:ring-sage-600/50 text-sage-800 dark:text-sage-200">
            <Wheat className="h-4 w-4" />
            <span>AI-Powered Agricultural Analysis</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-sage-900 dark:text-sage-100 mb-6 leading-tight font-agri">
            Revolutionize Your
            <span className="block bg-gradient-to-r from-sage-600 via-harvest-600 to-earth-600 bg-clip-text text-transparent">Agricultural Analysis</span>
          </h1>
          
          <p className="text-lg md:text-xl text-sage-700 dark:text-sage-300 max-w-3xl mx-auto mb-12 leading-relaxed">
            Advanced AI-powered system designed for agricultural researchers, seed producers, 
            and quality control personnel to automatically analyze seed batches for damage 
            and pest infestation with unprecedented accuracy.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button
              onClick={onGetStarted}
              className="group bg-sage-600 hover:bg-sage-700 text-white px-8 py-4 rounded-xl font-semibold flex items-center gap-2 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
            >
              <span>Start Analysis</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </button>
            
            <button className="px-8 py-4 rounded-xl font-semibold transition-all text-sage-800 dark:text-sage-200 bg-white/70 dark:bg-sage-800/70 backdrop-blur ring-1 ring-sage-200/50 dark:ring-sage-600/50 hover:bg-white dark:hover:bg-sage-800">
              View Demo
            </button>
          </div>
        </div>
        
        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-20">
          <div className="card-farm p-6 hover:shadow-md transition-shadow">
            <div className="bg-sage-100 dark:bg-sage-700/30 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <CheckCircle className="h-6 w-6 text-sage-600 dark:text-sage-400" />
            </div>
            <h3 className="font-semibold text-sage-900 dark:text-sage-100 mb-2">Damage Detection</h3>
            <p className="text-sage-700 dark:text-sage-300 text-sm">
              Automatically classifies seeds as healthy, cracked, discolored, or mold-infected
            </p>
          </div>
          
          <div className="card-farm p-6 hover:shadow-md transition-shadow">
            <div className="bg-earth-100 dark:bg-earth-900/30 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="h-6 w-6 text-earth-600 dark:text-earth-400" />
            </div>
            <h3 className="font-semibold text-sage-900 dark:text-sage-100 mb-2">Pest Analysis</h3>
            <p className="text-sage-700 dark:text-sage-300 text-sm">
              Counts insect eggs and visible holes with precise quantification
            </p>
          </div>
          
          <div className="card-farm p-6 hover:shadow-md transition-shadow">
            <div className="bg-harvest-100 dark:bg-harvest-900/30 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-harvest-600 dark:text-harvest-400" />
            </div>
            <h3 className="font-semibold text-sage-900 dark:text-sage-100 mb-2">Quality Assessment</h3>
            <p className="text-sage-700 dark:text-sage-300 text-sm">
              Calculates comprehensive damage severity scores (0-3) for quality assessment
            </p>
          </div>
          
          <div className="card-farm p-6 hover:shadow-md transition-shadow">
            <div className="bg-soil-100 dark:bg-soil-900/30 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <Download className="h-6 w-6 text-soil-600 dark:text-soil-400" />
            </div>
            <h3 className="font-semibold text-sage-900 dark:text-sage-100 mb-2">Export Reports</h3>
            <p className="text-sage-700 dark:text-sage-300 text-sm">
              Generate detailed CSV, Excel, and PDF reports for research and compliance
            </p>
          </div>
        </div>
        
        {/* Benefits Section */}
        <div className="card-farm p-10 md:p-12 grain-texture">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-sage-900 dark:text-sage-100 mb-4 font-agri">
              Why Choose AgriSeed Analyzer?
            </h2>
            <p className="text-sage-700 dark:text-sage-300 max-w-2xl mx-auto">
              Streamline your agricultural quality inspection process with cutting-edge AI technology
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-sage-100 dark:bg-sage-700/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                <span className="text-2xl font-bold text-sage-600 dark:text-sage-400">99%</span>
              </div>
              <h3 className="font-semibold text-sage-900 dark:text-sage-100 mb-2">Accuracy Rate</h3>
              <p className="text-sage-700 dark:text-sage-300 text-sm">
                Industry-leading precision in seed damage and pest detection
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-harvest-100 dark:bg-harvest-700/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                <span className="text-2xl font-bold text-harvest-600 dark:text-harvest-400">80%</span>
              </div>
              <h3 className="font-semibold text-sage-900 dark:text-sage-100 mb-2">Time Savings</h3>
              <p className="text-sage-700 dark:text-sage-300 text-sm">
                Reduce manual inspection time with automated batch processing
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-earth-100 dark:bg-earth-700/30 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                <span className="text-2xl font-bold text-earth-600 dark:text-earth-400">24/7</span>
              </div>
              <h3 className="font-semibold text-sage-900 dark:text-sage-100 mb-2">Availability</h3>
              <p className="text-sage-700 dark:text-sage-300 text-sm">
                Cloud-based solution accessible anytime, anywhere for your agricultural team
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};