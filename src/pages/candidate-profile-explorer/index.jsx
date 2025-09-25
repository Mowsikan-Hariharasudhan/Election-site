import React, { useState, useEffect, useMemo } from 'react';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import SearchFilters from './components/SearchFilters';
import CandidateCard from './components/CandidateCard';
import CandidateListView from './components/CandidateListView';
import CandidateModal from './components/CandidateModal';
import SortingControls from './components/SortingControls';

import { electionService } from '../../services/electionService';

const CandidateProfileExplorer = () => {
  const [language, setLanguage] = useState('en');
  const [filters, setFilters] = useState({
    search: '',
    party: '',
    gender: '',
    status: '',
    year: '',
    education: '',
    minAge: '',
    maxAge: '',
    minElections: '',
    minVictories: ''
  });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  // Load language preference
  useEffect(() => {
    const savedLanguage = localStorage.getItem('selectedLanguage') || 'en';
    setLanguage(savedLanguage);
  }, []);

  // Fetch candidates data (temporarily disable real-time to fix display issue)
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch candidates from Supabase
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setLoading(true);
        setError('');
        const searchFilters = {
          searchQuery: filters.search,
          party: filters.party
        };
        const data = await electionService.getCandidates(searchFilters);
        setCandidates(data || []);
      } catch (err) {
        console.error('Failed to fetch candidates:', err);
        setError('Failed to load candidates. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, [filters.search, filters.party]);

  // Transform Supabase candidates to component format
  const transformedCandidates = useMemo(() => {
    if (!candidates || !Array.isArray(candidates)) return [];
    return candidates.map(candidate => ({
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
      electionsContested: 1, // Default - would need election_results data for accurate count
      victories: 0, // Default - would need election_results data for accurate count
      politicalDebut: 2021, // Default
      lastElectionYear: 2021, // Default
      currentConstituency: { en: 'Not specified', ta: 'குறிப்பிடப்படவில்லை' },
      biography: {
        en: `${candidate.occupation_en || 'Politician'} representing ${candidate.party?.name_en || 'Independent'}.`,
        ta: `${candidate.occupation_ta || 'அரசியல்வாதி'} ${candidate.party?.name_ta || 'சுயேச்சை'} சார்பில்.`
      }
    }));
  }, [candidates]);

  // Filter and sort candidates
  const filteredAndSortedCandidates = useMemo(() => {
    let filtered = transformedCandidates?.filter(candidate => {
      const matchesSearch = !filters?.search || 
        candidate?.name?.en?.toLowerCase()?.includes(filters?.search?.toLowerCase()) ||
        candidate?.name?.ta?.includes(filters?.search) ||
        candidate?.party?.toLowerCase()?.includes(filters?.search?.toLowerCase()) ||
        candidate?.currentConstituency?.en?.toLowerCase()?.includes(filters?.search?.toLowerCase()) ||
        candidate?.currentConstituency?.ta?.includes(filters?.search);

      const matchesParty = !filters?.party || candidate?.party === filters?.party;
      const matchesGender = !filters?.gender || candidate?.gender === filters?.gender;
      const matchesStatus = !filters?.status || candidate?.status === filters?.status;
      const matchesYear = !filters?.year || candidate?.lastElectionYear?.toString() === filters?.year;
      const matchesEducation = !filters?.education || candidate?.education === filters?.education;

      const matchesAge = (!filters?.minAge || candidate?.age >= parseInt(filters?.minAge)) &&
                        (!filters?.maxAge || candidate?.age <= parseInt(filters?.maxAge));

      const matchesElections = (!filters?.minElections || candidate?.electionsContested >= parseInt(filters?.minElections));
      const matchesVictories = (!filters?.minVictories || candidate?.victories >= parseInt(filters?.minVictories));

      return matchesSearch && matchesParty && matchesGender && matchesStatus && 
             matchesYear && matchesEducation && matchesAge && matchesElections && matchesVictories;
    });

    // Sort candidates
    filtered?.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case 'party':
          aValue = a?.party;
          bValue = b?.party;
          break;
        case 'age':
          aValue = a?.age;
          bValue = b?.age;
          break;
        case 'electionsContested':
          aValue = a?.electionsContested;
          bValue = b?.electionsContested;
          break;
        case 'victories':
          aValue = a?.victories;
          bValue = b?.victories;
          break;
        case 'successRate':
          aValue = a?.electionsContested > 0 ? (a?.victories / a?.electionsContested) * 100 : 0;
          bValue = b?.electionsContested > 0 ? (b?.victories / b?.electionsContested) * 100 : 0;
          break;
        case 'lastElectionYear':
          aValue = a?.lastElectionYear;
          bValue = b?.lastElectionYear;
          break;
        default:
          aValue = a?.name?.[language]?.toLowerCase();
          bValue = b?.name?.[language]?.toLowerCase();
      }

      if (typeof aValue === 'string') {
        return sortOrder === 'asc' ? aValue?.localeCompare(bValue) : bValue?.localeCompare(aValue);
      } else {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }
    });

    return filtered;
  }, [transformedCandidates, filters, sortBy, sortOrder, language]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedCandidates?.length / itemsPerPage);
  const paginatedCandidates = filteredAndSortedCandidates?.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      party: '',
      gender: '',
      status: '',
      year: '',
      education: '',
      minAge: '',
      maxAge: '',
      minElections: '',
      minVictories: ''
    });
    setCurrentPage(1);
  };

  const handleSortChange = (newSortBy, newSortOrder) => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
  };

  const handleCandidateClick = (candidate) => {
    setSelectedCandidate(candidate);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCandidate(null);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Icon name="AlertCircle" className="mx-auto mb-4 text-red-500" size={48} />
            <p className="text-lg text-red-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
            {language === 'ta' ? 'வேட்பாளர் விவரங்கள்' : 'Candidate Profiles'}
          </h1>
          <p className="text-muted-foreground">
            {language === 'ta' 
              ? 'தேர்தல் வேட்பாளர்களின் முழுமையான தகவல்கள்' 
              : 'Comprehensive information about election candidates'
            }
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-card rounded-lg shadow-subtle p-6 mb-6">
          <SearchFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
            language={language}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <Icon name="AlertCircle" size={18} className="text-destructive" />
              <div>
                <h3 className="font-medium text-destructive">
                  {language === 'ta' ? 'பிழை நிகழ்ந்துள்ளது' : 'Error occurred'}
                </h3>
                <p className="text-sm text-destructive/80 mt-1">
                  {typeof error === 'string' ? error : (
                    language === 'ta' 
                      ? 'வேட்பாளர் தரவுகளை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
                      : 'Failed to load candidate data. Please try again.'
                  )}
                </p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => window.location.reload()} 
                  className="mt-2"
                >
                  <Icon name="RefreshCw" size={14} className="mr-1" />
                  {language === 'ta' ? 'மீண்டும் முயற்சிக்கவும்' : 'Retry'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Results Summary and Controls */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <p className="text-sm text-muted-foreground">
              {loading ? (
                language === 'ta' ? 'தகவல்கள் ஏற்றப்படுகின்றன...' : 'Loading candidates...'
              ) : (
                `${filteredAndSortedCandidates?.length || 0} ${
                  language === 'ta' ? 'வேட்பாளர்கள் கிடைத்துள்ளனர்' : 'candidates found'
                }`
              )}
            </p>
            
            {/* View Mode Toggle */}
            <div className="flex bg-muted rounded-md p-1">
              <button
                onClick={() => handleViewModeChange('grid')}
                className={`p-2 rounded-sm transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-background shadow-sm' 
                    : 'hover:bg-background/50'
                }`}
              >
                <Icon name="Grid3x3" size={16} />
              </button>
              <button
                onClick={() => handleViewModeChange('list')}
                className={`p-2 rounded-sm transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-background shadow-sm' 
                    : 'hover:bg-background/50'
                }`}
              >
                <Icon name="List" size={16} />
              </button>
            </div>
          </div>

          <SortingControls
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSortChange={handleSortChange}
            language={language}
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="bg-card rounded-lg p-6 animate-pulse">
                <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4"></div>
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded mb-1"></div>
                <div className="h-3 bg-muted rounded w-3/4"></div>
              </div>
            ))}
          </div>
        )}

        {/* Candidates Display */}
        {!loading && (
          <>
            {viewMode === 'grid' ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginatedCandidates?.map(candidate => (
                  <CandidateCard
                    key={candidate.id}
                    candidate={candidate}
                    onClick={() => handleCandidateClick(candidate)}
                    language={language}
                  />
                ))}
              </div>
            ) : (
              <CandidateListView
                candidates={paginatedCandidates}
                onCandidateClick={handleCandidateClick}
                language={language}
              />
            )}

            {/* Empty State */}
            {filteredAndSortedCandidates?.length === 0 && (
              <div className="text-center py-12">
                <Icon name="UserX" className="mx-auto mb-4 text-muted-foreground" size={48} />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  {language === 'ta' ? 'வேட்பாளர்கள் இல்லை' : 'No candidates found'}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {language === 'ta' 
                    ? 'உங்கள் தேடல் அளவுகோல்களை மாற்றி மீண்டும் முயற்சிக்கவும்' 
                    : 'Try adjusting your search criteria'
                  }
                </p>
                <Button onClick={handleClearFilters} variant="outline">
                  {language === 'ta' ? 'வடிகட்டிகளை அழிக்கவும்' : 'Clear Filters'}
                </Button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <Icon name="ChevronLeft" size={16} />
                </Button>
                
                {[...Array(totalPages)].map((_, index) => {
                  const page = index + 1;
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 2 && page <= currentPage + 2)
                  ) {
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Button>
                    );
                  } else if (page === currentPage - 3 || page === currentPage + 3) {
                    return <span key={page} className="text-muted-foreground">...</span>;
                  }
                  return null;
                })}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <Icon name="ChevronRight" size={16} />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Candidate Modal */}
      {isModalOpen && selectedCandidate && (
        <CandidateModal
          candidate={selectedCandidate}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          language={language}
        />
      )}
    </div>
  );
};

export default CandidateProfileExplorer;
