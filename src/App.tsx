import React, { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { UploadSection } from './components/UploadSection';
import { AnalysisResults } from './components/AnalysisResults';
import { AnalysisReport } from './components/AnalysisReport';
import { ManualCorrection } from './components/ManualCorrectionFixed';
import { DocumentationPage } from './components/DocumentationPage';
import { QualityCertification } from './components/QualityCertification';
import { SmartRecommendations } from './components/SmartRecommendations';

export interface SeedAnalysis {
  id: string;
  filename: string;
  uploadTime: string;
  totalSeeds: number;
  healthySeeds: number;
  crackedSeeds: number;
  discoloredSeeds: number;
  moldSeeds: number;
  avgDamageScore: number;
  eggCount: number;
  holeCount: number;
  overallQuality: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  imageUrl?: string; // Add image URL for manual correction
}

interface BoundingBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'healthy' | 'cracked' | 'discolored' | 'mold';
}

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'upload' | 'results' | 'report' | 'manual-correction' | 'documentation' | 'certification' | 'recommendations'>('home');
  const [dark, setDark] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<SeedAnalysis[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<SeedAnalysis | null>(null);
  const [correctionImage, setCorrectionImage] = useState<{url: string, filename: string} | null>(null);

  const handleAnalysisComplete = (results: SeedAnalysis[]) => {
    setAnalysisResults(results);
    setCurrentView('results');
  };

  const handleViewReport = (analysis: SeedAnalysis) => {
    setSelectedAnalysis(analysis);
    setCurrentView('report');
  };

  const handleQualityCertification = (analysis: SeedAnalysis) => {
    setSelectedAnalysis(analysis);
    setCurrentView('certification');
  };

  const handleSmartRecommendations = () => {
    setCurrentView('recommendations');
  };

  const handleManualCorrection = (imageUrl: string, filename: string) => {
    setCorrectionImage({ url: imageUrl, filename });
    setCurrentView('manual-correction');
  };

  const handleSaveCorrections = (corrections: any[]) => {
    // Handle saved corrections - could update analysis results or send to backend
    console.log('Saved corrections:', corrections);
    setCurrentView('results');
  };

  return (
    <div className={`${dark ? 'dark' : ''} min-h-screen bg-farm-gradient dark:from-sage-900 dark:to-soil-900 ag-pattern`}>
      <Header 
        currentView={currentView} 
        onNavigate={setCurrentView}
        hasResults={analysisResults.length > 0}
        dark={dark}
      />
      
      {currentView === 'home' && (
        <>
          <div className="flex justify-end max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <button
              onClick={() => setDark(v => !v)}
              className="text-sm px-3 py-1.5 rounded-lg border border-sage-300/60 bg-white/70 backdrop-blur hover:bg-white dark:border-sage-600/50 dark:bg-sage-700/50 dark:text-sage-100 dark:hover:bg-sage-600/60 transition-all"
            >
              {dark ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
          <Hero onGetStarted={() => setCurrentView('upload')} dark={dark} />
        </>
      )}
      
      {currentView === 'upload' && (
        <UploadSection 
          onAnalysisComplete={handleAnalysisComplete}
          onBack={() => setCurrentView('home')}
          onManualCorrection={handleManualCorrection}
          dark={dark}
        />
      )}
      
      {currentView === 'results' && (
        <AnalysisResults 
          results={analysisResults}
          onViewReport={handleViewReport}
          onQualityCertification={handleQualityCertification}
          onSmartRecommendations={handleSmartRecommendations}
          onManualCorrection={handleManualCorrection}
          onBack={() => setCurrentView('upload')}
          dark={dark}
        />
      )}
      
      {currentView === 'report' && selectedAnalysis && (
        <AnalysisReport 
          analysis={selectedAnalysis}
          onBack={() => setCurrentView('results')}
          dark={dark}
        />
      )}
      
      {currentView === 'certification' && selectedAnalysis && (
        <QualityCertification 
          analysis={selectedAnalysis}
          onBack={() => setCurrentView('results')}
          dark={dark}
        />
      )}
      
      {currentView === 'recommendations' && (
        <SmartRecommendations 
          results={analysisResults}
          onBack={() => setCurrentView('results')}
          dark={dark}
        />
      )}
      
      {currentView === 'manual-correction' && correctionImage && (
        <ManualCorrection 
          imageUrl={correctionImage.url}
          filename={correctionImage.filename}
          onSave={handleSaveCorrections}
          onBack={() => setCurrentView('results')}
          dark={dark}
        />
      )}
      
      {currentView === 'documentation' && (
        <DocumentationPage 
          onBack={() => setCurrentView('home')}
          dark={dark}
        />
      )}
    </div>
  );
}

export default App;