import { useLanguage } from '@/contexts/LanguageContext';

const formatOptions = [
  { 
    value: 'csv', 
    label: 'CSV',
    description: {
      en: 'Spreadsheet compatible',
      ta: 'விரிதாள் இணக்கம்'
    },
    icon: 'FileSpreadsheet',
    size: '~50KB'
  },
  { 
    value: 'xlsx', 
    label: 'Excel',
    description: {
      en: 'Microsoft Excel format',
      ta: 'மைக்ரோசாஃப்ட் எக்செல் வடிவம்'
    },
    icon: 'FileSpreadsheet',
    size: '~100KB'
  },
  { 
    value: 'json', 
    label: 'JSON',
    description: {
      en: 'Structured data format',
      ta: 'கட்டமைக்கப்பட்ட தரவு வடிவம்'
    },
    icon: 'FileCode',
    size: '~75KB'
  },
  { 
    value: 'txt', 
    label: 'TXT',
    description: {
      en: 'Text report format',
      ta: 'உரை அறிக்கை வடிவம்'
    },
    icon: 'FileText',
    size: '~30KB'
  },
  { 
    value: 'pdf', 
    label: 'PDF',
    description: {
      en: 'Professional report',
      ta: 'தொழில்முறை அறிக்கை'
    },
    icon: 'FilePdf',
    size: '~2MB'
  }
];

const scopeOptions = [
  { 
    value: 'filtered', 
    label: {
      en: 'Current Filtered Data',
      ta: 'தற்போதைய வடிகட்டப்பட்ட தரவு'
    },
    description: {
      en: 'Data based on current filters',
      ta: 'தற்போதைய வடிகட்டிகளின் அடிப்படையில் தரவு'
    },
    icon: 'Filter'
  },
  { 
    value: 'selected', 
    label: {
      en: 'Selected Parties Only',
      ta: 'தேர்ந்தெடுக்கப்பட்ட கட்சிகள் மட்டும்'
    },
    description: {
      en: 'Only selected party data',
      ta: 'தேர்ந்தெடுக்கப்பட்ட கட்சி தரவு மட்டும்'
    },
    icon: 'CheckSquare'
  },
  { 
    value: 'all', 
    label: {
      en: 'Complete Historical Data',
      ta: 'முழுமையான வரலாற்று தரவுகள்'
    },
    description: {
      en: 'All parties, all years',
      ta: 'அனைத்து கட்சிகள், அனைத்து ஆண்டுகள்'
    },
    icon: 'Database'
  },
  { 
    value: 'comparison', 
    label: {
      en: 'Comparative Analysis',
      ta: 'ஒப்பீட்டு பகுப்பாய்வு'
    },
    description: {
      en: 'Side-by-side party comparison',
      ta: 'பக்கவாட்டு கட்சி ஒப்பீடு'
    },
    icon: 'BarChart3'
  }
];

const calculatePartyStatistics = (results, candidates) => {
  if (!results?.length) {
    return {
      totalContests: 0,
      wins: 0,
      winRate: 0,
      averageVoteShare: 0,
      totalVotes: 0,
      activeCandidates: candidates?.length || 0,
      strongholds: [],
      peakYear: null
    };
  }

  const wins = results.filter(r => r.is_winner).length;
  const totalVotes = results.reduce((sum, r) => sum + (r.votes_received || 0), 0);
  const winRate = ((wins / results.length) * 100).toFixed(2);
  const voteShares = results.map(r => r.vote_percentage || 0);
  const averageVoteShare = (voteShares.reduce((a, b) => a + b, 0) / voteShares.length).toFixed(2);

  // Find strongholds (>40% vote share)
  const strongholds = results
    .filter(r => (r.vote_percentage || 0) > 40)
    .map(r => ({
      constituency: r.constituency?.name || `Constituency ${r.constituency_id}`,
      voteShare: r.vote_percentage,
      year: r.election_year,
      votes: r.votes_received
    }))
    .sort((a, b) => b.voteShare - a.voteShare)
    .slice(0, 10);

  // Calculate peak year based on performance
  const yearlyStats = results.reduce((acc, r) => {
    const year = r.election_year;
    if (!acc[year]) {
      acc[year] = { wins: 0, contests: 0 };
    }
    acc[year].contests++;
    if (r.is_winner) acc[year].wins++;
    return acc;
  }, {});

  const peakYear = Object.entries(yearlyStats)
    .sort(([,a], [,b]) => (b.wins/b.contests) - (a.wins/a.contests))[0]?.[0];

  return {
    totalContests: results.length,
    wins,
    winRate: parseFloat(winRate),
    averageVoteShare: parseFloat(averageVoteShare),
    totalVotes,
    activeCandidates: candidates?.length || 0,
    strongholds,
    peakYear
  };
};

const processRegionalData = (results) => {
  if (!results?.length) return [];

  const regionalStats = results.reduce((acc, r) => {
    const region = r.constituency?.district || 'Unknown';
    if (!acc[region]) {
      acc[region] = {
        contests: 0,
        wins: 0,
        totalVotes: 0,
        voteShare: 0
      };
    }
    
    acc[region].contests++;
    if (r.is_winner) acc[region].wins++;
    acc[region].totalVotes += r.votes_received || 0;
    acc[region].voteShare += r.vote_percentage || 0;
    
    return acc;
  }, {});

  return Object.entries(regionalStats)
    .map(([region, stats]) => ({
      region,
      contests: stats.contests,
      wins: stats.wins,
      winRate: ((stats.wins / stats.contests) * 100).toFixed(2),
      avgVoteShare: (stats.voteShare / stats.contests).toFixed(2),
      totalVotes: stats.totalVotes
    }))
    .sort((a, b) => b.winRate - a.winRate);
};

const processHistoricalPerformance = (results) => {
  if (!results?.length) return [];

  const yearlyData = results.reduce((acc, r) => {
    const year = r.election_year;
    if (!acc[year]) {
      acc[year] = {
        year,
        contests: 0,
        wins: 0,
        totalVotes: 0,
        voteShare: 0
      };
    }
    
    acc[year].contests++;
    if (r.is_winner) acc[year].wins++;
    acc[year].totalVotes += r.votes_received || 0;
    acc[year].voteShare += r.vote_percentage || 0;
    
    return acc;
  }, {});

  return Object.values(yearlyData)
    .map(data => ({
      ...data,
      winRate: ((data.wins / data.contests) * 100).toFixed(2),
      avgVoteShare: (data.voteShare / data.contests).toFixed(2)
    }))
    .sort((a, b) => a.year - b.year);
};

const calculateCumulativeStatistics = (data) => {
  if (!data?.parties?.length) return null;

  const stats = data.parties.reduce((acc, party) => {
    if (!party.statistics) return acc;

    acc.totalContests += party.statistics.totalContests || 0;
    acc.totalWins += party.statistics.wins || 0;
    acc.totalVotes += party.statistics.totalVotes || 0;
    acc.totalCandidates += party.statistics.activeCandidates || 0;

    // Track best performing party
    if (!acc.bestPerformer || party.statistics.winRate > acc.bestPerformer.winRate) {
      acc.bestPerformer = {
        party: party.details?.short_name || party.party,
        winRate: party.statistics.winRate
      };
    }

    // Track most active party
    if (!acc.mostActive || party.statistics.totalContests > acc.mostActive.contests) {
      acc.mostActive = {
        party: party.details?.short_name || party.party,
        contests: party.statistics.totalContests
      };
    }

    return acc;
  }, {
    totalParties: data.parties.length,
    totalContests: 0,
    totalWins: 0,
    totalVotes: 0,
    totalCandidates: 0,
    bestPerformer: null,
    mostActive: null
  });

  // Calculate overall rates
  stats.overallWinRate = ((stats.totalWins / stats.totalContests) * 100).toFixed(2);

  return stats;
};

export {
  formatOptions,
  scopeOptions,
  calculatePartyStatistics,
  processRegionalData,
  processHistoricalPerformance,
  calculateCumulativeStatistics
};
