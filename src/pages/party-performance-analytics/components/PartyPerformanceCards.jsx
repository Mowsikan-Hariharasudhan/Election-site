import React, { useState, useEffect, useRef } from "react";
import Icon from "../../../components/AppIcon";
import PartySymbol from "../../../components/PartySymbol";
import { useLanguage } from "../../../contexts/LanguageContext";
import { electionService } from "../../../services/electionService";
import PartyHoverModal from "./PartyHoverModal";

// Audio context enabler for the entire page
const enableAudioContext = (() => {
  let isEnabled = false;
  
  return () => {
    if (isEnabled) return;
    
    const enableAudio = () => {
      // Create a silent audio element and play it to unlock audio context
      const silentAudio = new Audio();
      silentAudio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmEcADOS2e/SfTECONJH8d3N+j+f'  // base64 encoded silence
      silentAudio.volume = 0.01;
      silentAudio.play().catch(() => {}); // Ignore errors
      
      isEnabled = true;
      console.log('Audio context enabled for autoplay');
      
      // Remove listeners after first interaction
      document.removeEventListener('click', enableAudio);
      document.removeEventListener('touchstart', enableAudio);
      document.removeEventListener('keydown', enableAudio);
    };

    // Listen for any user interaction
    document.addEventListener('click', enableAudio, { once: true });
    document.addEventListener('touchstart', enableAudio, { once: true });
    document.addEventListener('keydown', enableAudio, { once: true });
  };
})();

// Define the component as a function declaration
function PartyPerformanceCards({ selectedParties }) {
  const { language } = useLanguage();
  const [parties, setParties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [partyMetrics, setPartyMetrics] = useState({});
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [hoveredParty, setHoveredParty] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalPosition, setModalPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(null);

  const hoverTimeoutRef = useRef(null);
  const currentHoverRef = useRef(null);
  const cardRefs = useRef({});

  // Fetch parties
  useEffect(() => {
    // Enable audio context on component mount
    enableAudioContext();
    
    const fetchParties = async () => {
      try {
        setLoading(true);
        setError("");
        const partiesData = await electionService.getParties();
        setParties(partiesData || []);
      } catch (err) {
        console.error("Failed to fetch parties:", err);
        setError(
          language === "en"
            ? "Failed to load parties data. Please try again."
            : "கட்சி தரவை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchParties();
  }, [language]);

  // Fetch performance metrics for selected parties
  useEffect(() => {
    if (!parties?.length || !selectedParties?.length) return;
    setMetricsLoading(true);

    const loadMetrics = async () => {
      try {
        const results = await Promise.all(
          selectedParties.map(async (shortName) => {
            const partyData = parties.find((p) => p.short_name === shortName);
            const metrics = partyData
              ? await electionService.getPartyPerformanceMetrics(partyData.id)
              : null;
            return [shortName, metrics];
          })
        );
        setPartyMetrics(Object.fromEntries(results));
      } catch (err) {
        console.error("Failed to load metrics:", err);
      } finally {
        setMetricsLoading(false);
      }
    };

    loadMetrics();
  }, [parties, selectedParties]);

  // Helpers
  const getPartyColor = (party) => {
    const partyData = parties.find((p) => p.short_name === party);
    if (partyData?.primary_color) return partyData.primary_color;

    return (
      {
        DMK: "#DC2626",
        AIADMK: "#16A34A",
        INC: "#2563EB",
        BJP: "#EA580C",
        PMK: "#CA8A04",
      }[party] || "#6B7280"
    );
  };

  const getPartyData = (party) => {
    return parties.find((p) => p.short_name === party);
  };

  // Hover logic - now just shows button instead of opening modal
  const handleCardHover = (party, event) => {
    setIsHovering(party);
    currentHoverRef.current = party;
    
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
  };

  const handleCardLeave = () => {
    setTimeout(() => {
      setIsHovering(null);
      currentHoverRef.current = null;
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }
    }, 80);
  };

  // New function to handle "See more details" button click with smart positioning
  const handleSeeMoreDetails = (party, event) => {
    event.stopPropagation(); // Prevent card click event
    const rect = cardRefs.current[party]?.getBoundingClientRect();
    if (rect) {
      const modalWidth = 700; // Current modal width
      const modalHeight = 500; // Approximate modal height
      const padding = 20; // Padding from screen edges
      
      let x, y;
      
      // Smart horizontal positioning
      const spaceOnRight = window.innerWidth - rect.right;
      const spaceOnLeft = rect.left;
      
      if (spaceOnRight >= modalWidth + padding) {
        // Enough space on the right
        x = rect.right + 15;
      } else if (spaceOnLeft >= modalWidth + padding) {
        // Not enough space on right, try left
        x = rect.left - modalWidth - 15;
      } else {
        // Not enough space on either side, center on screen
        x = (window.innerWidth - modalWidth) / 2;
      }
      
      // Smart vertical positioning
      const spaceBelow = window.innerHeight - rect.top;
      const spaceAbove = rect.top;
      
      if (spaceBelow >= modalHeight + padding) {
        // Enough space below
        y = Math.max(rect.top, padding);
      } else if (spaceAbove >= modalHeight + padding) {
        // Not enough space below, try above
        y = Math.max(rect.bottom - modalHeight, padding);
      } else {
        // Not enough space above or below, center vertically
        y = (window.innerHeight - modalHeight) / 2;
      }
      
      // Ensure modal doesn't go off-screen
      x = Math.max(padding, Math.min(x, window.innerWidth - modalWidth - padding));
      y = Math.max(padding, Math.min(y, window.innerHeight - modalHeight - padding));
      
      setModalPosition({ x, y });
      setHoveredParty(party);
      setModalVisible(true);
    }
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setHoveredParty(null);
    setIsHovering(null);
    currentHoverRef.current = null;
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  // Handle window resize and scroll to reposition modal if needed
  useEffect(() => {
    const repositionModal = () => {
      if (modalVisible && hoveredParty) {
        // Recalculate position on resize/scroll
        const rect = cardRefs.current[hoveredParty]?.getBoundingClientRect();
        if (rect) {
          const modalWidth = 700;
          const modalHeight = 500;
          const padding = 20;
          
          let x, y;
          
          // Smart horizontal positioning
          const spaceOnRight = window.innerWidth - rect.right;
          const spaceOnLeft = rect.left;
          
          if (spaceOnRight >= modalWidth + padding) {
            x = rect.right + 15;
          } else if (spaceOnLeft >= modalWidth + padding) {
            x = rect.left - modalWidth - 15;
          } else {
            x = (window.innerWidth - modalWidth) / 2;
          }
          
          // Smart vertical positioning
          const spaceBelow = window.innerHeight - rect.top;
          const spaceAbove = rect.top;
          
          if (spaceBelow >= modalHeight + padding) {
            y = Math.max(rect.top, padding);
          } else if (spaceAbove >= modalHeight + padding) {
            y = Math.max(rect.bottom - modalHeight, padding);
          } else {
            y = (window.innerHeight - modalHeight) / 2;
          }
          
          // Ensure modal doesn't go off-screen
          x = Math.max(padding, Math.min(x, window.innerWidth - modalWidth - padding));
          y = Math.max(padding, Math.min(y, window.innerHeight - modalHeight - padding));
          
          setModalPosition({ x, y });
        }
      }
    };

    const handleResize = repositionModal;
    const handleScroll = repositionModal;

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [modalVisible, hoveredParty]);

  // States: loading, error, no parties, metrics loading
  if (loading) {
    return (
      <div className="bg-card rounded-lg border border-border p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">
          {language === "en"
            ? "Loading party data..."
            : "கட்சி தரவை ஏற்றுகிறது..."}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-card rounded-lg border border-border p-8 text-center">
        <Icon
          name="AlertCircle"
          size={48}
          className="text-destructive mx-auto mb-4"
        />
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  if (!selectedParties?.length) {
    return (
      <div className="bg-card rounded-lg border border-border p-8 text-center">
        <Icon
          name="Users"
          size={48}
          className="text-muted-foreground mx-auto mb-4"
        />
        <p className="text-muted-foreground">
          {language === "en"
            ? "Select parties to view detailed performance metrics"
            : "விரிவான செயல்திறன் அளவீடுகளைப் பார்க்க கட்சிகளைத் தேர்ந்தெடுக்கவும்"}
        </p>
      </div>
    );
  }

  if (metricsLoading) {
    return (
      <div className="bg-card rounded-lg border border-border p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">
          {language === "en"
            ? "Loading performance metrics..."
            : "செயல்திறன் அளவீடுகள் ஏற்றப்படுகிறது..."}
        </p>
      </div>
    );
  }

  // Main render
  return (
    <div className="space-y-6">
      {selectedParties.map((party) => {
        const partyData = parties.find((p) => p.short_name === party);
        const metrics = partyMetrics[party] || {};

        if (!partyData || !metrics) return null;

        return (
          <div
            key={party}
            ref={(el) => (cardRefs.current[party] = el)}
            className={`bg-card rounded-lg border p-6 m-2 transition-all duration-300 transform group relative ${
              isHovering === party
                ? "border-primary shadow-lg scale-[1.02] bg-primary/5"
                : "border-border hover:shadow-lg hover:border-primary/30 hover:scale-[1.02]"
            }`}
            onPointerEnter={(e) => handleCardHover(party, e)}
            onPointerLeave={handleCardLeave}
            onMouseEnter={(e) => handleCardHover(party, e)}
            onMouseLeave={handleCardLeave}
            onTouchStart={(e) => handleCardHover(party, e)}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center transition-transform duration-300 hover:scale-110"
                  style={{ backgroundColor: getPartyColor(party) }}
                >
                  <PartySymbol 
                    party={getPartyData(party)} 
                    size={20} 
                    fallbackColor="white"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {language === "en"
                      ? partyData?.name_en || party
                      : partyData?.name_ta || party}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {language === "en"
                      ? `Founded: ${partyData?.founded_year || "N/A"}`
                      : `நிறுவப்பட்டது: ${partyData?.founded_year || "N/A"}`}{" "}
                    •{" "}
                    {partyData?.symbol_description ||
                      (language === "en"
                        ? "Symbol: N/A"
                        : "சின்னம்: கிடைக்கவில்லை")}
                  </p>
                </div>
              </div>
              
              {/* See More Details Button - appears on hover */}
              <div className={`transition-all duration-300 ${
                isHovering === party
                  ? "opacity-100 transform translate-x-0"
                  : "opacity-0 transform translate-x-4"
              }`}>
                <button
                  onClick={(e) => handleSeeMoreDetails(party, e)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                    isHovering === party
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
                      : "bg-muted text-muted-foreground"
                  }`}
                  style={{
                    backgroundColor: isHovering === party ? getPartyColor(party) : undefined,
                    color: isHovering === party ? 'white' : undefined
                  }}
                >
                  <Icon name="Eye" size={16} />
                  <span>
                    {language === "en" ? "See Details" : "விவரங்கள் பார்க்க"}
                  </span>
                </button>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-muted rounded-lg p-4">
                <span className="text-sm font-medium text-muted-foreground">
                  {language === "en" ? "Total Contests" : "மொத்த போட்டிகள்"}
                </span>
                <p className="text-2xl font-bold text-foreground">
                  {metrics.totalContests ?? 0}
                </p>
              </div>
              <div className="bg-muted rounded-lg p-4">
                <span className="text-sm font-medium text-muted-foreground">
                  {language === "en" ? "Total Wins" : "மொத்த வெற்றிகள்"}
                </span>
                <p className="text-2xl font-bold text-foreground">
                  {metrics.totalWins ?? 0}
                </p>
              </div>
              <div className="bg-muted rounded-lg p-4">
                <span className="text-sm font-medium text-muted-foreground">
                  {language === "en" ? "Total Votes" : "மொத்த வாக்குகள்"}
                </span>
                <p className="text-2xl font-bold text-foreground">
                  {metrics.totalVotes ?? 0}
                </p>
              </div>
              <div className="bg-muted rounded-lg p-4">
                <span className="text-sm font-medium text-muted-foreground">
                  {language === "en" ? "Win %" : "வெற்றி விகிதம்"}
                </span>
                <p className="text-2xl font-bold text-foreground">
                  {metrics.winPercentage != null
                    ? metrics.winPercentage.toFixed(1)
                    : 0}
                  %
                </p>
              </div>
            </div>

            {/* Highlights */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Icon
                    name="TrendingUp"
                    size={16}
                    className="text-green-600"
                  />
                  <span className="text-sm font-medium text-green-800">
                    {language === "en"
                      ? "Best Performance"
                      : "சிறந்த செயல்திறன்"}
                  </span>
                </div>
                <p className="text-sm text-green-700">
                  <span className="font-semibold">
                    {metrics.bestPerformance?.year ?? "N/A"}
                  </span>{" "}
                  -{" "}
                  {language === "en"
                    ? `${metrics.bestPerformance?.wins ?? 0} wins (${
                        metrics.bestPerformance?.votes ?? 0
                      } votes)`
                    : `${metrics.bestPerformance?.wins ?? 0} வெற்றி (${
                        metrics.bestPerformance?.votes ?? 0
                      } வாக்குகள்)`}
                </p>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Icon
                    name="TrendingDown"
                    size={16}
                    className="text-red-600"
                  />
                  <span className="text-sm font-medium text-red-800">
                    {language === "en"
                      ? "Worst Performance"
                      : "மோசமான செயல்திறன்"}
                  </span>
                </div>
                <p className="text-sm text-red-700">
                  <span className="font-semibold">
                    {metrics.worstPerformance?.year ?? "N/A"}
                  </span>{" "}
                  -{" "}
                  {language === "en"
                    ? `${metrics.worstPerformance?.wins ?? 0} wins (${
                        metrics.worstPerformance?.votes ?? 0
                      } votes)`
                    : `${metrics.worstPerformance?.wins ?? 0} வெற்றி (${
                        metrics.worstPerformance?.votes ?? 0
                      } வாக்குகள்)`}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {/* Hover Modal */}
      {hoveredParty && (
        <PartyHoverModal
          party={hoveredParty}
          partyData={parties.find((p) => p.short_name === hoveredParty)}
          metrics={partyMetrics[hoveredParty]}
          isVisible={modalVisible}
          onClose={handleModalClose}
          position={modalPosition}
        />
      )}
    </div>
  );
}

// Export using function declaration syntax
export default PartyPerformanceCards;