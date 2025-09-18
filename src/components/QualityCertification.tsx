import React, { useState, useRef } from 'react';
import { ArrowLeft, Award, Download, Printer, FileText, CheckCircle, AlertTriangle, Calendar, User, Building } from 'lucide-react';
import { SeedAnalysis } from '../App';

interface QualityCertificationProps {
  analysis: SeedAnalysis;
  onBack: () => void;
  dark: boolean;
}

interface CertificationData {
  certificationNumber: string;
  issueDate: string;
  expiryDate: string;
  inspectorName: string;
  laboratoryName: string;
  standards: string[];
  grade: 'Premium' | 'Grade A' | 'Grade B' | 'Below Standard';
  recommendations: string[];
}

export const QualityCertification: React.FC<QualityCertificationProps> = ({ 
  analysis, 
  onBack, 
  dark 
}) => {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [certification, setCertification] = useState<CertificationData>(() => {
    // Generate certification data based on analysis
    const healthyPercentage = (analysis.healthySeeds / analysis.totalSeeds) * 100;
    const damageScore = analysis.avgDamageScore;
    
    let grade: 'Premium' | 'Grade A' | 'Grade B' | 'Below Standard';
    if (healthyPercentage >= 95 && damageScore < 0.5) grade = 'Premium';
    else if (healthyPercentage >= 85 && damageScore < 1.0) grade = 'Grade A';
    else if (healthyPercentage >= 70 && damageScore < 2.0) grade = 'Grade B';
    else grade = 'Below Standard';

    const certNum = `ASA-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const issueDate = new Date().toISOString().split('T')[0];
    const expiryDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    return {
      certificationNumber: certNum,
      issueDate,
      expiryDate,
      inspectorName: "Dr. Sarah Johnson",
      laboratoryName: "AgriSeed Quality Certification Lab",
      standards: ["ISO 9001:2015", "ISTA Rules", "USDA Organic Standards"],
      grade,
      recommendations: generateRecommendations(analysis, grade)
    };
  });

  function generateRecommendations(analysis: SeedAnalysis, grade: string): string[] {
    const recommendations = [];
    const healthyPercentage = (analysis.healthySeeds / analysis.totalSeeds) * 100;
    
    if (grade === 'Premium') {
      recommendations.push("Excellent quality - suitable for premium seed distribution");
      recommendations.push("Maintain current storage conditions to preserve quality");
    } else if (grade === 'Grade A') {
      recommendations.push("High quality seed batch suitable for commercial planting");
      if (analysis.crackedSeeds > 0) recommendations.push("Monitor storage humidity to prevent further cracking");
    } else if (grade === 'Grade B') {
      recommendations.push("Acceptable quality for general agricultural use");
      if (analysis.moldSeeds > 0) recommendations.push("Improve ventilation and reduce moisture in storage");
    } else {
      recommendations.push("Quality below commercial standards - not recommended for planting");
      recommendations.push("Consider reprocessing or alternative uses");
    }

    if (analysis.eggCount > 0 || analysis.holeCount > 0) {
      recommendations.push("Implement pest control measures before storage");
    }

    if (healthyPercentage < 80) {
      recommendations.push("Separate healthy seeds from damaged ones before use");
    }

    return recommendations;
  }

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'Premium': return 'text-green-600 bg-green-100';
      case 'Grade A': return 'text-blue-600 bg-blue-100';
      case 'Grade B': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-red-600 bg-red-100';
    }
  };

  const getGradeIcon = (grade: string) => {
    switch (grade) {
      case 'Premium': return <Award className="h-6 w-6" />;
      case 'Grade A': return <CheckCircle className="h-6 w-6" />;
      case 'Grade B': return <CheckCircle className="h-6 w-6" />;
      default: return <AlertTriangle className="h-6 w-6" />;
    }
  };

  const downloadCertificate = () => {
    const element = certificateRef.current;
    if (!element) return;

    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Quality Certification - ${certification.certificationNumber}</title>
          <style>
            body { font-family: Georgia, serif; margin: 20px; }
            .certificate { max-width: 800px; margin: 0 auto; padding: 40px; border: 3px solid #22C55E; }
            .header { text-align: center; margin-bottom: 30px; }
            .title { font-size: 24px; font-weight: bold; color: #22C55E; margin-bottom: 10px; }
            .subtitle { font-size: 16px; color: #6B7280; }
            .content { margin: 20px 0; }
            .grade { font-size: 20px; font-weight: bold; padding: 10px; border-radius: 8px; text-align: center; margin: 20px 0; }
            .premium { background-color: #DCFCE7; color: #22C55E; }
            .grade-a { background-color: #DBEAFE; color: #3B82F6; }
            .grade-b { background-color: #FEF3C7; color: #F59E0B; }
            .below-standard { background-color: #FEE2E2; color: #EF4444; }
            .details { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
            .detail-item { margin-bottom: 10px; }
            .label { font-weight: bold; color: #374151; }
            .signature { margin-top: 40px; text-align: right; }
          </style>
        </head>
        <body>
          ${element.innerHTML}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
  };

  const exportPDF = () => {
    // Simple export - in a real application, you'd use a library like jsPDF
    const certData = {
      ...certification,
      analysis: {
        filename: analysis.filename,
        totalSeeds: analysis.totalSeeds,
        healthySeeds: analysis.healthySeeds,
        healthyPercentage: ((analysis.healthySeeds / analysis.totalSeeds) * 100).toFixed(1),
        damageScore: analysis.avgDamageScore,
        overallQuality: analysis.overallQuality
      }
    };
    
    const dataStr = JSON.stringify(certData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quality_certificate_${certification.certificationNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
            <h1 className="text-3xl font-extrabold tracking-tight text-sage-900 dark:text-sage-100 mb-2 font-agri">
              Quality Certification
            </h1>
            <p className="text-sage-700 dark:text-sage-300">
              Official quality certification document for {analysis.filename}
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={downloadCertificate}
              className="bg-sage-600 hover:bg-sage-700 text-white px-4 py-2 rounded-xl font-semibold flex items-center space-x-2"
            >
              <Printer className="h-4 w-4" />
              <span>Print</span>
            </button>
            <button
              onClick={exportPDF}
              className="bg-harvest-600 hover:bg-harvest-700 text-white px-4 py-2 rounded-xl font-semibold flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Certificate */}
      <div ref={certificateRef} className="card-farm p-12 grain-texture">
        {/* Certificate Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-3 mb-4">
            <div className="bg-sage-100 dark:bg-sage-800 p-3 rounded-xl">
              <Award className="h-8 w-8 text-sage-600 dark:text-sage-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-sage-900 dark:text-sage-100 font-agri">
                QUALITY CERTIFICATION CERTIFICATE
              </h2>
              <p className="text-sage-600 dark:text-sage-400">AgriSeed Analyzer™ Official Document</p>
            </div>
          </div>
          
          <div className="border-t-2 border-b-2 border-sage-300 dark:border-sage-600 py-4 my-6">
            <p className="text-lg text-sage-800 dark:text-sage-200">
              This is to certify that the seed sample has been analyzed and graded according to 
              international agricultural standards and industry best practices.
            </p>
          </div>
        </div>

        {/* Certificate Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-sage-900 dark:text-sage-100 mb-4">Sample Information</h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-sage-600" />
                <div>
                  <span className="text-sm text-sage-600 dark:text-sage-400">Sample ID:</span>
                  <p className="font-medium text-sage-900 dark:text-sage-100">{analysis.filename}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-sage-600" />
                <div>
                  <span className="text-sm text-sage-600 dark:text-sage-400">Analysis Date:</span>
                  <p className="font-medium text-sage-900 dark:text-sage-100">{new Date(analysis.uploadTime).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-sage-600" />
                <div>
                  <span className="text-sm text-sage-600 dark:text-sage-400">Inspector:</span>
                  <p className="font-medium text-sage-900 dark:text-sage-100">{certification.inspectorName}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Building className="h-5 w-5 text-sage-600" />
                <div>
                  <span className="text-sm text-sage-600 dark:text-sage-400">Laboratory:</span>
                  <p className="font-medium text-sage-900 dark:text-sage-100">{certification.laboratoryName}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-sage-900 dark:text-sage-100 mb-4">Certification Details</h3>
            
            <div className="space-y-3">
              <div>
                <span className="text-sm text-sage-600 dark:text-sage-400">Certificate Number:</span>
                <p className="font-mono font-bold text-sage-900 dark:text-sage-100">{certification.certificationNumber}</p>
              </div>
              
              <div>
                <span className="text-sm text-sage-600 dark:text-sage-400">Issue Date:</span>
                <p className="font-medium text-sage-900 dark:text-sage-100">{certification.issueDate}</p>
              </div>
              
              <div>
                <span className="text-sm text-sage-600 dark:text-sage-400">Valid Until:</span>
                <p className="font-medium text-sage-900 dark:text-sage-100">{certification.expiryDate}</p>
              </div>
              
              <div>
                <span className="text-sm text-sage-600 dark:text-sage-400">Standards Applied:</span>
                <div className="mt-1">
                  {certification.standards.map((standard, index) => (
                    <span key={index} className="inline-block bg-sage-100 dark:bg-sage-800 text-sage-800 dark:text-sage-200 text-xs px-2 py-1 rounded mr-2 mb-1">
                      {standard}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quality Grade */}
        <div className="text-center mb-8">
          <h3 className="text-xl font-semibold text-sage-900 dark:text-sage-100 mb-4">Quality Grade</h3>
          <div className={`inline-flex items-center space-x-3 px-8 py-4 rounded-2xl ${getGradeColor(certification.grade)}`}>
            {getGradeIcon(certification.grade)}
            <span className="text-2xl font-bold">{certification.grade}</span>
          </div>
        </div>

        {/* Analysis Summary */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-sage-900 dark:text-sage-100 mb-4">Analysis Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-sage-50 dark:bg-sage-800 rounded-xl">
              <p className="text-2xl font-bold text-sage-900 dark:text-sage-100">{analysis.totalSeeds}</p>
              <p className="text-sm text-sage-600 dark:text-sage-400">Total Seeds</p>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/30 rounded-xl">
              <p className="text-2xl font-bold text-green-600">{((analysis.healthySeeds / analysis.totalSeeds) * 100).toFixed(1)}%</p>
              <p className="text-sm text-sage-600 dark:text-sage-400">Healthy</p>
            </div>
            <div className="text-center p-4 bg-amber-50 dark:bg-amber-900/30 rounded-xl">
              <p className="text-2xl font-bold text-amber-600">{analysis.avgDamageScore.toFixed(2)}</p>
              <p className="text-sm text-sage-600 dark:text-sage-400">Damage Score</p>
            </div>
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/30 rounded-xl">
              <p className="text-2xl font-bold text-red-600">{analysis.eggCount + analysis.holeCount}</p>
              <p className="text-sm text-sage-600 dark:text-sage-400">Pest Indicators</p>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-sage-900 dark:text-sage-100 mb-4">Professional Recommendations</h3>
          <div className="space-y-3">
            {certification.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-harvest-50 dark:bg-harvest-900/20 rounded-lg">
                <CheckCircle className="h-5 w-5 text-harvest-600 mt-0.5 flex-shrink-0" />
                <p className="text-sage-800 dark:text-sage-200">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Signature Section */}
        <div className="border-t border-sage-300 dark:border-sage-600 pt-8 mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <p className="text-sm text-sage-600 dark:text-sage-400 mb-2">Digital Signature:</p>
              <div className="font-agri text-lg text-sage-900 dark:text-sage-100">
                {certification.inspectorName}
              </div>
              <p className="text-sm text-sage-600 dark:text-sage-400">Certified Quality Inspector</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-sage-600 dark:text-sage-400 mb-2">Official Seal:</p>
              <div className="inline-block border-2 border-sage-600 rounded-full p-4">
                <div className="text-sage-600 font-bold">
                  <Award className="h-8 w-8 mx-auto mb-1" />
                  <p className="text-xs">CERTIFIED</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};