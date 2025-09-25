# SVG Map Integration Guide

## Overview
This guide explains how to integrate SVG maps into your Tamil Nadu election site.

## Components Created

### 1. SVGConstituencyMap.jsx
- Basic SVG map component with sample constituencies
- Interactive hover and click functionality
- Party color coding
- Election year selector

### 2. ActualSVGMap.jsx
- Loads actual SVG files from public folder
- Processes SVG content to add interactivity
- Handles real SVG path elements

### 3. SVGMapDemo.jsx
- Page component to showcase SVG maps
- Includes proper SEO meta tags

## Routes Added
- `/svg-map-demo` - Displays the SVG map demo

## How to Use Your Actual SVG Map

### Step 1: Prepare Your SVG File
1. Place your SVG file in the `public` folder (e.g., `public/tn-map.svg`)
2. Ensure each constituency path has a `data-constituency` attribute:
```xml
<path d="..." data-constituency="Chennai Central" />
<path d="..." data-constituency="Ponneri" />
```

### Step 2: Update Election Data
In your SVG component, update the `mockElectionData` object:
```javascript
const mockElectionData = {
  '2021': {
    'Chennai Central': { 
      winner: 'Dayanidhi Maran', 
      party: 'DMK', 
      votes: 87456, 
      percentage: 48.9 
    },
    // Add more constituencies...
  }
};
```

### Step 3: Customize Party Colors
Update the `partyColors` object:
```javascript
const partyColors = {
  'DMK': '#FF0000',
  'AIADMK': '#228B22',
  'BJP': '#FF9933',
  'Congress': '#19AAED',
  'Others': '#808080'
};
```

## Features Included

### Interactive Elements
- **Hover Effects**: Show constituency details on hover
- **Click Actions**: Display detailed information in alerts
- **Color Coding**: Visual representation of winning parties
- **Year Selection**: Switch between different election years

### Responsive Design
- Scales properly on different screen sizes
- Mobile-friendly touch interactions
- Proper viewport handling

### Accessibility
- Keyboard navigation support
- Screen reader friendly
- High contrast colors

## Integration with Existing System

### Using with Your Current Data
Replace the mock data with your actual election data from:
- Supabase database
- API endpoints
- Local JSON files

### Example Integration:
```javascript
// In your component
const [electionData, setElectionData] = useState({});

useEffect(() => {
  // Fetch from your API or database
  fetchElectionData(selectedYear)
    .then(data => setElectionData(data));
}, [selectedYear]);
```

## Styling Customization

### CSS Classes Used
- `cursor-pointer` - Makes paths clickable
- `hover:stroke-black` - Hover effect styling
- `bg-gray-50` - Background color
- `shadow-lg` - Drop shadows

### Custom Styling
You can customize the appearance by modifying:
- Colors in the `partyColors` object
- CSS classes in the component
- SVG stroke and fill properties

## Performance Considerations

### Optimization Tips
1. **SVG Optimization**: Use tools like SVGO to minimize file size
2. **Lazy Loading**: Load SVG content only when needed
3. **Caching**: Cache SVG content in browser storage
4. **Debouncing**: Debounce hover events for better performance

## Troubleshooting

### Common Issues
1. **SVG Not Loading**: Check file path and CORS settings
2. **No Interactivity**: Ensure `data-constituency` attributes are present
3. **Styling Issues**: Verify CSS classes are properly applied

### Debug Mode
Add console logs to track:
- SVG loading status
- Mouse events
- Data fetching

## Next Steps

1. Replace sample SVG with your actual Tamil Nadu map
2. Connect to your election database
3. Add more interactive features (zoom, pan, search)
4. Implement real-time data updates
5. Add animation effects for better UX

## File Structure
```
src/
├── components/
│   ├── SVGConstituencyMap.jsx
│   └── ActualSVGMap.jsx
├── pages/
│   └── SVGMapDemo.jsx
└── Routes.jsx (updated)

public/
└── tn-map.svg (your actual SVG file)
```

## Testing
1. Navigate to `/svg-map-demo` to see the demo
2. Test hover and click interactions
3. Verify year selection functionality
4. Check responsive behavior on mobile devices