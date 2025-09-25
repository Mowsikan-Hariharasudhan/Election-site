import { generatePDF } from './pdfGenerator';
import { generateExcel } from './excelGenerator';

export const generateEnhancedCSV = (exportData) => {
  const { metadata, data } = exportData;
  let csvContent = [];
  
  // Add metadata header
  csvContent.push(['=== TAMIL NADU ELECTION DATA EXPORT ===']);
  csvContent.push(['Generated', new Date().toLocaleString()]);
  csvContent.push(['Export Format', metadata.scope.toUpperCase()]);
  csvContent.push(['Language', metadata.language]);
  csvContent.push([]);

  if (data.cumulativeStatistics) {
    csvContent.push(['CUMULATIVE STATISTICS']);
    csvContent.push(['Metric', 'Value']);
    csvContent.push(['Total Parties', data.cumulativeStatistics.totalParties]);
    csvContent.push(['Total Contests', data.cumulativeStatistics.totalContests]);
    csvContent.push(['Total Wins', data.cumulativeStatistics.totalWins]);
    csvContent.push(['Overall Win Rate', `${data.cumulativeStatistics.overallWinRate}%`]);
    csvContent.push(['Total Votes', data.cumulativeStatistics.totalVotes]);
    csvContent.push(['Total Candidates', data.cumulativeStatistics.totalCandidates]);
    csvContent.push([]);
  }

  // Add party-by-party data
  data.parties.forEach((party, index) => {
    csvContent.push([`PARTY ${index + 1}: ${party.party.toUpperCase()}`]);
    
    if (party.details) {
      csvContent.push(['BASIC INFORMATION']);
      csvContent.push(['Full Name', party.details.name || party.party]);
      csvContent.push(['Founded', party.details.founded_year || 'N/A']);
      csvContent.push(['Type', party.details.party_type || 'N/A']);
      csvContent.push([]);
    }

    if (party.statistics) {
      csvContent.push(['PERFORMANCE STATISTICS']);
      csvContent.push(['Total Contests', party.statistics.totalContests]);
      csvContent.push(['Wins', party.statistics.wins]);
      csvContent.push(['Win Rate', `${party.statistics.winRate}%`]);
      csvContent.push(['Average Vote Share', `${party.statistics.averageVoteShare}%`]);
      csvContent.push(['Total Votes', party.statistics.totalVotes]);
      csvContent.push([]);
    }

    if (party.regionalData?.length > 0) {
      csvContent.push(['REGIONAL PERFORMANCE']);
      csvContent.push(['Region', 'Contests', 'Wins', 'Win Rate', 'Avg Vote Share']);
      party.regionalData.forEach(region => {
        csvContent.push([
          region.region,
          region.contests,
          region.wins,
          `${region.winRate}%`,
          `${region.avgVoteShare}%`
        ]);
      });
      csvContent.push([]);
    }

    if (party.historicalPerformance?.length > 0) {
      csvContent.push(['HISTORICAL PERFORMANCE']);
      csvContent.push(['Year', 'Contests', 'Wins', 'Win Rate', 'Avg Vote Share']);
      party.historicalPerformance.forEach(year => {
        csvContent.push([
          year.year,
          year.contests,
          year.wins,
          `${year.winRate}%`,
          `${year.avgVoteShare}%`
        ]);
      });
      csvContent.push([]);
    }

    csvContent.push(['=====================================']);
    csvContent.push([]);
  });

  // Convert to CSV string
  return csvContent
    .map(row => row.map(cell => 
      typeof cell === 'string' ? `"${cell.replace(/"/g, '""')}"` : cell
    ).join(','))
    .join('\n');
};

export const generateExcelSheets = async (exportData) => {
  return generateExcel(exportData);
};

export const generatePDFReport = async (exportData) => {
  return generatePDF(exportData);
};

export const generateTextReport = (exportData) => {
  const { metadata, data } = exportData;
  let report = [];

  // Header
  report.push('═'.repeat(60));
  report.push('           TAMIL NADU ELECTION ANALYTICS PLATFORM');
  report.push('                  COMPREHENSIVE DATA REPORT');
  report.push('═'.repeat(60));
  report.push('');

  // Metadata
  report.push(`Report Generated: ${new Date().toLocaleString()}`);
  report.push(`Export Scope: ${metadata.scope.toUpperCase()}`);
  report.push(`Language: ${metadata.language}`);
  report.push('');

  // Cumulative Statistics
  if (data.cumulativeStatistics) {
    report.push('CUMULATIVE STATISTICS');
    report.push('='.repeat(30));
    report.push(`Total Parties: ${data.cumulativeStatistics.totalParties}`);
    report.push(`Total Contests: ${data.cumulativeStatistics.totalContests}`);
    report.push(`Total Wins: ${data.cumulativeStatistics.totalWins}`);
    report.push(`Overall Win Rate: ${data.cumulativeStatistics.overallWinRate}%`);
    report.push(`Total Votes: ${data.cumulativeStatistics.totalVotes}`);
    report.push(`Total Candidates: ${data.cumulativeStatistics.totalCandidates}`);
    report.push('');
  }

  // Party-by-party Analysis
  data.parties.forEach((party, index) => {
    report.push(`PARTY ${index + 1}: ${party.party.toUpperCase()}`);
    report.push('='.repeat(30));

    if (party.details) {
      report.push('Basic Information:');
      report.push(`Full Name: ${party.details.name || party.party}`);
      report.push(`Founded: ${party.details.founded_year || 'N/A'}`);
      report.push(`Type: ${party.details.party_type || 'N/A'}`);
      report.push('');
    }

    if (party.statistics) {
      report.push('Performance Statistics:');
      report.push(`Total Contests: ${party.statistics.totalContests}`);
      report.push(`Wins: ${party.statistics.wins}`);
      report.push(`Win Rate: ${party.statistics.winRate}%`);
      report.push(`Average Vote Share: ${party.statistics.averageVoteShare}%`);
      report.push(`Total Votes: ${party.statistics.totalVotes}`);
      report.push('');
    }

    if (party.regionalData?.length > 0) {
      report.push('Top Regional Performance:');
      party.regionalData.slice(0, 5).forEach(region => {
        report.push(`${region.region}: ${region.winRate}% win rate (${region.wins}/${region.contests})`);
      });
      report.push('');
    }

    report.push('='.repeat(60));
    report.push('');
  });

  return report.join('\n');
};
