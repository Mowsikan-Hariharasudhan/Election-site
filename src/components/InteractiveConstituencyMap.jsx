import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { geoPath, geoMercator } from 'd3-geo';

const InteractiveConstituencyMap = () => {
  const svgRef = useRef();
  const [geoData, setGeoData] = useState(null);
  const [selectedYear, setSelectedYear] = useState('2021');
  const [hoveredConstituency, setHoveredConstituency] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [electionResults, setElectionResults] = useState({});

  // Mock election data for different years
  const mockElectionData = {
    '2021': {
      'Ponneri (SC)': {
        winner: 'K. Selvaperunthagai',
        party: 'DMK',
        votes: 98234,
        percentage: 52.3,
        margin: 15678,
        turnout: 78.5
      },
      'Chennai Central': {
        winner: 'Dayanidhi Maran',
        party: 'DMK', 
        votes: 87456,
        percentage: 48.9,
        margin: 12345,
        turnout: 65.2
      }
    },
    '2016': {
      'Ponneri (SC)': {
        winner: 'T. Jayaraman',
        party: 'AIADMK',
        votes: 89123,
        percentage: 49.8,
        margin: 8934,
        turnout: 76.3
      },
      'Chennai Central': {
        winner: 'S. R. Vijayakumar',
        party: 'AIADMK',
        votes: 78234,
        percentage: 45.6,
        margin: 6789,
        turnout: 62.1
      }
    }
  };

  const partyColors = {
    'DMK': '#FF0000',
    'AIADMK': '#228B22', 
    'BJP': '#FF9933',
    'Congress': '#19AAED',
    'Others': '#808080'
  };

  // Load GeoJSON data
  useEffect(() => {
    const loadGeoData = async () => {
      try {
        const response = await fetch('/TAMIL_NADU_ASSEMBLY.geojson');
        const data = await response.json();
        setGeoData(data);
      } catch (error) {
        console.error('Error loading GeoJSON:', error);
      }
    };
    loadGeoData();
  }, []);

  // Update election results when year changes
  useEffect(() => {
    setElectionResults(mockElectionData[selectedYear] || {});
  }, [selectedYear]);

  // D3 map rendering
  useEffect(() => {
    if (!geoData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 800;
    const height = 600;

    // Set up projection
    const projection = geoMercator()
      .fitSize([width, height], geoData);

    const path = geoPath().projection(projection);

    // Create tooltip
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", "tooltip")
      .style("opacity", 0)
      .style("position", "absolute")
      .style("background", "rgba(0, 0, 0, 0.8)")
      .style("color", "white")
      .style("padding", "10px")
      .style("border-radius", "5px")
      .style("pointer-events", "none")
      .style("font-size", "12px")
      .style("z-index", "1000");

    // Draw constituencies
    svg.selectAll("path")
      .data(geoData.features)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("fill", (d) => {
        const constituencyName = d.properties.AC_NAME;
        const result = electionResults[constituencyName];
        return result ? partyColors[result.party] || partyColors['Others'] : '#E5E7EB';
      })
      .attr("stroke", "#FFFFFF")
      .attr("stroke-width", 0.5)
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        const constituencyName = d.properties.AC_NAME;
        const result = electionResults[constituencyName];
        
        setHoveredConstituency({
          name: constituencyName,
          district: d.properties.DIST_NAME,
          ...result
        });
        
        setHoverPosition({
          x: event.pageX,
          y: event.pageY
        });

        d3.select(this)
          .attr("stroke-width", 2)
          .attr("stroke", "#000000");
      })
      .on("mousemove", function(event) {
        setHoverPosition({
          x: event.pageX,
          y: event.pageY
        });
      })
      .on("mouseout", function() {
        setHoveredConstituency(null);
        d3.select(this)
          .attr("stroke-width", 0.5)
          .attr("stroke", "#FFFFFF");
      })
      .on("click", function(event, d) {
        const constituencyName = d.properties.AC_NAME;
        const result = electionResults[constituencyName];
        
        if (result) {
          alert(`Detailed view for ${constituencyName}\nWinner: ${result.winner}\nParty: ${result.party}\nVotes: ${result.votes.toLocaleString()}`);
        }
      });

    return () => {
      d3.select("body").selectAll(".tooltip").remove();
    };
  }, [geoData, electionResults]);

  const availableYears = ['2021', '2016', '2011', '2006'];

  return (
    <div className="w-full h-screen bg-gray-50 relative">
      {/* Header */}
      <div className="bg-white shadow-sm border-b p-4">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900">
            Tamil Nadu Interactive Constituency Map
          </h1>
          
          {/* Year Selector */}
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">
              Election Year:
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 flex justify-center items-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-4">
          <svg
            ref={svgRef}
            width={800}
            height={600}
            className="border border-gray-200 rounded"
          />
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4">
        <h3 className="text-sm font-semibold mb-2">Party Colors</h3>
        <div className="space-y-1">
          {Object.entries(partyColors).map(([party, color]) => (
            <div key={party} className="flex items-center space-x-2">
              <div 
                className="w-4 h-4 rounded"
                style={{ backgroundColor: color }}
              />
              <span className="text-xs">{party}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Hover Tooltip */}
      {hoveredConstituency && (
        <div
          className="absolute bg-black bg-opacity-80 text-white p-3 rounded-lg shadow-lg pointer-events-none z-50"
          style={{
            left: hoverPosition.x + 10,
            top: hoverPosition.y - 10,
            transform: 'translateY(-100%)'
          }}
        >
          <div className="text-sm font-semibold">{hoveredConstituency.name}</div>
          <div className="text-xs text-gray-300 mb-2">{hoveredConstituency.district}</div>
          
          {hoveredConstituency.winner ? (
            <div className="space-y-1">
              <div className="text-xs">
                <span className="font-medium">Winner:</span> {hoveredConstituency.winner}
              </div>
              <div className="text-xs">
                <span className="font-medium">Party:</span> {hoveredConstituency.party}
              </div>
              <div className="text-xs">
                <span className="font-medium">Votes:</span> {hoveredConstituency.votes?.toLocaleString()}
              </div>
              <div className="text-xs">
                <span className="font-medium">Vote %:</span> {hoveredConstituency.percentage}%
              </div>
              <div className="text-xs">
                <span className="font-medium">Margin:</span> {hoveredConstituency.margin?.toLocaleString()}
              </div>
              <div className="text-xs">
                <span className="font-medium">Turnout:</span> {hoveredConstituency.turnout}%
              </div>
            </div>
          ) : (
            <div className="text-xs text-gray-400">
              No data available for {selectedYear}
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="absolute top-20 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
        <h3 className="text-sm font-semibold mb-2">How to Use</h3>
        <ul className="text-xs space-y-1 text-gray-600">
          <li>• Hover over constituencies to see election results</li>
          <li>• Click for detailed information</li>
          <li>• Change year to see different election data</li>
          <li>• Colors represent winning parties</li>
        </ul>
      </div>
    </div>
  );
};

export default InteractiveConstituencyMap;