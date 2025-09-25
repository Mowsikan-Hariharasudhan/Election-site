import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button, Checkbox, Icon } from '@/components/ui';
import { electionService } from '@/services/electionService';
import { 
  formatOptions,
  scopeOptions,
  calculatePartyStatistics,
  processRegionalData,
  processHistoricalPerformance,
  calculateCumulativeStatistics
} from './config';
import {
  generateEnhancedCSV,
  generateExcelSheets,
  generatePDFReport,
  generateTextReport
} from './exportGenerators';

const ExportPanel = ({ selectedParties, filters, onExportComplete, onClose }) => {
  const { language } = useLanguage();
  const [state, setState] = useState({
    exportFormat: 'csv',
    exportScope: 'filtered',
    includeCharts: false,
    includeAnalysis: true,
    includeMedia: false,
    isExporting: false,
    exportProgress: 0,
    availableData: null,
    showAdvanced: false,
    error: null
  });

  useEffect(() => {
    fetchAvailableData();
  }, [selectedParties, filters]);

  const fetchAvailableData = async () => {
    try {
      setState(prev => ({ ...prev, error: null }));
      const [parties, years] = await Promise.all([
        electionService.getParties(),
        electionService.getElectionYears()
      ]);
      
      setState(prev => ({
        ...prev,
        availableData: {
          totalParties: parties.length,
          totalYears: years.length,
          selectedCount: selectedParties?.length || 0,
          filteredCount: calculateFilteredCount()
        }
      }));
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setState(prev => ({ 
        ...prev, 
        error: 'Failed to load data overview. Please try again.' 
      }));
    }
  };

  const calculateFilteredCount = () => {
    if (!selectedParties?.length) return 0;
    
    const yearRanges = {
      'all': 16,
      '2021-2024': 4,
      '2016-2020': 5,
      '2011-2015': 5
    };
    
    return selectedParties.length * (yearRanges[filters?.timeRange] || 2);
  };

  const generateExportData = async () => {
    const { exportScope, includeAnalysis, includeMedia } = state;
    
    try {
      const allParties = await electionService.getParties();
      
      const targetParties = exportScope === 'all' ? allParties :
                          exportScope === 'selected' ? selectedParties :
                          exportScope === 'filtered' ? selectedParties.filter(p => applyFilters(p)) :
                          selectedParties;

      const exportData = await Promise.all(targetParties.map(async party => {
        const [results, candidates] = await Promise.all([
          electionService.getPartyResults(party),
          electionService.getPartyCandidates(party)
        ]);

        return {
          party,
          details: allParties.find(p => p.id === party || p.short_name === party),
          statistics: calculatePartyStatistics(results, candidates),
          regionalData: includeAnalysis ? processRegionalData(results) : null,
          historicalPerformance: includeAnalysis ? processHistoricalPerformance(results) : null,
          electionResults: results,
          candidates: includeMedia ? candidates : null
        };
      }));

      return {
        metadata: {
          exportDate: new Date().toISOString(),
          scope: exportScope,
          filters: filters || {},
          includedData: {
            analysis: includeAnalysis,
            media: includeMedia
          }
        },
        data: {
          parties: exportData,
          cumulativeStatistics: calculateCumulativeStatistics(exportData),
          dataCompleteness: calculateDataCompleteness(exportData)
        }
      };
    } catch (error) {
      throw new Error(`Failed to generate export data: ${error.message}`);
    }
  };

  const handleExport = async () => {
    const { exportFormat } = state;
    setState(prev => ({ ...prev, isExporting: true, exportProgress: 0, error: null }));

    try {
      // Generate data
      setState(prev => ({ ...prev, exportProgress: 30 }));
      const exportData = await generateExportData();

      // Format data
      setState(prev => ({ ...prev, exportProgress: 60 }));
      const { content, mimeType, fileExtension } = await formatExportData(exportData);

      // Download file
      setState(prev => ({ ...prev, exportProgress: 90 }));
      await downloadFile(content, mimeType, fileExtension);

      setState(prev => ({ ...prev, exportProgress: 100 }));
      showSuccessMessage(fileExtension);
    } catch (error) {
      console.error('Export failed:', error);
      setState(prev => ({ 
        ...prev, 
        error: `Export failed: ${error.message}` 
      }));
    } finally {
      setState(prev => ({ ...prev, isExporting: false }));
      setTimeout(() => {
        setState(prev => ({ ...prev, exportProgress: 0 }));
      }, 2000);
    }
  };

  const formatExportData = async (data) => {
    const { exportFormat } = state;
    
    switch (exportFormat) {
      case 'csv':
        return {
          content: generateEnhancedCSV(data),
          mimeType: 'text/csv',
          fileExtension: 'csv'
        };
      case 'xlsx':
        return {
          content: await generateExcelSheets(data),
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          fileExtension: 'xlsx'
        };
      case 'pdf':
        return {
          content: await generatePDFReport(data),
          mimeType: 'application/pdf',
          fileExtension: 'pdf'
        };
      case 'txt':
        return {
          content: generateTextReport(data),
          mimeType: 'text/plain',
          fileExtension: 'txt'
        };
      case 'json':
        return {
          content: JSON.stringify(data, null, 2),
          mimeType: 'application/json',
          fileExtension: 'json'
        };
      default:
        throw new Error(`Unsupported format: ${exportFormat}`);
    }
  };

  const downloadFile = async (content, mimeType, fileExtension) => {
    const { exportScope } = state;
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `tn-election-${exportScope}-${timestamp}.${fileExtension}`;

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return filename;
  };

  const showSuccessMessage = (fileExtension) => {
    const { onExportComplete } = props;
    const message = language === 'en'
      ? `✅ Export completed successfully!\nFile has been downloaded.`
      : `✅ ஏற்றுமதி வெற்றிகரமாக முடிந்தது!\nகோப்பு பதிவிறக்கப்பட்டது.`;

    alert(message);

    if (onExportComplete) {
      onExportComplete({
        success: true,
        format: fileExtension,
        timestamp: new Date()
      });
    }
  };

  const calculateDataCompleteness = (exportData) => {
    if (!exportData?.parties?.length) return 0;
    
    const partiesWithData = exportData.parties.filter(p => 
      p.details && 
      (p.electionResults?.length > 0 || p.historicalPerformance?.length > 0)
    ).length;
    
    return ((partiesWithData / exportData.parties.length) * 100).toFixed(1);
  };

  // Render helper components
  const renderFormatOptions = () => (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700">
        {language === 'en' ? 'Export Format' : 'ஏற்றுமதி வடிவம்'}
      </label>
      <div className="grid grid-cols-2 gap-3">
        {formatOptions.map(format => (
          <FormatOption
            key={format.value}
            format={format}
            selected={state.exportFormat === format.value}
            onClick={() => setState(prev => ({ ...prev, exportFormat: format.value }))}
            language={language}
          />
        ))}
      </div>
    </div>
  );

  const renderScopeOptions = () => (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700">
        {language === 'en' ? 'Data Scope' : 'தரவு நோக்கம்'}
      </label>
      <div className="space-y-3">
        {scopeOptions.map(scope => (
          <ScopeOption
            key={scope.value}
            scope={scope}
            selected={state.exportScope === scope.value}
            disabled={scope.value === 'selected' && !selectedParties?.length}
            onClick={() => setState(prev => ({ ...prev, exportScope: scope.value }))}
            language={language}
          />
        ))}
      </div>
    </div>
  );

  const renderAdvancedOptions = () => (
    <div className="space-y-4">
      <button
        onClick={() => setState(prev => ({ ...prev, showAdvanced: !prev.showAdvanced }))}
        className="flex items-center space-x-2 text-sm font-medium text-gray-700 hover:text-gray-900"
      >
        <span>{state.showAdvanced ? '▼' : '▶'}</span>
        <span>{language === 'en' ? 'Advanced Options' : 'மேம்பட்ட விருப்பங்கள்'}</span>
      </button>

      {state.showAdvanced && (
        <div className="p-4 bg-gray-50 rounded-lg space-y-3">
          <Checkbox
            label={language === 'en' ? 'Include performance analysis' : 'செயல்திறன் பகுப்பாய்வு'}
            checked={state.includeAnalysis}
            onChange={e => setState(prev => ({ ...prev, includeAnalysis: e.target.checked }))}
          />
          <Checkbox
            label={language === 'en' ? 'Include media content' : 'ஊடக உள்ளடக்கம்'}
            checked={state.includeMedia}
            onChange={e => setState(prev => ({ ...prev, includeMedia: e.target.checked }))}
          />
          {state.exportFormat === 'pdf' && (
            <Checkbox
              label={language === 'en' ? 'Include charts' : 'விளக்கப்படங்கள்'}
              checked={state.includeCharts}
              onChange={e => setState(prev => ({ ...prev, includeCharts: e.target.checked }))}
            />
          )}
        </div>
      )}
    </div>
  );

  const renderExportPreview = () => {
    const preview = getExportPreview();
    
    return (
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center space-x-2 mb-3">
          <Icon name="Eye" size={16} className="text-blue-600" />
          <h4 className="text-sm font-medium text-blue-900">
            {language === 'en' ? 'Export Preview' : 'ஏற்றுமதி முன்னோட்டம்'}
          </h4>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <PreviewStat 
            label={language === 'en' ? 'Parties' : 'கட்சிகள்'}
            value={preview.parties}
          />
          <PreviewStat 
            label={language === 'en' ? 'Size' : 'அளவு'}
            value={preview.fileSize}
          />
          <PreviewStat 
            label={language === 'en' ? 'Records' : 'பதிவுகள்'}
            value={preview.records}
          />
          <PreviewStat 
            label={language === 'en' ? 'Time Range' : 'கால வரம்பு'}
            value={preview.timeRange}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Icon name="Download" size={20} className="text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              {language === 'en' ? 'Export Data' : 'தரவு ஏற்றுமதி'}
            </h3>
            <p className="text-sm text-gray-500">
              {language === 'en' 
                ? 'Download election data in various formats'
                : 'பல்வேறு வடிவங்களில் தேர்தல் தரவைப் பதிவிறக்கவும்'
              }
            </p>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Icon name="X" size={20} />
          </button>
        )}
      </div>

      <div className="space-y-6">
        {renderFormatOptions()}
        {renderScopeOptions()}
        {renderAdvancedOptions()}
        {renderExportPreview()}
        
        {selectedParties?.length > 0 && (
          <SelectedPartiesList 
            parties={selectedParties}
            language={language}
          />
        )}

        {state.isExporting && (
          <ExportProgress 
            progress={state.exportProgress}
            language={language}
          />
        )}

        <div className="pt-4 border-t border-gray-200">
          <Button
            onClick={handleExport}
            disabled={
              (state.exportScope === 'selected' && !selectedParties?.length) || 
              state.isExporting ||
              !state.availableData
            }
            loading={state.isExporting}
            className="w-full"
          >
            {state.isExporting 
              ? (language === 'en' ? 'Exporting...' : 'ஏற்றுமதி செய்கிறது...')
              : (language === 'en' ? 'Export Data' : 'தரவு ஏற்றுமதி')
            }
          </Button>

          {state.error && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{state.error}</p>
            </div>
          )}
        </div>

        <ExportGuidelines language={language} />
      </div>
    </div>
  );
};

export default ExportPanel;
