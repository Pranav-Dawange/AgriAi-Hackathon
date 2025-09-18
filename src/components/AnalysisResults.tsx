import React from 'react';
import { ArrowLeft, Eye, Download, BarChart3, AlertTriangle, CheckCircle, Edit, Award, Brain } from 'lucide-react';
import { SeedAnalysis } from '../App';
import { Chart } from './Chart';

interface AnalysisResultsProps {
  results: SeedAnalysis[];
  onViewReport: (analysis: SeedAnalysis) => void;
  onQualityCertification?: (analysis: SeedAnalysis) => void;
  onSmartRecommendations?: () => void;
  onManualCorrection?: (imageUrl: string, filename: string) => void;
  onBack: () => void;
  dark: boolean;
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({ 
  results, 
  onViewReport, 
  onQualityCertification,
  onSmartRecommendations,
  onManualCorrection,
  onBack,
  dark 
}) => {
  // Calculate aggregate statistics
  const totalSeeds = results.reduce((sum, r) => sum + r.totalSeeds, 0);
  const totalHealthy = results.reduce((sum, r) => sum + r.healthySeeds, 0);
  const totalCracked = results.reduce((sum, r) => sum + r.crackedSeeds, 0);
  const totalDiscolored = results.reduce((sum, r) => sum + r.discoloredSeeds, 0);
  const totalMold = results.reduce((sum, r) => sum + r.moldSeeds, 0);
  const totalEggs = results.reduce((sum, r) => sum + r.eggCount, 0);
  const totalHoles = results.reduce((sum, r) => sum + r.holeCount, 0);
  const avgDamageScore = results.reduce((sum, r) => sum + r.avgDamageScore, 0) / results.length;

  // Prepare chart data
  const damageDistribution = [
    { name: 'Healthy', value: totalHealthy, color: '#22C55E' },
    { name: 'Cracked', value: totalCracked, color: '#F59E0B' },
    { name: 'Discolored', value: totalDiscolored, color: '#EF4444' },
    { name: 'Mold', value: totalMold, color: '#8B5CF6' }
  ];

  const qualityDistribution = results.reduce((acc, r) => {
    acc[r.overallQuality] = (acc[r.overallQuality] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const qualityData = Object.entries(qualityDistribution).map(([key, value]) => ({
    name: key,
    value,
    color: key === 'Excellent' ? '#22C55E' : key === 'Good' ? '#3B82F6' : key === 'Fair' ? '#F59E0B' : '#EF4444'
  }));

  const exportToCSV = () => {
    const headers = [
      'Filename',
      'Upload Time',
      'Total Seeds',
      'Healthy Seeds',
      'Cracked Seeds',
      'Discolored Seeds',
      'Mold Seeds',
      'Avg Damage Score',
      'Egg Count',
      'Hole Count',
      'Overall Quality'
    ];

    const csvContent = [
      headers.join(','),
      ...results.map(r => [
        r.filename,
        new Date(r.uploadTime).toLocaleDateString(),
        r.totalSeeds,
        r.healthySeeds,
        r.crackedSeeds,
        r.discoloredSeeds,
        r.moldSeeds,
        r.avgDamageScore,
        r.eggCount,
        r.holeCount,
        r.overallQuality
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seed_analysis_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-sage-700 dark:text-sage-300 hover:text-sage-900 dark:hover:text-sage-100"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Upload</span>
        </button>
      </div>

      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-sage-900 dark:text-sage-100 mb-2 font-agri">Analysis Results</h1>
          <p className="text-sage-700 dark:text-sage-300">
            Comprehensive analysis of {results.length} image{results.length > 1 ? 's' : ''} 
            containing {totalSeeds.toLocaleString()} seeds total
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {onSmartRecommendations && (
            <button
              onClick={onSmartRecommendations}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 shadow-sm hover:shadow"
            >
              <Brain className="h-5 w-5" />
              <span>Smart Insights</span>
            </button>
          )}
          
          <button
            onClick={exportToCSV}
            className="bg-sage-600 hover:bg-sage-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 shadow-sm hover:shadow"
          >
            <Download className="h-5 w-5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card-farm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-sage-600 dark:text-sage-300 mb-1">Total Seeds</p>
              <p className="text-2xl font-bold text-sage-900 dark:text-sage-100">{totalSeeds.toLocaleString()}</p>
            </div>
            <div className="bg-earth-100 dark:bg-earth-900/30 p-3 rounded-xl">
              <BarChart3 className="h-6 w-6 text-earth-600 dark:text-earth-400" />
            </div>
          </div>
        </div>

        <div className="card-farm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-sage-600 dark:text-sage-300 mb-1">Healthy Seeds</p>
              <p className="text-2xl font-bold text-sage-600 dark:text-sage-400">{totalHealthy.toLocaleString()}</p>
              <p className="text-xs text-sage-500 dark:text-sage-400">
                {((totalHealthy / totalSeeds) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="bg-sage-100 dark:bg-sage-900/30 p-3 rounded-xl">
              <CheckCircle className="h-6 w-6 text-sage-600 dark:text-sage-400" />
            </div>
          </div>
        </div>

        <div className="card-farm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-sage-600 dark:text-sage-300 mb-1">Damage Score</p>
              <p className="text-2xl font-bold text-harvest-600 dark:text-harvest-400">{avgDamageScore.toFixed(2)}</p>
              <p className="text-xs text-sage-500 dark:text-sage-400">Average across batch</p>
            </div>
            <div className="bg-harvest-100 dark:bg-harvest-900/30 p-3 rounded-xl">
              <AlertTriangle className="h-6 w-6 text-harvest-600 dark:text-harvest-400" />
            </div>
          </div>
        </div>

        <div className="card-farm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-sage-600 dark:text-sage-300 mb-1">Pest Indicators</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{totalEggs + totalHoles}</p>
              <p className="text-xs text-sage-500 dark:text-sage-400">Eggs + Holes detected</p>
            </div>
            <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-xl">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="card-farm p-6">
          <h3 className="text-lg font-semibold text-sage-900 dark:text-sage-100 mb-4">Damage Distribution</h3>
          <Chart data={damageDistribution} type="pie" />
        </div>

        <div className="card-farm p-6">
          <h3 className="text-lg font-semibold text-sage-900 dark:text-sage-100 mb-4">Quality Distribution</h3>
          <Chart data={qualityData} type="bar" />
        </div>
      </div>

      {/* Individual Results Table */}
      <div className="card-farm overflow-hidden">
        <div className="px-6 py-4 border-b border-sage-200 dark:border-sage-700">
          <h3 className="text-lg font-semibold text-sage-900 dark:text-sage-100">Individual Analysis Results</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-sage-50 dark:bg-sage-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-sage-500 dark:text-sage-300 uppercase tracking-wider">
                  Image
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-sage-500 dark:text-sage-300 uppercase tracking-wider">
                  Seeds
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-sage-500 dark:text-sage-300 uppercase tracking-wider">
                  Health Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-sage-500 dark:text-sage-300 uppercase tracking-wider">
                  Damage Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-sage-500 dark:text-sage-300 uppercase tracking-wider">
                  Pest Count
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-sage-500 dark:text-sage-300 uppercase tracking-wider">
                  Quality
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-sage-500 dark:text-sage-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-sage-800 divide-y divide-sage-200 dark:divide-sage-700">
              {results.map((result) => (
                <tr key={result.id} className="hover:bg-sage-50 dark:hover:bg-sage-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-sage-900 dark:text-sage-100">
                      {result.filename}
                    </div>
                    <div className="text-sm text-sage-500 dark:text-sage-400">
                      {new Date(result.uploadTime).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-sage-900 dark:text-sage-100">
                    {result.totalSeeds.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex space-x-2 text-xs">
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        H: {result.healthySeeds}
                      </span>
                      <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
                        C: {result.crackedSeeds}
                      </span>
                      <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full">
                        D: {result.discoloredSeeds}
                      </span>
                      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                        M: {result.moldSeeds}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-sage-900 dark:text-sage-100">
                        {result.avgDamageScore.toFixed(2)}
                      </span>
                      <div className="ml-2 w-16 bg-sage-200 dark:bg-sage-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-sage-400 via-harvest-400 to-red-500 h-2 rounded-full"
                          style={{ width: `${(result.avgDamageScore / 3) * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-sage-900 dark:text-sage-100">
                    {result.eggCount + result.holeCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      result.overallQuality === 'Excellent' 
                        ? 'bg-green-100 text-green-800'
                        : result.overallQuality === 'Good'
                        ? 'bg-blue-100 text-blue-800'
                        : result.overallQuality === 'Fair'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {result.overallQuality}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => onViewReport(result)}
                        className="text-sage-600 dark:text-sage-400 hover:text-sage-900 dark:hover:text-sage-300 flex items-center space-x-1"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Report</span>
                      </button>
                      
                      {onQualityCertification && (
                        <button
                          onClick={() => onQualityCertification(result)}
                          className="text-harvest-600 dark:text-harvest-400 hover:text-harvest-900 dark:hover:text-harvest-300 flex items-center space-x-1"
                          title="Quality Certification"
                        >
                          <Award className="h-4 w-4" />
                          <span>Certify</span>
                        </button>
                      )}
                      
                      {onManualCorrection && result.imageUrl && (
                        <button
                          onClick={() => onManualCorrection(result.imageUrl!, result.filename)}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 flex items-center space-x-1"
                          title="Manual Correction"
                        >
                          <Edit className="h-4 w-4" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};