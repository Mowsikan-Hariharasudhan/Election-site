import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useRealtimeParties } from '../../../hooks/useRealtimeData';
import { electionService } from '../../../services/electionService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const ExportPanel = ({ selectedParties = [] }) => {
  const { language } = useLanguage();
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportData, setExportData] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  
  // Get real-time parties data
  const {
    data: allParties = [],
    loading: partiesLoading,
    lastUpdated
  } = useRealtimeParties();

  // Available export formats
  const exportFormats = [
    {
      value: 'csv',
      label: 'CSV',
      icon: 'FileSpreadsheet',
      description: language === 'en' ? 'Spreadsheet format' : 'விரிதாள் வடிவம்'
    },
    {
      value: 'xlsx',
      label: 'Excel',
      icon: 'FileSpreadsheet',
      description: language === 'en' ? 'Microsoft Excel format' : 'மைக்ரோசாஃப்ட் எக்செல் வடிவம்'
    },
    {
      value: 'pdf',
      label: 'PDF',
      icon: 'FileText',
      description: language === 'en' ? 'Portable Document Format' : 'பி.டி.எஃப் வடிவம்'
    }
  ];

  // Load export data for selected parties
  useEffect(() => {
    if (!selectedParties?.length || !allParties?.length) {
      setExportData([]);
      return;
    }

    const loadExportData = async () => {
      setDataLoading(true);
      try {
        const dataPromises = selectedParties.map(async (shortName) => {
          const party = allParties.find(p => p.short_name === shortName);
          if (!party) return null;

          // Fetch party performance data
          const [metrics, electionResults, candidates] = await Promise.all([
            electionService.getPartyPerformanceMetrics(party.id).catch(() => null),
            electionService.getElectionResults({ party: shortName }).catch(() => []),
            electionService.getCandidates({ party: shortName }).catch(() => [])
          ]);

          return {
            party: party,
            metrics: metrics,
            results: electionResults || [],
            candidates: candidates || []
          };
        });

        const results = await Promise.all(dataPromises);
        setExportData(results.filter(r => r !== null));
      } catch (error) {
        console.error('Failed to load export data:', error);
        setExportData([]);
      } finally {
        setDataLoading(false);
      }
    };

    loadExportData();
  }, [selectedParties, allParties]);

  // Format data for export
  const formatExportData = () => {
    if (!exportData?.length) return [];

    const formattedData = [];

    exportData.forEach(({ party, metrics, results, candidates }) => {
      // Party summary row
      formattedData.push({
        'Party': party.name_en || party.short_name,
        'Short Name': party.short_name,
        'Founded Year': party.founded_year || 'N/A',
        'Total Contests': metrics?.totalContests || results?.length || 0,
        'Total Wins': metrics?.totalWins || results?.filter(r => r.is_winner)?.length || 0,
        'Win Rate (%)': metrics?.overallWinRate || 
          (results?.length ? ((results.filter(r => r.is_winner).length / results.length) * 100).toFixed(2) : 0),
        'Total Votes': metrics?.totalVotes || 
          results?.reduce((sum, r) => sum + (r.votes_received || 0), 0) || 0,
        'Active Candidates': candidates?.length || 0,
        'Symbol': party.symbol_description || 'N/A',
        'Data Type': 'Party Summary'
      });

      // Election results rows
      if (results?.length) {
        results.slice(0, 10).forEach(result => { // Limit to latest 10 results
          formattedData.push({
            'Party': party.short_name,
            'Election Year': result.election_year || 'N/A',
            'Constituency': result.constituency?.name_en || 'N/A',
            'Candidate': result.candidate?.name_en || 'N/A',
            'Votes Received': result.votes_received || 0,
            'Vote Share (%)': result.vote_percentage || 0,
            'Position': result.position || 'N/A',
            'Is Winner': result.is_winner ? 'Yes' : 'No'
          });
        });
      }
    });

    return formattedData;
  };

  // Export to CSV
  const exportToCSV = (data) => {
    if (!data?.length) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `party-performance-${Date.now()}.csv`;
    link.click();
  };

  // Export to Excel
  const exportToExcel = () => {
    if (!exportData?.length) return;

    const workbook = XLSX.utils.book_new();

    // 1. Party Summary Sheet
    const summaryData = exportData.map(({ party, metrics, results, candidates }) => ({
      'Party': party.name_en || party.short_name,
      'Short Name': party.short_name,
      'Founded Year': party.founded_year || 'N/A',
      'Total Contests': metrics?.totalContests || results?.length || 0,
      'Total Wins': metrics?.totalWins || results?.filter(r => r.is_winner)?.length || 0,
      'Win Rate (%)': metrics?.overallWinRate || (results?.length ? ((results.filter(r => r.is_winner).length / results.length) * 100).toFixed(2) : 0),
      'Total Votes': metrics?.totalVotes || results?.reduce((sum, r) => sum + (r.votes_received || 0), 0) || 0,
      'Active Candidates': candidates?.length || 0,
    }));
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Party Summary');

    // 2. Election Results Sheet
    const resultsData = [];
    exportData.forEach(({ party, results }) => {
      results.forEach(result => {
        resultsData.push({
          'Party': party.short_name,
          'Election Year': result.election?.election_year || 'N/A',
          'Constituency': result.constituency?.name_en || 'N/A',
          'Candidate': result.candidate?.name_en || 'N/A',
          'Votes Received': result.votes_received || 0,
          'Vote Share (%)': result.vote_percentage || 0,
          
          'Is Winner': result.is_winner ? 'Yes' : 'No',
        });
      });
    });
    if (resultsData.length) {
      const resultsSheet = XLSX.utils.json_to_sheet(resultsData);
      XLSX.utils.book_append_sheet(workbook, resultsSheet, 'Election Results');
    }

    // 3. Candidates Sheet
    const candidatesData = [];
    exportData.forEach(({ party, candidates }) => {
      candidates.forEach(candidate => {
        candidatesData.push({
          'Party': party.short_name,
          'Candidate Name': candidate.name_en,
          'Gender': candidate.gender || 'N/A',
          
        });
      });
    });
    if (candidatesData.length) {
      const candidatesSheet = XLSX.utils.json_to_sheet(candidatesData);
      XLSX.utils.book_append_sheet(workbook, candidatesSheet, 'Candidates');
    }

    XLSX.writeFile(workbook, `party-performance-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Export to PDF
  const exportToPDF = () => {
    if (!exportData?.length) return;

    try {
      const doc = new jsPDF();
      const pageHeight = doc.internal.pageSize.height;
      let yPosition = 0;

      // Helper for header
      const renderHeader = () => {
        doc.setFillColor(41, 128, 185); // Primary color
        doc.rect(0, 0, doc.internal.pageSize.width, 25, 'F');
        doc.setFontSize(18);
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.text('Party Performance Analytics Report', 14, 16);
        doc.setFontSize(10);
        doc.setTextColor(236, 240, 241);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
        yPosition = 35;
      };

      // Helper for footer
      const renderFooter = () => {
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          doc.setFontSize(8);
          doc.setTextColor(128, 128, 128);
          const text = `Page ${i} of ${pageCount} | TN Election Historical Data`;
          doc.text(text, doc.internal.pageSize.width / 2, pageHeight - 10, { align: 'center' });
        }
      };

      renderHeader();

      exportData.forEach((data, index) => {
        if (!data.party) return;

        // Add page break if content will overflow
        if (yPosition > pageHeight - 80) {
          doc.addPage();
          renderHeader();
        }

        // Party Header
        doc.setFontSize(16);
        doc.setTextColor(44, 62, 80);
        doc.setFont('helvetica', 'bold');
        doc.text(`Analysis for: ${data.party.name_en}`, 14, yPosition);
        yPosition += 8;

        // Party Summary Table
        const summaryBody = [
          ['Founded Year', data.party.founded_year || 'N/A'],
          ['Total Contests', data.metrics?.totalContests || data.results?.length || 0],
          ['Total Wins', data.metrics?.totalWins || data.results?.filter(r => r.is_winner)?.length || 0],
          ['Win Rate (%)', data.metrics?.overallWinRate || (data.results?.length ? ((data.results.filter(r => r.is_winner).length / data.results.length) * 100).toFixed(2) : 0)],
          ['Total Votes', (data.metrics?.totalVotes || data.results?.reduce((sum, r) => sum + (r.votes_received || 0), 0) || 0).toLocaleString()],
          ['Active Candidates', data.candidates?.length || 0],
        ];

        autoTable(doc, {
          startY: yPosition,
          head: [['Metric', 'Value']],
          body: summaryBody,
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185] },
          didDrawPage: (d) => { yPosition = d.cursor.y; }
        });
        yPosition = doc.lastAutoTable.finalY + 10;        // Recent Election Results Table
        if (data.results?.length) {
          if (yPosition > pageHeight - 60) {
            doc.addPage();
            renderHeader();
          }
          doc.setFontSize(12);
          doc.setTextColor(44, 62, 80);
          doc.text('Recent Election Results (Top 10)', 14, yPosition);
          yPosition += 6;

          const resultsBody = data.results.slice(0, 10).map(r => [
            r.election?.election_year || 'N/A',
            r.constituency?.name_en || 'N/A',
            r.candidate?.name_en || 'N/A',
            (r.votes_received || 0).toLocaleString(),
            `${r.vote_percentage || 0}%`,
            r.is_winner ? 'Yes' : 'No'
          ]);

          autoTable(doc, {
            startY: yPosition,
            head: [['Year', 'Constituency', 'Candidate', 'Votes', 'Vote %', 'Winner']],
            body: resultsBody,
            theme: 'grid',
            headStyles: { fillColor: [41, 128, 185] },
            didDrawPage: (d) => { yPosition = d.cursor.y; }
          });
          yPosition = doc.lastAutoTable.finalY + 10;
        }        if (index < exportData.length - 1) {
          yPosition += 5;
        }
      });

      renderFooter();
      doc.save(`party-performance-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      throw new Error('Failed to generate PDF. Please ensure jsPDF and jspdf-autotable are installed.');
    }
  };

  // Handle export
  const handleExport = async (format) => {
    if (!selectedParties?.length) {
      alert(language === 'en' ? 'Please select at least one party to export.' : 'ஏற்றுமதி செய்ய குறைந்தது ஒரு கட்சியையாவது தேர்ந்தெடுக்கவும்.');
      return;
    }

    if (dataLoading) {
      alert(language === 'en' ? 'Data is still loading. Please wait.' : 'தரவு இன்னும் ஏற்றப்பட்டு வருகிறது. தயவுசெய்து காத்திருக்கவும்.');
      return;
    }

    setIsExporting(true);
    setExportProgress(0);

    try {
      const data = formatExportData();
      if (!data?.length) {
        throw new Error('No data available to export');
      }

      setExportProgress(30);

      switch (format) {
        case 'csv':
          exportToCSV(formatExportData());
          break;
        case 'xlsx':
          exportToExcel();
          break;
        case 'pdf':
          exportToPDF();
          break;
        default:
          throw new Error('Unsupported export format');
      }

      setExportProgress(100);
      
      setTimeout(() => {
        setExportProgress(0);
        setIsExporting(false);
      }, 1000);

    } catch (error) {
      console.error('Export failed:', error);
      alert(language === 'en' ? 'Export failed. Please try again.' : 'ஏற்றுமதி தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.');
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Icon name="Download" size={20} color="white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {language === 'en' ? 'Export Data' : 'தரவு ஏற்றுமதி'}
            </h2>
            <p className="text-muted-foreground">
              {language === 'en' 
                ? 'Export party performance data in various formats'
                : 'கட்சி செயல்திறன் தரவை பல்வேறு வடிவங்களில் ஏற்றுமதி செய்யுங்கள்'
              }
            </p>
          </div>
        </div>

        {/* Data Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Icon name="Users" size={16} className="text-primary" />
              <span className="text-sm font-medium text-foreground">
                {language === 'en' ? 'Selected Parties' : 'தேர்ந்தெடுக்கப்பட்ட கட்சிகள்'}
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">{selectedParties?.length || 0}</p>
            {selectedParties?.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {selectedParties.join(', ')}
              </p>
            )}
          </div>

          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Icon name="Database" size={16} className="text-primary" />
              <span className="text-sm font-medium text-foreground">
                {language === 'en' ? 'Export Records' : 'ஏற்றுமதி பதிவுகள்'}
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {dataLoading ? '...' : formatExportData()?.length || 0}
            </p>
          </div>

          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${lastUpdated ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className="text-sm font-medium text-foreground">
                {language === 'en' ? 'Data Status' : 'தரவு நிலை'}
              </span>
            </div>
            <p className="text-sm text-foreground">
              {dataLoading ? 
                (language === 'en' ? 'Loading...' : 'ஏற்றப்படுகிறது...') :
                (language === 'en' ? 'Ready' : 'தயார்')
              }
            </p>
            {lastUpdated && (
              <p className="text-xs text-muted-foreground">
                {language === 'en' ? 'Updated:' : 'புதுப்பிக்கப்பட்டது:'} {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          {language === 'en' ? 'Export Formats' : 'ஏற்றுமதி வடிவங்கள்'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {exportFormats.map((format) => (
            <div key={format.value} className="border border-border rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center">
                  <Icon name={format.icon} size={20} className="text-secondary-foreground" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">{format.label}</h4>
                  <p className="text-sm text-muted-foreground">{format.description}</p>
                </div>
              </div>

              <Button
                onClick={() => handleExport(format.value)}
                disabled={isExporting || dataLoading || !selectedParties?.length}
                className="w-full"
                variant="outline"
                iconName="Download"
                iconPosition="left"
              >
                {isExporting && exportProgress > 0 ? 
                  `${Math.round(exportProgress)}%` :
                  (language === 'en' ? `Export ${format.label}` : `${format.label} ஏற்றுமதி`)
                }
              </Button>
            </div>
          ))}
        </div>

        {/* Progress Bar */}
        {isExporting && exportProgress > 0 && (
          <div className="mt-4">
            <div className="flex items-center space-x-2 mb-2">
              <Icon name="Download" size={16} className="text-primary" />
              <span className="text-sm font-medium text-foreground">
                {language === 'en' ? 'Exporting...' : 'ஏற்றுமதி செய்யப்படுகிறது...'}
              </span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${exportProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Help Text */}
        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h4 className="font-medium text-foreground mb-2">
            {language === 'en' ? 'Export Information' : 'ஏற்றுமதி தகவல்'}
          </h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• {language === 'en' ? 'CSV: Best for spreadsheet applications and data analysis' : 'CSV: விரிதாள் பயன்பாடுகள் மற்றும் தரவு பகுப்பாய்வுக்கு சிறந்தது'}</li>
            <li>• {language === 'en' ? 'Excel: Includes multiple sheets with formatted data' : 'Excel: வடிவமைக்கப்பட்ட தரவுகளுடன் பல பக்கங்களை உள்ளடக்குகிறது'}</li>
            <li>• {language === 'en' ? 'PDF: Professional report format for sharing and printing' : 'PDF: பகிர்வு மற்றும் அச்சிடுதலுக்கான தொழில்முறை அறிக்கை வடிவம்'}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ExportPanel;