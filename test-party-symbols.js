// Test script to verify party symbol functionality
import { electionService } from './src/services/electionService.js';

async function testPartySymbols() {
  console.log('🧪 Testing Party Symbol Functionality...\n');
  
  // Test common party names
  const testParties = ['DMK', 'AIADMK', 'INC', 'BJP', 'CPI', 'CPIM'];
  
  for (const party of testParties) {
    console.log(`\n🔍 Testing party: ${party}`);
    try {
      const symbolUrl = await electionService.getPartySymbolUrl(party);
      console.log(`✅ Symbol URL for ${party}: ${symbolUrl}`);
    } catch (error) {
      console.error(`❌ Error for ${party}:`, error);
    }
  }
  
  console.log('\n🔍 Testing elections with results...');
  try {
    const elections = await electionService.getElectionsWithResults();
    console.log(`✅ Found ${elections.length} elections`);
    
    elections.slice(0, 3).forEach(election => {
      console.log(`📊 ${election.year}: ${election.winningParty} - Symbol: ${election.partySymbol || 'No symbol'}`);
    });
  } catch (error) {
    console.error('❌ Error fetching elections:', error);
  }
}

// Run the test
testPartySymbols().catch(console.error);