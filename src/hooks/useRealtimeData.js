import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { electionService } from '../services/electionService';

/**
 * Custom hook for managing real-time data updates
 * Provides automatic data fetching and real-time subscriptions
 */
export const useRealtimeData = (
  tableName, 
  fetchFunction, 
  subscribeFunction, 
  initialParams = {},
  options = {}
) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const subscriptionRef = useRef(null);
  const mountedRef = useRef(true);
  const isInitializedRef = useRef(false);
  
  // Store latest parameters and functions in refs to avoid dependency changes
  const paramsRef = useRef(initialParams);
  const fetchFunctionRef = useRef(fetchFunction);
  const subscribeFunctionRef = useRef(subscribeFunction);
  const optionsRef = useRef(options);
  
  // Update refs when values change
  paramsRef.current = initialParams;
  fetchFunctionRef.current = fetchFunction;
  subscribeFunctionRef.current = subscribeFunction;
  optionsRef.current = options;
  
  const {
    autoRefresh = true,
    refreshInterval = 30000, // 30 seconds default
    enableRealtime = true,
    onUpdate = null,
    onError = null
  } = options;

  // Fetch data function (stable across re-renders)
  const fetchData = useCallback(async (params) => {
    try {
      if (!mountedRef.current) return;
      
      const currentParams = params || paramsRef.current;
      setLoading(true);
      setError(null);
      
      console.log(`📊 Fetching ${tableName} data...`);
      const result = await fetchFunctionRef.current(currentParams);
      
      if (mountedRef.current) {
        setData(result);
        setLastUpdated(new Date());
        console.log(`✅ ${tableName} data loaded:`, result?.length || 'N/A', 'items');
      }
    } catch (err) {
      console.error(`❌ Failed to fetch ${tableName} data:`, err);
      if (mountedRef.current) {
        setError(err.message || 'Failed to fetch data');
        if (onError) onError(err);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [tableName, onError]);

  // Handle real-time updates
  const handleRealtimeUpdate = useCallback((payload) => {
    if (!mountedRef.current) return;
    
    console.log(`🔔 Real-time update for ${tableName}:`, payload);
    
    const { eventType, new: newRecord, old: oldRecord } = payload;
    
    setData(currentData => {
      if (!currentData) return currentData;
      
      let updatedData = Array.isArray(currentData) ? [...currentData] : currentData;
      
      switch (eventType) {
        case 'INSERT':
          if (Array.isArray(updatedData)) {
            updatedData = [newRecord, ...updatedData];
          } else {
            // For single record data, refresh entirely
            return currentData; // Don't trigger infinite loop
          }
          break;
          
        case 'UPDATE':
          if (Array.isArray(updatedData)) {
            const index = updatedData.findIndex(item => item.id === newRecord.id);
            if (index !== -1) {
              updatedData[index] = newRecord;
            }
          } else {
            if (updatedData.id === newRecord.id) {
              updatedData = newRecord;
            }
          }
          break;
          
        case 'DELETE':
          if (Array.isArray(updatedData)) {
            updatedData = updatedData.filter(item => item.id !== oldRecord.id);
          } else {
            if (updatedData.id === oldRecord.id) {
              updatedData = null;
            }
          }
          break;
          
        default:
          console.warn(`Unknown real-time event: ${eventType}`);
      }
      
      setLastUpdated(new Date());
      if (onUpdate) onUpdate(updatedData, payload);
      
      return updatedData;
    });
  }, [tableName, onUpdate]);

  // Setup real-time subscription (only once)
  useEffect(() => {
    if (enableRealtime && subscribeFunctionRef.current && !subscriptionRef.current) {
      console.log(`🔔 Setting up real-time subscription for ${tableName}...`);
      subscriptionRef.current = subscribeFunctionRef.current(handleRealtimeUpdate, paramsRef.current);
    }

    return () => {
      if (subscriptionRef.current) {
        console.log(`🔕 Cleaning up real-time subscription for ${tableName}`);
        electionService.unsubscribeFromRealtime(subscriptionRef.current);
        subscriptionRef.current = null;
      }
    };
  }, [enableRealtime, tableName, handleRealtimeUpdate]);

  // Auto-refresh setup
  useEffect(() => {
    if (!autoRefresh || refreshInterval <= 0) return;

    const interval = setInterval(() => {
      if (!enableRealtime) {
        console.log(`🔄 Auto-refreshing ${tableName} data...`);
        fetchData();
      }
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, enableRealtime, fetchData, tableName]);

  // Initial data fetch (only once)
  useEffect(() => {
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      fetchData();
    }
  }, [fetchData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Manual refresh function
  const refresh = useCallback((params) => {
    return fetchData(params);
  }, [fetchData]);

  // Connection status
  const isConnected = subscriptionRef.current !== null;
  const subscriptionCount = electionService.getActiveRealtimeSubscriptions();

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
    isConnected,
    subscriptionCount,
    // Utility functions
    isEmpty: !loading && (!data || (Array.isArray(data) && data.length === 0)),
    hasError: !!error,
    isStale: lastUpdated && (new Date() - lastUpdated) > refreshInterval
  };
};

/**
 * Specialized hooks for different data types
 */

// Hook for election results with real-time updates
export const useRealtimeElectionResults = (filters = {}, options = {}) => {
  return useRealtimeData(
    'election_results',
    (params) => electionService.getElectionResults(params),
    (callback) => electionService.subscribeToElectionResults(callback, filters.electionId),
    filters,
    { refreshInterval: 15000, ...options } // More frequent updates for election results
  );
};

// Hook for candidates with real-time updates
export const useRealtimeCandidates = (filters = {}, options = {}) => {
  return useRealtimeData(
    'candidates',
    (params) => electionService.getCandidates(params),
    (callback) => electionService.subscribeToCandidates(callback, filters),
    filters,
    { refreshInterval: 60000, ...options }
  );
};

// Hook for parties with real-time updates
export const useRealtimeParties = (filters = {}, options = {}) => {
  return useRealtimeData(
    'parties',
    (params) => electionService.getParties(params),
    (callback) => electionService.subscribeToParties(callback, filters),
    filters,
    { refreshInterval: 120000, ...options } // Parties change less frequently
  );
};

// Hook for party performance analytics
export const useRealtimePartyPerformance = (partyId, filters = {}, options = {}) => {
  return useRealtimeData(
    `party_performance_${partyId}`,
    () => electionService.getPartyPerformanceMetrics(partyId, filters),
    (callback) => electionService.subscribeToPartyPerformance(partyId, callback),
    { partyId, ...filters },
    { refreshInterval: 60000, ...options }
  );
};

// Hook for party comparison
export const useRealtimePartyComparison = (partyIds, filters = {}, options = {}) => {
  return useRealtimeData(
    'party_comparison',
    (params) => {
      // Extract partyIds from params and call compareParties with proper parameters
      console.log('🔍 useRealtimePartyComparison fetchFunction called with params:', JSON.stringify(params));
      return electionService.compareParties(partyIds, filters);
    },
    null, // No direct subscription for comparisons, will refresh periodically
    { partyIds: partyIds.join(','), ...filters },
    { refreshInterval: 90000, enableRealtime: false, ...options }
  );
};

// Hook for constituencies with real-time updates
export const useRealtimeConstituencies = (filters = {}, options = {}) => {
  return useRealtimeData(
    'constituencies',
    (params) => electionService.getConstituencies(params),
    (callback) => electionService.subscribeToConstituencies(callback, filters),
    filters,
    { refreshInterval: 300000, ...options } // Constituencies change very rarely
  );
};

// Hook for user bookmarks with real-time updates
export const useRealtimeUserBookmarks = (userId, options = {}) => {
  return useRealtimeData(
    'candidate_bookmarks',
    () => electionService.getCandidateBookmarks(userId),
    (callback) => electionService.subscribeToUserBookmarks(callback, userId),
    { userId },
    { refreshInterval: 60000, ...options }
  );
};

// Hook for election statistics
export const useRealtimeElectionStats = (electionYear, options = {}) => {
  return useRealtimeData(
    'election_statistics',
    () => electionService.getElectionStatistics(electionYear),
    null, // No direct subscription for statistics, will refresh periodically
    { electionYear },
    { refreshInterval: 30000, enableRealtime: false, ...options }
  );
};