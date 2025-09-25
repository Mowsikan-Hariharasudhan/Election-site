import React, { useState, useEffect } from 'react';
import { electionService } from '../services/electionService';

const PartySymbolTest = () => {
  const [partyData, setPartyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [symbolTests, setSymbolTests] = useState({});

  useEffect(() => {
    const testPartySymbols = async () => {
      console.log('🧪 Starting party symbol tests...');
      
      try {
        // First, get all parties from database
        const parties = await electionService.getParties();
        console.log('🎯 Parties from database:', parties);
        setPartyData(parties || []);

        // Test symbol lookup for common parties
        const testParties = ['DMK', 'AIADMK', 'INC', 'BJP'];
        const symbolResults = {};
        
        for (const party of testParties) {
          try {
            const symbolUrl = await electionService.getPartySymbolUrl(party);
            symbolResults[party] = symbolUrl;
            console.log(`✅ ${party} symbol: ${symbolUrl}`);
          } catch (error) {
            console.error(`❌ Error for ${party}:`, error);
            symbolResults[party] = `Error: ${error.message}`;
          }
        }
        
        setSymbolTests(symbolResults);
      } catch (error) {
        console.error('❌ Test failed:', error);
      } finally {
        setLoading(false);
      }
    };

    testPartySymbols();
  }, []);

  if (loading) {
    return <div className="p-4">🔄 Testing party symbols...</div>;
  }

  return (
    <div className="p-6 bg-card rounded-lg border">
      <h2 className="text-2xl font-bold mb-4">🧪 Party Symbol Test Results</h2>
      
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">📊 Parties in Database ({partyData.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {partyData.slice(0, 10).map((party, index) => (
            <div key={index} className="p-2 bg-muted rounded">
              <div className="font-medium">{party.short_name || 'No short name'}</div>
              <div className="text-sm text-muted-foreground">{party.name_en || 'No English name'}</div>
              <div className="text-xs text-blue-600">{party.symbol_url || 'No symbol_url'}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-2">🔍 Symbol URL Tests</h3>
        <div className="space-y-2">
          {Object.entries(symbolTests).map(([party, result]) => (
            <div key={party} className="flex items-center justify-between p-2 bg-muted rounded">
              <span className="font-medium">{party}</span>
              <span className="text-sm text-muted-foreground break-all max-w-md">
                {result.startsWith('Error:') ? (
                  <span className="text-red-500">{result}</span>
                ) : (
                  <span className="text-green-600">{result}</span>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PartySymbolTest;