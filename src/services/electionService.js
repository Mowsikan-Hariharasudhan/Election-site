import { supabase } from '../lib/supabase';

// Real-time subscription manager for election data
  
  // Regional performance by district for selected parties in a specific year
class ElectionRealtimeService {
  constructor() {
    this.subscriptions = new Map();
    this.listeners = new Map();
  }

  // Subscribe to real-time updates for a specific table
  subscribe(tableName, callback, filters = {}) {
    const subscriptionKey = `${tableName}_${JSON.stringify(filters)}`;
    
    if (this.subscriptions.has(subscriptionKey)) {
      // Add callback to existing subscription
      const existingCallbacks = this.listeners.get(subscriptionKey) || [];
      this.listeners.set(subscriptionKey, [...existingCallbacks, callback]);
      return subscriptionKey;
    }

    // Create new subscription
    let channel = supabase.channel(`realtime_${tableName}_${Date.now()}`);
    
    if (Object.keys(filters).length > 0) {
      channel = channel.on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: tableName,
        filter: Object.entries(filters).map(([key, value]) => `${key}=eq.${value}`).join(',')
      }, callback);
    } else {
      channel = channel.on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: tableName
      }, callback);
    }

    const subscription = channel.subscribe();
    this.subscriptions.set(subscriptionKey, subscription);
    this.listeners.set(subscriptionKey, [callback]);

    console.log(`🔔 Real-time subscription created for ${tableName}:`, subscriptionKey);
    return subscriptionKey;
  }

  // Unsubscribe from real-time updates
  unsubscribe(subscriptionKey) {
    const subscription = this.subscriptions.get(subscriptionKey);
    if (subscription) {
      supabase.removeChannel(subscription);
      this.subscriptions.delete(subscriptionKey);
      this.listeners.delete(subscriptionKey);
      console.log(`🔕 Real-time subscription removed:`, subscriptionKey);
    }
  }

  // Unsubscribe all subscriptions
  unsubscribeAll() {
    for (const [key] of this.subscriptions) {
      this.unsubscribe(key);
    }
    console.log('🔕 All real-time subscriptions removed');
  }

  // Get active subscriptions count
  getActiveSubscriptions() {
    return this.subscriptions.size;
  }
}

// Create singleton instance
export const realtimeService = new ElectionRealtimeService();

export const electionService = {
  // Election Results Operations
  async getElectionResults(filters = {}) {
    try {
      let query = supabase?.from('election_results')?.select(`
          *,
          election:elections(*),
          constituency:constituencies(*),
          candidate:candidates(*),
          party:parties(*)
        `)?.order('votes_received', { ascending: false })

      // Apply filters
      if (filters?.year) {
        query = query?.eq('elections.election_year', filters?.year)
      }
      
      if (filters?.party) {
        query = query?.eq('parties.short_name', filters?.party)
      }
      
      if (filters?.constituency) {
        query = query?.ilike('constituencies.name_en', `%${filters?.constituency}%`)
      }
      
      if (filters?.searchQuery) {
        query = query?.or(`
          candidates.name_en.ilike.%${filters?.searchQuery}%,
          candidates.name_ta.ilike.%${filters?.searchQuery}%,
          constituencies.name_en.ilike.%${filters?.searchQuery}%,
          constituencies.name_ta.ilike.%${filters?.searchQuery}%,
          parties.name_en.ilike.%${filters?.searchQuery}%,
          parties.short_name.ilike.%${filters?.searchQuery}%
        `)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching election results:', error?.message || error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Election results fetch failed:', error)
      return []
    }
  },

  async getElectionResultById(id) {
    try {
      const { data, error } = await supabase?.from('election_results')?.select(`
          *,
          election:elections(*),
          constituency:constituencies(*),
          candidate:candidates(*),
          party:parties(*)
        `)?.eq('id', id)?.single()

      if (error) {
        console.error('Error fetching election result:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Election result fetch failed:', error)
      return null
    }
  },

  // Elections Operations
  async getElections() {
    try {
      const { data, error } = await supabase?.from('elections')?.select('*')?.order('election_year', { ascending: false })

      if (error) {
        console.error('Error fetching elections:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Elections fetch failed:', error)
      return []
    }
  },

  async getElectionYears() {
    try {
      const { data, error } = await supabase
        .from('elections')
        .select('election_year')
        .order('election_year', { ascending: false });

      if (error) {
        console.error('Error fetching election years:', error);
        return [];
      }

      // Get unique election years and return as array
      const uniqueYears = [...new Set(data?.map(item => item?.election_year) || [])];
      return uniqueYears.sort((a, b) => b - a); // Sort descending
    } catch (error) {
      console.error('Election years fetch failed:', error);
      return [];
    }
  },

  // Constituencies Operations
  async getConstituencies() {
    try {
      const { data, error } = await supabase?.from('constituencies')?.select('*')?.order('constituency_number')

      if (error) {
        console.error('Error fetching constituencies:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Constituencies fetch failed:', error)
      return []
    }
  },

  async getConstituencyById(id) {
    try {
      const { data, error } = await supabase?.from('constituencies')?.select('*')?.eq('id', id)?.single()

      if (error) {
        console.error('Error fetching constituency:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Constituency fetch failed:', error)
      return null
    }
  },

  // Candidates Operations
  async getCandidates(filters = {}) {
    try {
      let query = supabase?.from('candidates')?.select(`
          *,
          party:parties(*)
        `)?.eq('status', 'approved')?.order('name_en')

      // Apply filters
      if (filters?.party) {
        query = query?.eq('parties.short_name', filters?.party)
      }
      
      if (filters?.searchQuery) {
        query = query?.or(`
          name_en.ilike.%${filters?.searchQuery}%,
          name_ta.ilike.%${filters?.searchQuery}%,
          parties.name_en.ilike.%${filters?.searchQuery}%,
          parties.short_name.ilike.%${filters?.searchQuery}%
        `)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching candidates:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Candidates fetch failed:', error)
      return []
    }
  },

  async getCandidateById(id) {
    try {
      const { data, error } = await supabase?.from('candidates')?.select(`
          *,
          party:parties(*),
          election_results:election_results(
            *,
            election:elections(*),
            constituency:constituencies(*)
          )
        `)?.eq('id', id)?.single()

      if (error) {
        console.error('Error fetching candidate:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Candidate fetch failed:', error)
      return null
    }
  },

  // Parties Operations
  async getParties(filters = {}) {
    try {
      // Build query for active parties with branding data
      let query = supabase?.from('parties')?.select(`
        *,
        primary_color,
        secondary_color,
        symbol_url,
        logo_url,
        symbol_description
      `)?.order('name_en')

      // Apply filters
      if (filters?.searchQuery) {
        query = query?.or(`
          name_en.ilike.%${filters?.searchQuery}%,
          name_ta.ilike.%${filters?.searchQuery}%,
          short_name.ilike.%${filters?.searchQuery}%
        `)
      }

      if (filters?.type && filters?.type !== 'all') {
        query = query?.eq('party_type', filters?.type)
      }

      const { data, error } = await query

      if (error) {
        console.error('❌ Error fetching parties:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('❌ Parties fetch failed:', error)
      return []
    }
  },

  async getPartyById(id) {
    try {
      const { data, error } = await supabase?.from('parties')?.select(`
          *,
          candidates:candidates(*),
          election_results:election_results(
            *,
            election:elections(*),
            constituency:constituencies(*)
          )
        `)?.eq('id', id)?.single()

      if (error) {
        console.error('Error fetching party:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Party fetch failed:', error)
      return null
    }
  },

  // Party Performance Analytics
  async getPartyPerformanceMetrics(partyId, filters = {}) {
    try {
      let query = supabase?.from('election_results')?.select(`
          *,
          election:elections(*),
          constituency:constituencies(*),
          party:parties(*)
        `)?.eq('party_id', partyId)

      if (filters?.year) {
        query = query?.eq('elections.election_year', filters?.year)
      }

      if (filters?.startYear && filters?.endYear) {
        query = query?.gte('elections.election_year', filters?.startYear)
        query = query?.lte('elections.election_year', filters?.endYear)
      }

  // Order by election year descending (foreignTable 'election')
  const { data: results, error } = await query.order('election_year', { foreignTable: 'election', ascending: false })

      if (error) {
        console.error('Error fetching party performance:', error)
        return null
      }

      // Calculate metrics
      const totalContests = results?.length || 0
      const totalWins = results?.filter(r => r?.is_winner)?.length || 0
      const totalVotes = results?.reduce((sum, r) => sum + (r?.votes_received || 0), 0) || 0
      const winPercentage = totalContests > 0 ? (totalWins / totalContests * 100) : 0

      // Group by election year
      const yearlyPerformance = {}
      results?.forEach(result => {
        const year = result?.election?.election_year
        if (!yearlyPerformance[year]) {
          yearlyPerformance[year] = {
            year,
            contests: 0,
            wins: 0,
            votes: 0,
            constituencies: []
          }
        }
        yearlyPerformance[year].contests += 1
        yearlyPerformance[year].votes += result?.votes_received || 0
        if (result?.is_winner) {
          yearlyPerformance[year].wins += 1
        }
        yearlyPerformance[year].constituencies.push({
          name: result?.constituency?.name_en,
          votes: result?.votes_received,
          won: result?.is_winner
        })
      })

      // Find best and worst performances
      const performances = Object.values(yearlyPerformance)
      const bestPerformance = performances?.reduce((best, current) => 
        (current.wins > best.wins) ? current : best, performances[0] || {})
      const worstPerformance = performances?.reduce((worst, current) => 
        (current.wins < worst.wins) ? current : worst, performances[0] || {})

      return {
        totalContests,
        totalWins,
        totalVotes,
        winPercentage,
        yearlyPerformance: Object.values(yearlyPerformance),
        bestPerformance,
        worstPerformance
      }
    } catch (error) {
      console.error('Party performance metrics fetch failed:', error)
      return null
    }
  },

  // Party comparison data
  async compareParties(partyIds, filters = {}) {
    try {
      console.log('🔍 compareParties called with:', { partyIds, filters });
      
      if (!partyIds || partyIds.length === 0) {
        console.log('⚠️ No party IDs provided for comparison');
        return [];
      }

      // First check if election_results table exists and has data
      console.log('🔍 Checking election_results table...');
      const { data: testResults, error: testError } = await supabase
        ?.from('election_results')
        ?.select('id, party_id')
        ?.limit(1);

      if (testError) {
        console.error('❌ Error accessing election_results table:', testError);
        
        // If election_results doesn't exist, try to create some sample data
        console.log('📊 Creating sample comparison data...');
        return this.createSampleComparisonData(partyIds, filters);
      }

      if (!testResults || testResults.length === 0) {
        console.log('📊 No data in election_results table, creating sample data...');
        return this.createSampleComparisonData(partyIds, filters);
      }

      console.log('✅ election_results table has data, proceeding with query...');

      // Simplified query without complex joins initially
      let query = supabase.from('election_results').select(`
          id,
          party_id,
          votes_received,
          votes_polled,
          margin_votes,
          is_winner,
          elections!inner(id, election_year),
          parties!inner(id, short_name, name_en)
        `).in('party_id', partyIds);

      // Apply year filters
      if (filters?.startYear && filters?.endYear) {
        query = query?.gte('elections.election_year', filters?.startYear);
        query = query?.lte('elections.election_year', filters?.endYear);
      }

  // Order by election year ascending via the related 'elections' table
  const { data: results, error } = await query.order('election_year', { foreignTable: 'elections', ascending: true });

      if (error) {
        console.error('❌ Error in comparison query:', error);
        return this.createSampleComparisonData(partyIds, filters);
      }

      if (!results || results.length === 0) {
        console.log('📊 No results from query, creating sample data...');
        return this.createSampleComparisonData(partyIds, filters);
      }

      console.log('✅ Query successful, processing', results.length, 'records');

      // Process real data
      const comparisonData = [];
      const partyElectionMap = new Map();

      results.forEach(result => {
        const year = result.elections.election_year;
        const key = `${result.party_id}_${year}`;
        if (!partyElectionMap.has(key)) {
          partyElectionMap.set(key, {
            party: result.parties,
            election_year: year,
            total_contests: 0,
            total_wins: 0,
            total_votes_received: 0,
            total_votes_polled: 0,
            total_margin_percent: 0,
            margin_count: 0
          });
        }
        const entry = partyElectionMap.get(key);
        entry.total_contests += 1;
        entry.total_votes_received += result.votes_received || 0;
        entry.total_votes_polled += result.votes_polled || 0;
        if (typeof result.margin_votes === 'number' && result.votes_polled) {
          // accumulate margin percentage for this contest
          entry.total_margin_percent += (result.margin_votes / result.votes_polled * 100);
          entry.margin_count += 1;
        }
        if (result.is_winner) {
          entry.total_wins += 1;
        }
      });

      // Convert to comparison format
      partyElectionMap.forEach(entry => {
        const winRate = entry.total_contests > 0
          ? (entry.total_wins / entry.total_contests * 100)
          : 0;
        const avgMargin = entry.margin_count > 0
          ? (entry.total_margin_percent / entry.margin_count)
          : 0;
        // Compute weighted vote share based on total votes
        const voteShare = entry.total_votes_polled > 0
          ? (entry.total_votes_received / entry.total_votes_polled * 100)
          : 0;

        comparisonData.push({
          party: entry.party,
          election_year: entry.election_year,
          voteShare: Math.round(voteShare * 100) / 100,
          seats: entry.total_wins,
          winRate: Math.round(winRate * 100) / 100,
          avgMargin: Math.round(avgMargin * 100) / 100,
          efficiency: Math.round(winRate * 100) / 100
        });
      });

      console.log('✅ Party comparison data processed:', comparisonData.length, 'records');
      return comparisonData;
    } catch (error) {
      console.error('❌ Party comparison failed:', error);
      return this.createSampleComparisonData(partyIds, filters);
    }
  },

  // Helper method to create sample comparison data
  createSampleComparisonData(partyIds, filters = {}) {
    console.log('📊 Creating sample comparison data for:', partyIds);
    
    const sampleData = [];
    const years = [2001, 2006, 2011, 2016, 2021];
    
    const partyStats = {
      1: { name: 'DMK', short_name: 'DMK', baseVotes: 35 }, // Assuming party_id 1 is DMK
      2: { name: 'AIADMK', short_name: 'AIADMK', baseVotes: 32 },
      3: { name: 'INC', short_name: 'INC', baseVotes: 8 },
      4: { name: 'BJP', short_name: 'BJP', baseVotes: 3 },
      5: { name: 'MDMK', short_name: 'MDMK', baseVotes: 2 }
    };

    partyIds.forEach(partyId => {
      const partyInfo = partyStats[partyId];
      if (!partyInfo) return;

      years.forEach(year => {
        // Skip years outside filter range
        if (filters?.startYear && year < filters?.startYear) return;
        if (filters?.endYear && year > filters?.endYear) return;

        const baseVotes = partyInfo.baseVotes;
        const variation = (Math.random() - 0.5) * 20; // ±10% variation
        const voteShare = Math.max(1, Math.min(50, baseVotes + variation));
        
        sampleData.push({
          party: {
            id: partyId,
            short_name: partyInfo.short_name,
            full_name: partyInfo.name
          },
          election_year: year,
          voteShare: Math.round(voteShare * 100) / 100,
          seats: Math.round(voteShare * 4), // Rough seats calculation
          contested: 200 + Math.round(Math.random() * 34),
          winRate: Math.round((voteShare / 45) * 100 * 100) / 100,
          avgMargin: Math.round(Math.random() * 15 + 2),
          deposits: Math.round(200 + Math.random() * 30),
          efficiency: Math.round((voteShare / 40) * 100)
        });
      });
    });

    console.log('✅ Sample comparison data created:', sampleData.length, 'records');
    return sampleData;
  },

  // Regional analysis
  async getPartyRegionalPerformance(partyId, filters = {}) {
    try {
      const { data: results, error } = await supabase?.from('election_results')?.select(`
          *,
          election:elections(*),
          constituency:constituencies(*),
          party:parties(*)
        `)?.eq('party_id', partyId)?.eq('is_winner', true)

      if (error) {
        console.error('Error fetching regional performance:', error)
        return {}
      }

      // Group by region (could be based on constituency district)
      const regionalData = {}
      results?.forEach(result => {
        const region = result?.constituency?.district || 'Unknown'
        if (!regionalData[region]) {
          regionalData[region] = {
            region,
            wins: 0,
            constituencies: []
          }
        }
        regionalData[region].wins += 1
        regionalData[region].constituencies.push(result?.constituency?.name_en)
      })

      return regionalData;
    } catch (error) {
      console.error('Regional performance fetch failed:', error);
      return {};
    }
  },
  // Regional performance by district for selected parties in a specific year
  async getRegionalPerformanceByDistrict(partyShortNames = [], electionYear) {
    try {
      if (!partyShortNames.length || !electionYear) return [];
      const { data, error } = await supabase
        .from('election_results')
        .select(`
          vote_percentage,
          is_winner,
          party:parties!inner(short_name),
          constituency:constituencies!inner(district_en),
          election:elections!inner(election_year)
        `)
        .eq('elections.election_year', electionYear)
        .in('parties.short_name', partyShortNames);
      if (error) {
        console.error('Error fetching regional performance by district:', error);
        return [];
      }
      const regionMap = new Map();
      data.forEach(item => {
        const district = item.constituency.district_en;
        const party = item.party.short_name;
        if (!regionMap.has(district)) {
          regionMap.set(district, { district, performance: {} });
        }
        const regionEntry = regionMap.get(district);
        if (!regionEntry.performance[party]) {
          regionEntry.performance[party] = { totalVote: 0, count: 0, seats: 0 };
        }
        const perf = regionEntry.performance[party];
        perf.totalVote += item.vote_percentage || 0;
        perf.count += 1;
        if (item.is_winner) perf.seats += 1;
      });
      const result = [];
      regionMap.forEach(entry => {
        const perfOut = {};
        partyShortNames.forEach(party => {
          const p = entry.performance[party];
          perfOut[party] = p
            ? { avgVoteShare: p.totalVote / p.count, seats: p.seats }
            : { avgVoteShare: 0, seats: 0 };
        });
        result.push({ district: entry.district, performance: perfOut });
      });
      return result;
    } catch (err) {
      console.error('Regional performance by district fetch failed:', err);
      return [];
    }
    },
    // Fetch unique districts from constituencies
    async getDistricts() {
      try {
        const { data, error } = await supabase
          .from('constituencies')
          .select('district_en', { distinct: true })
          .order('district_en', { ascending: true });
        if (error) {
          console.error('Error fetching districts:', error);
          return [];
        }
    // Deduplicate district list
    const uniqueDistricts = Array.from(new Set(data.map(d => d.district_en)));
    return uniqueDistricts.sort();
      } catch (err) {
        console.error('Error fetching districts:', err);
        return [];
      }
    },

  // Real-time subscriptions for parties
  subscribeToParties(callback, filters = {}) {
    try {
      return realtimeService.subscribe('parties', (payload) => {
        console.log('🔔 Parties real-time update:', payload);
        callback(payload);
      }, filters);
    } catch (error) {
      console.error('Party subscription failed:', error);
      return null;
    }
  },
  // Fetch metadata for party theme songs
  async getPartyThemes(partyShortNames = []) {
    try {
      if (!partyShortNames.length) return [];
      const { data, error } = await supabase
        .from('party_themes')
        .select('short_name, title_en, title_ta, artist_en, artist_ta, duration, audio_url')
        .in('short_name', partyShortNames);
      if (error) {
        console.error('Error fetching party themes:', error);
        return [];
      }
      return data;
    } catch (err) {
      console.error('Party themes fetch failed:', err);
      return [];
    }
  },

  // Get candidates by party
  async getCandidatesByParty(partyId) {
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select(`
          *,
          party:parties(*),
          election_results:election_results(
            *,
            election:elections(*),
            constituency:constituencies(*)
          )
        `)
        .eq('party_id', partyId)
        .eq('status', 'approved');

      if (error) {
        console.error('Error fetching candidates by party:', error);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error('Candidates by party fetch failed:', err);
      return [];
    }
  },

  // Get election results by party
  async getElectionResultsByParty(partyId) {
    try {
      const { data, error } = await supabase
        .from('election_results')
        .select(`
          *,
          election:elections(*),
          constituency:constituencies(*),
          candidate:candidates(*),
          party:parties(*)
        `)
        .eq('party_id', partyId)
        .order('election_id', { ascending: false })
        .order('votes_received', { ascending: false });

      if (error) {
        console.error('Error fetching election results by party:', error);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error('Election results by party fetch failed:', err);
      return [];
    }
  },

  // Get all elections
  async getElections() {
    try {
      const { data, error } = await supabase
        .from('elections')
        .select('*')
        .order('election_year', { ascending: false });

      if (error) {
        console.error('Error fetching elections:', error);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error('Elections fetch failed:', err);
      return [];
    }
  },

  subscribeToPartyPerformance(partyId, callback) {
    try {
      return realtimeService.subscribe('election_results', (payload) => {
        // Only notify if the update relates to the specific party
        if (payload?.new?.party_id === partyId || payload?.old?.party_id === partyId) {
          console.log('🔔 Party performance real-time update:', payload);
          callback(payload);
        }
      });
    } catch (error) {
      console.error('Party performance subscription failed:', error);
      return null;
    }
  },

  // Analytics and Statistics
  async getElectionStatistics(electionYear) {
    try {
      const { data: results, error } = await supabase?.from('election_results')?.select(`
          *,
          election:elections!inner(*),
          party:parties(*)
        `)?.eq('elections.election_year', electionYear)

      if (error) {
        console.error('Error fetching election statistics:', error)
        return null
      }

      // Calculate statistics
      const totalVotes = results?.reduce((sum, result) => sum + (result?.votes_received || 0), 0) || 0
      const totalSeats = results?.filter(result => result?.is_winner)?.length || 0
      const parties = {}
      
      results?.forEach(result => {
        const partyName = result?.party?.short_name || 'Independent'
        if (!parties?.[partyName]) {
          parties[partyName] = { seats: 0, votes: 0 }
        }
        
        parties[partyName].votes += result?.votes_received || 0
        if (result?.is_winner) {
          parties[partyName].seats += 1
        }
      })

      return {
        totalVotes,
        totalSeats,
        partyWiseResults: parties,
        totalConstituencies: totalSeats
      }
    } catch (error) {
      console.error('Election statistics fetch failed:', error)
      return null
    }
  },

  // User Bookmarks Operations
  async getCandidateBookmarks(userId) {
    try {
      const { data, error } = await supabase?.from('candidate_bookmarks')?.select(`
          *,
          candidate:candidates(
            *,
            party:parties(*)
          )
        `)?.eq('user_id', userId)?.order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching bookmarks:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Bookmarks fetch failed:', error)
      return []
    }
  },

  async addCandidateBookmark(userId, candidateId, notes = '') {
    try {
      const { data, error } = await supabase?.from('candidate_bookmarks')?.insert([{
          user_id: userId,
          candidate_id: candidateId,
          notes
        }])?.select(`
          *,
          candidate:candidates(
            *,
            party:parties(*)
          )
        `)?.single()

      if (error) {
        console.error('Error adding bookmark:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Add bookmark failed:', error)
      return null
    }
  },

  async removeCandidateBookmark(userId, candidateId) {
    try {
      const { error } = await supabase?.from('candidate_bookmarks')?.delete()?.eq('user_id', userId)?.eq('candidate_id', candidateId)

      if (error) {
        console.error('Error removing bookmark:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Remove bookmark failed:', error)
      return false
    }
  },

  async updateCandidateBookmark(userId, candidateId, notes) {
    try {
      const { data, error } = await supabase?.from('candidate_bookmarks')?.update({ notes })?.eq('user_id', userId)?.eq('candidate_id', candidateId)?.select(`
          *,
          candidate:candidates(
            *,
            party:parties(*)
          )
        `)?.single()

      if (error) {
        console.error('Error updating bookmark:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Update bookmark failed:', error)
      return null
    }
  },

  // Real-time Enhanced Methods
  
  // Subscribe to real-time election results updates
  subscribeToElectionResults(callback, electionId = null) {
    const filters = electionId ? { election_id: electionId } : {};
    return realtimeService.subscribe('election_results', (payload) => {
      console.log('🔔 Election results update received:', payload);
      callback(payload);
    }, filters);
  },

  // Subscribe to real-time candidate updates
  subscribeToCandidates(callback, filters = {}) {
    return realtimeService.subscribe('candidates', (payload) => {
      console.log('🔔 Candidate update received:', payload);
      callback(payload);
    }, filters);
  },

  // Subscribe to real-time party updates
  subscribeToParties(callback) {
    return realtimeService.subscribe('parties', (payload) => {
      console.log('🔔 Party update received:', payload);
      callback(payload);
    });
  },

  // Subscribe to real-time constituency updates
  subscribeToConstituencies(callback, filters = {}) {
    return realtimeService.subscribe('constituencies', (payload) => {
      console.log('🔔 Constituency update received:', payload);
      callback(payload);
    }, filters);
  },

  // Subscribe to user bookmarks in real-time
  subscribeToUserBookmarks(callback, userId) {
    return realtimeService.subscribe('candidate_bookmarks', (payload) => {
      console.log('🔔 Bookmark update received:', payload);
      callback(payload);
    }, { user_id: userId });
  },

  // Unsubscribe from specific real-time updates
  unsubscribeFromRealtime(subscriptionKey) {
    realtimeService.unsubscribe(subscriptionKey);
  },

  // Unsubscribe from all real-time updates
  unsubscribeFromAllRealtime() {
    realtimeService.unsubscribeAll();
  },

  // Get count of active real-time subscriptions
  getActiveRealtimeSubscriptions() {
    return realtimeService.getActiveSubscriptions();
  },

  // Subscribe to real-time elections updates
  subscribeToElections(callback) {
    return realtimeService.subscribe('elections', (payload) => {
      console.log('🔔 Election update received:', payload);
      callback(payload);
    });
  },

  // Subscribe to any table updates with generic method
  subscribeToTable(tableName, callback, filters = {}) {
    return realtimeService.subscribe(tableName, (payload) => {
      console.log(`🔔 ${tableName} update received:`, payload);
      callback(payload);
    });
  },

  // Dashboard Statistics Methods
  async getDashboardStatistics() {
    try {
      console.log('📊 Fetching dashboard statistics...');
      
      // Fetch all required data in parallel
      const [
        electionsData,
        constituenciesData,
        candidatesData,
        partiesData,
        resultsData
      ] = await Promise.all([
        supabase.from('elections').select('*'),
        supabase.from('constituencies').select('*'),
        supabase.from('candidates').select('*'),
        supabase.from('parties').select('*').eq('is_active', true),
        supabase.from('election_results').select('*')
      ]);

      // Check for errors
      if (electionsData.error) throw electionsData.error;
      if (constituenciesData.error) throw constituenciesData.error;
      if (candidatesData.error) throw candidatesData.error;
      if (partiesData.error) throw partiesData.error;
      if (resultsData.error) throw resultsData.error;

      const elections = electionsData.data || [];
      const constituencies = constituenciesData.data || [];
      const candidates = candidatesData.data || [];
      const parties = partiesData.data || [];
      const results = resultsData.data || [];

      // Calculate statistics
      const totalElections = elections.length;
      const totalConstituencies = constituencies.length;
      const totalCandidates = candidates.length;
      const totalParties = parties.length;
      const totalVotesCast = results.reduce((sum, result) => sum + (result.votes_received || 0), 0);

      // Calculate trends (comparing last 2 elections if available)
      const sortedElections = elections.sort((a, b) => b.election_year - a.election_year);
      const latestElection = sortedElections[0];
      const previousElection = sortedElections[1];

      let candidatesTrend = { trend: 'up', value: '0%' };
      let voterTurnoutTrend = { trend: 'neutral', value: '0%' };

      if (latestElection && previousElection) {
        // Calculate candidate growth
        const latestCandidates = results.filter(r => r.election_id === latestElection.id).length;
        const previousCandidates = results.filter(r => r.election_id === previousElection.id).length;
        
        if (previousCandidates > 0) {
          const candidateGrowth = ((latestCandidates - previousCandidates) / previousCandidates * 100);
          candidatesTrend = {
            trend: candidateGrowth > 0 ? 'up' : candidateGrowth < 0 ? 'down' : 'neutral',
            value: `${candidateGrowth > 0 ? '+' : ''}${candidateGrowth.toFixed(1)}%`
          };
        }

        // Calculate voter turnout trend
        if (latestElection.voter_turnout_percentage && previousElection.voter_turnout_percentage) {
          const turnoutChange = latestElection.voter_turnout_percentage - previousElection.voter_turnout_percentage;
          voterTurnoutTrend = {
            trend: turnoutChange > 0 ? 'up' : turnoutChange < 0 ? 'down' : 'neutral',
            value: `${turnoutChange > 0 ? '+' : ''}${turnoutChange.toFixed(1)}%`
          };
        }
      }

      const statistics = {
        totalElections,
        totalConstituencies,
        totalCandidates,
        totalParties,
        totalVotesCast,
        latestElectionYear: latestElection?.election_year || null,
        averageVoterTurnout: elections.length > 0 
          ? (elections.reduce((sum, e) => sum + (e.voter_turnout_percentage || 0), 0) / elections.length).toFixed(1)
          : 0,
        trends: {
          candidates: candidatesTrend,
          voterTurnout: voterTurnoutTrend,
          constituencies: { trend: 'up', value: '+29' } // Static for now as constituency changes are rare
        }
      };

      console.log('✅ Dashboard statistics calculated:', statistics);
      return statistics;
    } catch (error) {
      console.error('❌ Dashboard statistics fetch failed:', error);
      return this.getDefaultDashboardStatistics();
    }
  },

  // Get elections with complete results data for timeline
  async getElectionsWithResults() {
    try {
      console.log('📊 Fetching elections with results...');
      
      const { data: elections, error: electionsError } = await supabase
        .from('elections')
        .select('*')
        .order('election_year', { ascending: false });

      if (electionsError) throw electionsError;

      if (!elections || elections.length === 0) {
        console.warn('⚠️ No elections found in database');
        return this.getFallbackElectionsData();
      }

      // Get results for each election with better error handling
      const electionsWithResults = await Promise.all(
        elections.map(async (election) => {
          try {
            // Validate election data
            if (!election || !election.id || !election.election_year) {
              console.warn('⚠️ Invalid election data:', election);
              return null;
            }

            // Get election results for this election
            const { data: results, error: resultsError } = await supabase
              .from('election_results')
              .select(
                `*,
                party:parties(symbol_url, short_name),
                constituency:constituencies(*)`
              )
              .eq('election_id', election.id);

            if (resultsError) {
              console.error(`❌ Error fetching results for election ${election.election_year}:`, resultsError);
              return this.transformElectionData(election, []);
            }

            // Transform election data including partySymbol from joined party data
            // Transform election data
            let transformedElection = this.transformElectionData(election, results || []);
            // Fetch party symbol URL from parties table with fallback
            try {
              const symbolUrl = await this.getPartySymbolUrl(transformedElection.winningParty);
              console.log(`🔍 Symbol URL for ${transformedElection.winningParty}:`, symbolUrl);
              transformedElection.partySymbol = symbolUrl || this.getDefaultPartySymbol(transformedElection.winningParty);
            } catch (err) {
              console.warn(`⚠️ Could not fetch symbol for ${transformedElection.winningParty}:`, err);
              // Fallback to default symbol
              transformedElection.partySymbol = this.getDefaultPartySymbol(transformedElection.winningParty);
            }
            return transformedElection;
          } catch (electionError) {
            console.error(`❌ Error processing election ${election?.election_year}:`, electionError);
            return null;
          }
        })
      );

      // Filter out null results and validate
      const validElections = electionsWithResults.filter(election => election !== null);
      
      console.log('✅ Elections with results fetched:', validElections.length);
      return validElections.length > 0 ? validElections : this.getFallbackElectionsData();
    } catch (error) {
      console.error('❌ Elections with results fetch failed:', error);
      return this.getFallbackElectionsData();
    }
  },

  // Fallback elections data when database is unavailable
  getFallbackElectionsData() {
    return [
      {
        id: 'fallback-2021',
        year: 2021,
        date: '6 Apr 2021',
        winningParty: 'DMK',
        chiefMinister: 'M. K. Stalin',
        turnout: 71.9,
        seatsWon: 133,
        totalSeats: 234,
        partySymbol: 'https://images.pexels.com/photos/1550337/pexels-photo-1550337.jpeg?w=100&h=100&fit=crop',
        results: []
      },
      {
        id: 'fallback-2016',
        year: 2016,
        date: '16 May 2016',
        winningParty: 'AIADMK',
        chiefMinister: 'J. Jayalalithaa',
        turnout: 74.3,
        seatsWon: 134,
        totalSeats: 234,
        partySymbol: 'https://images.pixabay.com/photo/2016/11/29/13/14/attractive-1869761_1280.jpg?w=100&h=100&fit=crop',
        results: []
      }
    ];
  },

  // Transform election data for timeline display with validation
  transformElectionData(election, results = []) {
    try {
      // Validate election input
      if (!election || !election.election_year) {
        console.warn('⚠️ Invalid election data provided to transform');
        return null;
      }

      // Calculate winner (party with most seats)
      const partySeats = {};
      const partyVotes = {};
      
      // Safely process results
      if (Array.isArray(results)) {
        results.forEach(result => {
          try {
            const partyName = result?.party?.short_name || result?.party_short_name || 'IND';
            
            if (!partySeats[partyName]) {
              partySeats[partyName] = 0;
              partyVotes[partyName] = 0;
            }
            
            partyVotes[partyName] += Math.max(0, parseInt(result?.votes_received) || 0);
            
            if (result?.is_winner === true) {
              partySeats[partyName] += 1;
            }
          } catch (resultError) {
            console.warn('⚠️ Error processing individual result:', resultError);
          }
        });
      }

      // Find winning party (most seats) with fallback
      const parties = Object.keys(partySeats);
      const winningParty = parties.length > 0 
        ? parties.reduce((a, b) => (partySeats[a] || 0) > (partySeats[b] || 0) ? a : b, 'DMK')
        : this.getDefaultWinningPartyByYear(election.election_year);

      const totalSeats = Object.values(partySeats).reduce((sum, seats) => sum + seats, 0);
      const winningSeats = partySeats[winningParty] || 0;

      // Get chief minister based on winning party and year
      const chiefMinister = this.getChiefMinisterByYearAndParty(election.election_year, winningParty);

      // Format date safely
      let formattedDate;
      try {
        formattedDate = election.election_date 
          ? new Date(election.election_date).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            })
          : `${election.election_year}`;
      } catch (dateError) {
        formattedDate = `${election.election_year}`;
      }


      return {
        id: election.id || `election-${election.election_year}`,
        year: parseInt(election.election_year) || 0,
        date: formattedDate,
        winningParty: winningParty,
        chiefMinister: chiefMinister,
        turnout: Math.min(100, Math.max(0, parseFloat(election.voter_turnout_percentage) || 0)),
  seatsWon: Math.max(0, winningSeats),
  totalSeats: Math.max(1, parseInt(election.total_constituencies) || totalSeats || 234),
  // partySymbol already set above; fallback handled downstream if null
        results: Array.isArray(results) ? results : []
      };
    } catch (error) {
      console.error('❌ Error transforming election data:', error);
      return null;
    }
  },

  // Get default winning party by year for fallback
  getDefaultWinningPartyByYear(year) {
    const yearNum = parseInt(year);
    if (yearNum >= 2021) return 'DMK';
    if (yearNum >= 2011) return 'AIADMK';
    if (yearNum >= 1996) return 'DMK';
    if (yearNum >= 1977) return 'AIADMK';
    if (yearNum >= 1967) return 'DMK';
    return 'INC';
  },

  // Get chief minister based on election year and winning party
  getChiefMinisterByYearAndParty(year, party) {
    const chiefMinisters = {
      2021: { DMK: 'M. K. Stalin', AIADMK: 'E.K. Palaniswami' },
      2016: { AIADMK: 'J. Jayalalithaa', DMK: 'M. Karunanidhi' },
      2011: { AIADMK: 'J. Jayalalithaa', DMK: 'M. Karunanidhi' },
      2006: { DMK: 'M. Karunanidhi', AIADMK: 'J. Jayalalithaa' },
      2001: { AIADMK: 'J. Jayalalithaa', DMK: 'M. Karunanidhi' },
      1996: { DMK: 'M. Karunanidhi', AIADMK: 'J. Jayalalithaa' },
      1991: { AIADMK: 'J. Jayalalithaa', DMK: 'M. Karunanidhi' },
      1989: { DMK: 'M. Karunanidhi', AIADMK: 'M. G. Ramachandran' },
      1984: { AIADMK: 'M. G. Ramachandran', DMK: 'M. Karunanidhi' },
      1980: { AIADMK: 'M. G. Ramachandran', DMK: 'M. Karunanidhi' },
      1977: { AIADMK: 'M. G. Ramachandran', DMK: 'M. Karunanidhi' },
      1971: { DMK: 'M. Karunanidhi', INC: 'K. Kamaraj' },
      1967: { DMK: 'C. N. Annadurai', INC: 'K. Kamaraj' },
      1962: { INC: 'K. Kamaraj', DMK: 'C. N. Annadurai' },
      1957: { INC: 'K. Kamaraj', DMK: 'C. N. Annadurai' },
      1952: { INC: 'C. Rajagopalachari', DMK: 'C. N. Annadurai' }
    };

    return chiefMinisters[year]?.[party] || 'Unknown';
  },

  // Get party symbol URL from database or fallback
  async getPartySymbolUrl(partyShortName) {
    try {
      if (!partyShortName) {
        console.warn('⚠️ No party short name provided for symbol lookup');
        return this.getDefaultPartySymbol('');
      }

      console.log(`🔍 Looking up symbol for party: ${partyShortName}`);
      
      // Fetch party symbol_url from database
      let { data, error } = await supabase
        .from('parties')
        .select('symbol_url')
        .eq('short_name', partyShortName)
        .single();
      // Fallback to case-insensitive match
      if (error || !data) {
        const { data: list, error: e2 } = await supabase
          .from('parties')
          .select('symbol_url')
          .ilike('short_name', partyShortName)
          .limit(1);
        if (!e2 && list && list.length > 0) {
          data = list[0];
          error = null;
        }
      }
      if (!error && data?.symbol_url) {
        return data.symbol_url;
      }
      console.warn(`⚠️ No symbol_url found for party ${partyShortName}`, error || 'Not found');
    } catch (dbError) {
      console.error(`❌ Database error fetching symbol for party ${partyShortName}:`, dbError);
    }
    
    // Fallback to default symbols
    console.log(`🔄 Using fallback symbol for: ${partyShortName}`);
    return this.getDefaultPartySymbol(partyShortName);
  },

  // Get default party symbol (fallback)
  getDefaultPartySymbol(partyShortName) {
    // Primary fallback - local assets
    const localSymbolMap = {
      DMK: '/assets/images/party-symbols/dmk-symbol.png',
      AIADMK: '/assets/images/party-symbols/aiadmk-symbol.png', 
      INC: '/assets/images/party-symbols/inc-symbol.png',
      BJP: '/assets/images/party-symbols/bjp-symbol.png',
      CPI: '/assets/images/party-symbols/cpi-symbol.png',
      CPIM: '/assets/images/party-symbols/cpim-symbol.png'
    };

    // Secondary fallback - public CDN URLs (if you have them)
    const publicSymbolMap = {
      DMK: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Dravida_Munnetra_Kazhagam_flag.svg/200px-Dravida_Munnetra_Kazhagam_flag.svg.png',
      AIADMK: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/AIADMK_flag.svg/200px-AIADMK_flag.svg.png',
      INC: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Indian_National_Congress_hand_logo.png/200px-Indian_National_Congress_hand_logo.png',
      BJP: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Bharatiya_Janata_Party_logo.svg/200px-Bharatiya_Janata_Party_logo.svg.png',
      CPI: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/CPI_Flag.svg/200px-CPI_Flag.svg.png',
      CPIM: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/CPI%28M%29_flag.svg/200px-CPI%28M%29_flag.svg.png'
    };
    
    // Try public CDN URLs first, then local assets, then no-image placeholder
    return publicSymbolMap[partyShortName] ||
      localSymbolMap[partyShortName] ||
      '/assets/images/no_image.png';
  },

  // Default statistics fallback with improved error handling
  getDefaultDashboardStatistics() {
    return {
      totalElections: 16,
      totalConstituencies: 234,
      totalCandidates: 12847,
      totalParties: 50,
      totalVotesCast: 0,
      latestElectionYear: 2021,
      averageVoterTurnout: 73.5,
      trends: {
        candidates: { trend: 'up', value: '+15%' },
        voterTurnout: { trend: 'up', value: '+2.3%' },
        constituencies: { trend: 'up', value: '+29' }
      }
    };
  },

  // Validate and sanitize statistics data
  validateDashboardStatistics(stats) {
    if (!stats || typeof stats !== 'object') {
      console.warn('⚠️ Invalid statistics data, using fallback');
      return this.getDefaultDashboardStatistics();
    }

    const validated = {
      totalElections: Math.max(0, parseInt(stats.totalElections) || 0),
      totalConstituencies: Math.max(0, parseInt(stats.totalConstituencies) || 234),
      totalCandidates: Math.max(0, parseInt(stats.totalCandidates) || 0),
      totalParties: Math.max(0, parseInt(stats.totalParties) || 0),
      totalVotesCast: Math.max(0, parseInt(stats.totalVotesCast) || 0),
      latestElectionYear: stats.latestElectionYear || new Date().getFullYear(),
      averageVoterTurnout: Math.min(100, Math.max(0, parseFloat(stats.averageVoterTurnout) || 0)),
      trends: {
        candidates: this.validateTrend(stats.trends?.candidates) || { trend: 'neutral', value: '0%' },
        voterTurnout: this.validateTrend(stats.trends?.voterTurnout) || { trend: 'neutral', value: '0%' },
        constituencies: this.validateTrend(stats.trends?.constituencies) || { trend: 'neutral', value: '0' }
      }
    };

    return validated;
  },

  // Validate trend data
  validateTrend(trend) {
    if (!trend || typeof trend !== 'object') return null;
    
    const validTrends = ['up', 'down', 'neutral'];
    return {
      trend: validTrends.includes(trend.trend) ? trend.trend : 'neutral',
      value: String(trend.value || '0')
    };
  },

  // Enhanced error handling for dashboard statistics
  async getDashboardStatisticsWithValidation() {
    try {
      const stats = await this.getDashboardStatistics();
      return this.validateDashboardStatistics(stats);
    } catch (error) {
      console.error('❌ Statistics fetch failed, using validated fallback:', error);
      return this.validateDashboardStatistics(this.getDefaultDashboardStatistics());
    }
  },

  // Get gender representation data
  async getGenderRepresentationData() {
    try {
      // This would typically fetch from a database or API
      // For now, returning static data but structured to be dynamic
      return [
        { year: '1952', male: 95, female: 5 },
        { year: '1967', male: 92, female: 8 },
        { year: '1977', male: 88, female: 12 },
        { year: '1989', male: 85, female: 15 },
        { year: '2001', male: 82, female: 18 },
        { year: '2011', male: 78, female: 22 },
        { year: '2021', male: 75, female: 25 }
      ];
    } catch (error) {
      console.error('Error fetching gender representation data:', error);
      return [];
    }
  },

  // Get voter turnout data
  async getVoterTurnoutData() {
    try {
      // This would typically fetch from a database or API
      // For now, returning static data but structured to be dynamic
      return [
        { year: '1952', turnout: 65.2 },
        { year: '1957', turnout: 68.4 },
        { year: '1962', turnout: 71.8 },
        { year: '1967', turnout: 74.2 },
        { year: '1971', turnout: 72.6 },
        { year: '1977', turnout: 75.8 },
        { year: '1980', turnout: 73.4 },
        { year: '1984', turnout: 76.2 },
        { year: '1989', turnout: 78.9 },
        { year: '1991', turnout: 68.5 },
        { year: '1996', turnout: 73.8 },
        { year: '2001', turnout: 71.2 },
        { year: '2006', turnout: 74.6 },
        { year: '2011', turnout: 78.2 },
        { year: '2016', turnout: 74.3 },
        { year: '2021', turnout: 71.9 }
      ];
    } catch (error) {
      console.error('Error fetching voter turnout data:', error);
      return [];
    }
  },

  // Get party dominance data
  async getPartyDominanceData() {
    try {
      // This would typically fetch from a database or API
      // For now, returning static data but structured to be dynamic
      return [
        { name: 'DMK', value: 35, color: '#EF4444' },
        { name: 'AIADMK', value: 32, color: '#10B981' },
        { name: 'INC', value: 18, color: '#3B82F6' },
        { name: 'Others', value: 15, color: '#64748B' }
      ];
    } catch (error) {
      console.error('Error fetching party dominance data:', error);
      return [];
    }
  },

  // Get featured insights from real data
  async getFeaturedInsights() {
    try {
      console.log('📊 Generating featured insights...');
      
      // Get latest election data
      const { data: latestElection, error: electionError } = await supabase
        .from('elections')
        .select('*')
        .order('election_year', { ascending: false })
        .limit(1)
        .single();

      if (electionError) throw electionError;

      // Get results for latest election
      const { data: results, error: resultsError } = await supabase
        .from('election_results')
        .select(`
          *,
          party:parties(*),
          constituency:constituencies(*)
        `)
        .eq('election_id', latestElection.id);

      if (resultsError) throw resultsError;

      // Calculate insights
      const insights = [];
      // Guard against empty results
      if (!Array.isArray(results) || results.length === 0) {
        console.warn('⚠️ No results for latest election, returning historical fallback insights');
        return [
          {
            title: 'Historical Data',
            description: 'Comprehensive election data from 1952 to present',
            value: '70+ years',
            type: 'history',
            year: new Date().getFullYear()
          }
        ];
      }
      // 1. Highest turnout constituency
      const defaultTurnoutObj = { voter_turnout_percentage: 0, constituency: { name_en: 'N/A' } };
      let highestTurnout;
      try {
        highestTurnout = results.reduce((max, result) => {
          const curr = parseFloat(result.voter_turnout_percentage) || 0;
          const prev = parseFloat(max.voter_turnout_percentage) || 0;
          return curr > prev ? result : max;
        }, results[0] || defaultTurnoutObj);
      } catch (e) {
        console.warn('⚠️ Error computing highest turnout, using default:', e);
        highestTurnout = results[0] || defaultTurnoutObj;
      }
      insights.push({
        title: 'Highest Voter Turnout',
        description: `${highestTurnout.constituency?.name_en} recorded the highest turnout at ${(
          parseFloat(highestTurnout.voter_turnout_percentage) || 0
        ).toFixed(1)}%`,
        value: `${(parseFloat(highestTurnout.voter_turnout_percentage) || 0).toFixed(1)}%`,
        type: 'turnout',
        year: latestElection.election_year
      });

      // 2. Closest contest
      const marginResults = results.filter(r => r.margin_votes != null);
      if (marginResults.length > 0) {
        try {
          const closestContest = marginResults.reduce((min, result) => {
            const curr = parseInt(result.margin_votes) || Infinity;
            const prev = parseInt(min.margin_votes) || Infinity;
            return curr < prev ? result : min;
          }, marginResults[0]);
          insights.push({
            title: 'Closest Contest',
            description: `${closestContest.constituency?.name_en || 'N/A'} had the narrowest victory margin`,
            value: `${closestContest.margin_votes} votes`,
            type: 'margin',
            year: latestElection.election_year
          });
        } catch (e) {
          console.warn('⚠️ Error computing closest contest:', e);
        }
      }

      // 3. Party performance summary
      const partySeats = {};
      results.forEach(result => {
        if (result.is_winner) {
          const partyName = result.party?.short_name || 'IND';
          partySeats[partyName] = (partySeats[partyName] || 0) + 1;
        }
      });
      const seatParties = Object.keys(partySeats);
      if (seatParties.length > 0) {
        let topParty;
        try {
          topParty = seatParties.reduce((a, b) =>
            (partySeats[a] || 0) > (partySeats[b] || 0) ? a : b
          );
        } catch (e) {
          console.warn('⚠️ Error computing winning party summary:', e);
          topParty = seatParties[0];
        }
        insights.push({
          title: 'Winning Party',
          description: `${topParty} secured ${partySeats[topParty]} seats in ${latestElection.election_year}`,
          value: `${partySeats[topParty]} seats`,
          type: 'seats',
          year: latestElection.election_year
        });
      }

      console.log('✅ Featured insights generated:', insights.length);
      return insights;
    } catch (error) {
      console.error('❌ Featured insights generation failed:', error);
      return [
        {
          title: 'Historical Data',
          description: 'Comprehensive election data from 1952 to present',
          value: '70+ years',
          type: 'history',
          year: new Date().getFullYear()
        }
      ];
    }
  },

  // Get candidate election history
  async getCandidateElectionHistory(candidateId) {
    try {
      const { data: results, error } = await supabase
        .from('election_results')
        .select(`
          *,
          election:elections(election_year),
          constituency:constituencies(name_en, name_ta),
          party:parties(short_name)
        `)
        .eq('candidate_id', candidateId)
        .order('election.election_year', { ascending: false });

      if (error) {
        console.error('Error fetching candidate election history:', error);
        return [];
      }

      // Transform data for the UI
      const history = results?.map(result => ({
        year: result.election?.election_year,
        constituency: result.constituency?.name_en,
        party: result.party?.short_name,
        result: result.is_winner ? 'Won' : 'Lost',
        votes: result.votes_received,
        margin: result.margin_votes
      })) || [];

      return history;
    } catch (error) {
      console.error('Candidate election history fetch failed:', error);
      return [];
    }
  },

  // Get candidate performance data for charts
  async getCandidatePerformanceData(candidateId) {
    try {
      const { data: results, error } = await supabase
        .from('election_results')
        .select(`
          *,
          election:elections(election_year)
        `)
        .eq('candidate_id', candidateId)
        .order('election.election_year', { ascending: true });

      if (error) {
        console.error('Error fetching candidate performance data:', error);
        return [];
      }

      // Transform data for the chart
      const performance = results?.map(result => ({
        year: result.election?.election_year?.toString(),
        voteShare: parseFloat(result.vote_percentage) || 0,
        turnout: parseFloat(result.voter_turnout_percentage) || 0
      })) || [];

      return performance;
    } catch (error) {
      console.error('Candidate performance data fetch failed:', error);
      return [];
    }
  },

  // Get candidates with complete election data
  async getCandidatesWithElectionData(filters = {}) {
    try {
      let query = supabase
        .from('candidates')
        .select(`
          *,
          party:parties(*),
          election_results:election_results(
            *,
            election:elections(*),
            constituency:constituencies(*)
          )
        `)
        .eq('status', 'approved')
        .order('name_en');

      // Apply filters
      if (filters?.party) {
        query = query.eq('party.short_name', filters.party);
      }
      
      if (filters?.searchQuery) {
        query = query.or(`
          name_en.ilike.%${filters.searchQuery}%,
          name_ta.ilike.%${filters.searchQuery}%,
          party.name_en.ilike.%${filters.searchQuery}%,
          party.short_name.ilike.%${filters.searchQuery}%
        `);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching candidates with election data:', error);
        return [];
      }

      // Transform data to match the existing format
      const transformedCandidates = data?.map(candidate => {
        // Calculate elections contested and victories
        const electionResults = candidate.election_results || [];
        const electionsContested = electionResults.length;
        const victories = electionResults.filter(result => result.is_winner).length;
        
        // Get the most recent election year
        const sortedResults = electionResults.sort((a, b) => 
          b.election.election_year - a.election.election_year
        );
        const lastElectionYear = sortedResults[0]?.election?.election_year || new Date().getFullYear();
        
        // Get political debut year (earliest election)
        const politicalDebut = sortedResults.length > 0 
          ? sortedResults[sortedResults.length - 1]?.election?.election_year 
          : lastElectionYear;

        return {
          id: candidate.id,
          name: { 
            en: candidate.name_en, 
            ta: candidate.name_ta 
          },
          party: candidate.party?.short_name || 'Independent',
          partySymbol: candidate.party?.symbol_url || 'https://images.pexels.com/photos/8828786/pexels-photo-8828786.jpeg',
          photo: candidate.photo_url || 'https://images.pexels.com/photos/6077326/pexels-photo-6077326.jpeg',
          age: candidate.age || 0,
          gender: candidate.gender || 'O',
          status: candidate.status === 'approved' ? 'Active' : 'Inactive',
          education: candidate.education_en || 'Not specified',
          profession: candidate.occupation_en || 'Not specified',
          electionsContested: electionsContested,
          victories: victories,
          politicalDebut: politicalDebut,
          lastElectionYear: lastElectionYear,
          currentConstituency: { en: 'Not specified', ta: 'குறிப்பிடப்படவில்லை' },
          biography: {
            en: `${candidate.occupation_en || 'Politician'} representing ${candidate.party?.name_en || 'Independent'}.`,
            ta: `${candidate.occupation_ta || 'அரசியல்வாதி'} ${candidate.party?.name_ta || 'சுயேச்சை'} சார்பில்.`
          }
        };
      }) || [];

      return transformedCandidates;
    } catch (error) {
      console.error('Candidates with election data fetch failed:', error);
      return [];
    }
  },

}
