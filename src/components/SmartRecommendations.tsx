import React, { useState, useEffect } from 'react';
import { ArrowLeft, Brain, Lightbulb, TrendingUp, AlertCircle, CheckCircle, Target, Zap, Download, RefreshCw } from 'lucide-react';
import { SeedAnalysis } from '../App';

interface SmartRecommendationsProps {
  results: SeedAnalysis[];
  onBack: () => void;
  dark: boolean;
}

interface Recommendation {
  id: string;
  type: 'critical' | 'improvement' | 'optimization' | 'maintenance';
  category: 'quality' | 'storage' | 'processing' | 'pest_control' | 'grading';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  actions: string[];
  priority: number;
}

interface TrendAnalysis {
  qualityTrend: 'improving' | 'stable' | 'declining';
  averageQuality: number;
  riskFactors: string[];
  opportunities: string[];
}

export const SmartRecommendations: React.FC<SmartRecommendationsProps> = ({ 
  results, 
  onBack, 
  dark 
}) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [trendAnalysis, setTrendAnalysis] = useState<TrendAnalysis | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isAnalyzing, setIsAnalyzing] = useState(true);

  useEffect(() => {
    // Simulate AI analysis with a delay
    const analyzeData = async () => {
      setIsAnalyzing(true);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const generatedRecommendations = generateSmartRecommendations(results);
      const trend = analyzeTrends(results);
      
      setRecommendations(generatedRecommendations);
      setTrendAnalysis(trend);
      setIsAnalyzing(false);
    };

    analyzeData();
  }, [results]);

  const generateSmartRecommendations = (analyses: SeedAnalysis[]): Recommendation[] => {
    const recommendations: Recommendation[] = [];
    let id = 1;

    // Aggregate statistics
    const totalSeeds = analyses.reduce((sum, a) => sum + a.totalSeeds, 0);
    const totalHealthy = analyses.reduce((sum, a) => sum + a.healthySeeds, 0);
    const averageHealthy = (totalHealthy / totalSeeds) * 100;
    const averageDamage = analyses.reduce((sum, a) => sum + a.avgDamageScore, 0) / analyses.length;
    const totalPests = analyses.reduce((sum, a) => sum + a.eggCount + a.holeCount, 0);

    // Critical recommendations based on quality issues
    if (averageHealthy < 70) {
      recommendations.push({
        id: (id++).toString(),
        type: 'critical',
        category: 'quality',
        title: 'Low Seed Quality Detected',
        description: `Only ${averageHealthy.toFixed(1)}% of seeds are healthy across your batches. This is below commercial standards.`,
        impact: 'high',
        confidence: 95,
        actions: [
          'Implement enhanced sorting procedures',
          'Review storage conditions immediately',
          'Consider source supplier evaluation',
          'Increase quality control frequency'
        ],
        priority: 1
      });
    }

    if (averageDamage > 2.0) {
      recommendations.push({
        id: (id++).toString(),
        type: 'critical',
        category: 'storage',
        title: 'High Damage Score Indicates Storage Issues',
        description: `Average damage score of ${averageDamage.toFixed(2)} suggests environmental stress during storage.`,
        impact: 'high',
        confidence: 88,
        actions: [
          'Check humidity levels in storage areas',
          'Improve ventilation systems',
          'Monitor temperature fluctuations',
          'Inspect for water damage or leaks'
        ],
        priority: 2
      });
    }

    if (totalPests > analyses.length * 5) {
      recommendations.push({
        id: (id++).toString(),
        type: 'critical',
        category: 'pest_control',
        title: 'Pest Infestation Risk',
        description: `High pest indicators detected across multiple batches. Immediate action required to prevent spread.`,
        impact: 'high',
        confidence: 92,
        actions: [
          'Implement integrated pest management',
          'Quarantine affected batches',
          'Apply approved pest control treatments',
          'Increase monitoring frequency'
        ],
        priority: 1
      });
    }

    // Improvement recommendations
    if (averageHealthy >= 70 && averageHealthy < 85) {
      recommendations.push({
        id: (id++).toString(),
        type: 'improvement',
        category: 'processing',
        title: 'Optimize Seed Processing',
        description: 'Your seed quality is acceptable but has room for improvement through enhanced processing.',
        impact: 'medium',
        confidence: 78,
        actions: [
          'Upgrade cleaning equipment',
          'Implement size grading',
          'Add optical sorting technology',
          'Review drying procedures'
        ],
        priority: 3
      });
    }

    // Optimization recommendations
    if (averageHealthy >= 85) {
      recommendations.push({
        id: (id++).toString(),
        type: 'optimization',
        category: 'quality',
        title: 'Maintain Premium Quality Standards',
        description: 'Your seeds meet high quality standards. Focus on maintaining and potentially improving these levels.',
        impact: 'medium',
        confidence: 85,
        actions: [
          'Implement quality certification program',
          'Document best practices',
          'Consider premium market positioning',
          'Monitor for consistency across batches'
        ],
        priority: 4
      });
    }

    // Maintenance recommendations
    const moldCount = analyses.reduce((sum, a) => sum + a.moldSeeds, 0);
    if (moldCount > 0) {
      recommendations.push({
        id: (id++).toString(),
        type: 'maintenance',
        category: 'storage',
        title: 'Moisture Control Enhancement',
        description: 'Mold presence indicates moisture control issues that need attention.',
        impact: 'medium',
        confidence: 80,
        actions: [
          'Install moisture monitoring systems',
          'Improve air circulation',
          'Check sealing of storage containers',
          'Consider desiccant use'
        ],
        priority: 3
      });
    }

    // Smart insights based on patterns
    const qualityVariation = Math.max(...analyses.map(a => (a.healthySeeds / a.totalSeeds) * 100)) - 
                            Math.min(...analyses.map(a => (a.healthySeeds / a.totalSeeds) * 100));
    
    if (qualityVariation > 20) {
      recommendations.push({
        id: (id++).toString(),
        type: 'improvement',
        category: 'processing',
        title: 'Reduce Quality Variation',
        description: `Quality varies by ${qualityVariation.toFixed(1)}% between batches, indicating process inconsistency.`,
        impact: 'medium',
        confidence: 75,
        actions: [
          'Standardize processing procedures',
          'Train staff on consistent practices',
          'Implement batch tracking system',
          'Regular equipment calibration'
        ],
        priority: 3
      });
    }

    // Advanced AI-powered recommendations
    recommendations.push({
      id: (id++).toString(),
      type: 'optimization',
      category: 'grading',
      title: 'Implement AI-Powered Grading',
      description: 'Leverage machine learning for more precise and consistent seed grading.',
      impact: 'high',
      confidence: 82,
      actions: [
        'Deploy automated grading systems',
        'Train AI models on your specific seed types',
        'Integrate with existing quality control',
        'Monitor performance and adjust parameters'
      ],
      priority: 2
    });

    return recommendations.sort((a, b) => a.priority - b.priority);
  };

  const analyzeTrends = (analyses: SeedAnalysis[]): TrendAnalysis => {
    const qualityScores = analyses.map(a => (a.healthySeeds / a.totalSeeds) * 100);
    const averageQuality = qualityScores.reduce((sum, score) => sum + score, 0) / qualityScores.length;
    
    // Simulate trend analysis (in real app, this would use timestamps)
    const qualityTrend: 'improving' | 'stable' | 'declining' = 
      averageQuality > 85 ? 'stable' : averageQuality > 70 ? 'improving' : 'declining';

    const riskFactors = [];
    const opportunities = [];

    if (averageQuality < 80) riskFactors.push('Below-standard seed quality');
    if (analyses.some(a => a.avgDamageScore > 2)) riskFactors.push('High damage levels');
    if (analyses.some(a => a.eggCount + a.holeCount > 10)) riskFactors.push('Pest infestation risk');

    if (averageQuality > 85) opportunities.push('Premium market positioning');
    if (analyses.every(a => a.moldSeeds === 0)) opportunities.push('Excellent storage conditions');
    if (qualityScores.every(score => score > 70)) opportunities.push('Consistent quality standards');

    return {
      qualityTrend,
      averageQuality,
      riskFactors,
      opportunities
    };
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'critical': return <AlertCircle className="h-5 w-5 text-red-600" />;
      case 'improvement': return <TrendingUp className="h-5 w-5 text-blue-600" />;
      case 'optimization': return <Target className="h-5 w-5 text-green-600" />;
      case 'maintenance': return <Zap className="h-5 w-5 text-yellow-600" />;
      default: return <Lightbulb className="h-5 w-5 text-gray-600" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'critical': return 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800';
      case 'improvement': return 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800';
      case 'optimization': return 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800';
      case 'maintenance': return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800';
      default: return 'bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800';
    }
  };

  const filteredRecommendations = selectedCategory === 'all' 
    ? recommendations 
    : recommendations.filter(r => r.category === selectedCategory);

  const exportRecommendations = () => {
    const exportData = {
      generatedAt: new Date().toISOString(),
      batchAnalysis: results.map(r => ({
        filename: r.filename,
        totalSeeds: r.totalSeeds,
        healthyPercentage: ((r.healthySeeds / r.totalSeeds) * 100).toFixed(1),
        damageScore: r.avgDamageScore,
        overallQuality: r.overallQuality
      })),
      trendAnalysis,
      recommendations: recommendations.map(r => ({
        type: r.type,
        category: r.category,
        title: r.title,
        description: r.description,
        impact: r.impact,
        confidence: r.confidence,
        actions: r.actions
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart_recommendations_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isAnalyzing) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <div className="inline-flex items-center space-x-3 mb-6">
            <Brain className="h-8 w-8 text-sage-600 animate-pulse" />
            <h1 className="text-3xl font-bold text-sage-900 dark:text-sage-100 font-agri">
              AI Analysis in Progress
            </h1>
          </div>
          <p className="text-sage-700 dark:text-sage-300 mb-8">
            Our advanced AI is analyzing your seed data to generate personalized recommendations...
          </p>
          <div className="w-64 mx-auto bg-sage-200 dark:bg-sage-700 rounded-full h-2">
            <div className="bg-sage-600 h-2 rounded-full animate-pulse" style={{ width: '75%' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-sage-700 dark:text-sage-300 hover:text-sage-900 dark:hover:text-sage-100 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Results</span>
        </button>
        
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Brain className="h-8 w-8 text-sage-600" />
              <h1 className="text-3xl font-extrabold tracking-tight text-sage-900 dark:text-sage-100 font-agri">
                Smart Recommendations
              </h1>
            </div>
            <p className="text-sage-700 dark:text-sage-300">
              AI-powered insights and actionable recommendations for your seed quality management
            </p>
          </div>
          
          <button
            onClick={exportRecommendations}
            className="bg-sage-600 hover:bg-sage-700 text-white px-4 py-2 rounded-xl font-semibold flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Trend Analysis */}
      {trendAnalysis && (
        <div className="card-farm p-6 mb-8">
          <h2 className="text-xl font-semibold text-sage-900 dark:text-sage-100 mb-4 flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Trend Analysis</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full ${
                trendAnalysis.qualityTrend === 'improving' ? 'bg-green-100 text-green-800' :
                trendAnalysis.qualityTrend === 'stable' ? 'bg-blue-100 text-blue-800' :
                'bg-red-100 text-red-800'
              }`}>
                <span className="capitalize font-semibold">{trendAnalysis.qualityTrend}</span>
              </div>
              <p className="text-sm text-sage-600 dark:text-sage-400 mt-2">Quality Trend</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-sage-900 dark:text-sage-100">
                {trendAnalysis.averageQuality.toFixed(1)}%
              </p>
              <p className="text-sm text-sage-600 dark:text-sage-400">Average Quality</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-sage-900 dark:text-sage-100">
                {recommendations.length}
              </p>
              <p className="text-sm text-sage-600 dark:text-sage-400">Recommendations</p>
            </div>
          </div>
        </div>
      )}

      {/* Category Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {['all', 'quality', 'storage', 'processing', 'pest_control', 'grading'].map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedCategory === category
                  ? 'bg-sage-600 text-white'
                  : 'bg-sage-100 dark:bg-sage-800 text-sage-700 dark:text-sage-300 hover:bg-sage-200 dark:hover:bg-sage-700'
              }`}
            >
              {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="space-y-6">
        {filteredRecommendations.map(recommendation => (
          <div
            key={recommendation.id}
            className={`border rounded-2xl p-6 ${getTypeColor(recommendation.type)}`}
          >
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                {getTypeIcon(recommendation.type)}
              </div>
              
              <div className="flex-grow">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-sage-900 dark:text-sage-100">
                      {recommendation.title}
                    </h3>
                    <div className="flex items-center space-x-3 mt-1">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        recommendation.impact === 'high' ? 'bg-red-100 text-red-800' :
                        recommendation.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {recommendation.impact.toUpperCase()} IMPACT
                      </span>
                      <span className="text-xs text-sage-600 dark:text-sage-400">
                        {recommendation.confidence}% confidence
                      </span>
                    </div>
                  </div>
                </div>
                
                <p className="text-sage-700 dark:text-sage-300 mb-4">
                  {recommendation.description}
                </p>
                
                <div>
                  <h4 className="text-sm font-semibold text-sage-900 dark:text-sage-100 mb-2">
                    Recommended Actions:
                  </h4>
                  <ul className="space-y-1">
                    {recommendation.actions.map((action, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <CheckCircle className="h-4 w-4 text-sage-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-sage-700 dark:text-sage-300">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredRecommendations.length === 0 && (
        <div className="text-center py-12">
          <Lightbulb className="h-12 w-12 text-sage-400 mx-auto mb-4" />
          <p className="text-sage-600 dark:text-sage-400">
            No recommendations found for the selected category.
          </p>
        </div>
      )}
    </div>
  );
};