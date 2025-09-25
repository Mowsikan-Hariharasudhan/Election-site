import { Icon } from '@/components/ui';

export const FormatOption = ({ format, selected, onClick, language }) => (
  <button
    onClick={onClick}
    className={`p-4 rounded-lg border-2 transition-all text-left hover:shadow-md ${
      selected
        ? 'border-blue-500 bg-blue-50'
        : 'border-gray-200 hover:border-gray-300'
    }`}
  >
    <div className="flex items-center space-x-3 mb-2">
      <Icon 
        name={format.icon} 
        size={20} 
        className={selected ? 'text-blue-600' : 'text-gray-500'} 
      />
      <div className="flex-1">
        <div className={`font-medium ${selected ? 'text-blue-900' : 'text-gray-700'}`}>
          {format.label}
        </div>
        <div className={`text-xs ${selected ? 'text-blue-600' : 'text-gray-500'}`}>
          {format.description[language === 'en' ? 'en' : 'ta']}
        </div>
      </div>
      <div className={`text-xs px-2 py-1 rounded ${
        selected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
      }`}>
        {format.size}
      </div>
    </div>
    {selected && (
      <Icon name="Check" size={16} className="text-blue-600" />
    )}
  </button>
);

export const ScopeOption = ({ scope, selected, disabled, onClick, language }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full p-4 rounded-lg border transition-all text-left hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
      selected
        ? 'border-blue-500 bg-blue-50'
        : 'border-gray-200 hover:border-gray-300'
    }`}
  >
    <div className="flex items-center space-x-3">
      <Icon 
        name={scope.icon} 
        size={18} 
        className={selected ? 'text-blue-600' : 'text-gray-500'} 
      />
      <div className="flex-1">
        <div className={`font-medium ${selected ? 'text-blue-900' : 'text-gray-700'}`}>
          {scope.label[language === 'en' ? 'en' : 'ta']}
        </div>
        <div className={`text-sm ${selected ? 'text-blue-600' : 'text-gray-500'}`}>
          {scope.description[language === 'en' ? 'en' : 'ta']}
        </div>
      </div>
      {selected && (
        <Icon name="Check" size={16} className="text-blue-600" />
      )}
    </div>
  </button>
);

export const PreviewStat = ({ label, value }) => (
  <div className="flex justify-between items-center">
    <span className="text-sm text-blue-700">{label}:</span>
    <span className="text-sm font-medium text-blue-900">{value}</span>
  </div>
);

export const SelectedPartiesList = ({ parties, language }) => (
  <div className="border rounded-lg p-4">
    <div className="flex items-center justify-between mb-3">
      <h4 className="text-sm font-medium text-gray-700">
        {language === 'en' ? 'Selected Parties' : 'தேர்ந்தெடுக்கப்பட்ட கட்சிகள்'}
      </h4>
      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
        {parties.length} {language === 'en' ? 'parties' : 'கட்சிகள்'}
      </span>
    </div>
    <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
      {parties.map(party => (
        <span 
          key={party}
          className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full border"
        >
          {party}
        </span>
      ))}
    </div>
  </div>
);

export const ExportProgress = ({ progress, language }) => (
  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
    <div className="flex items-center space-x-3 mb-3">
      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <span className="text-sm font-medium text-blue-900">
        {language === 'en' ? 'Exporting data...' : 'தரவு ஏற்றுமதி செய்கிறது...'}
      </span>
    </div>
    <div className="w-full bg-blue-200 rounded-full h-2">
      <div 
        className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
    <div className="text-xs text-blue-600 mt-1">
      {progress}% {language === 'en' ? 'complete' : 'முடிந்தது'}
    </div>
  </div>
);

export const ExportGuidelines = ({ language }) => (
  <div className="bg-gray-50 rounded-lg p-4">
    <div className="flex items-center space-x-2 mb-3">
      <Icon name="Info" size={16} className="text-gray-600" />
      <h4 className="text-sm font-medium text-gray-800">
        {language === 'en' ? 'Export Guidelines' : 'ஏற்றுமதி வழிகாட்டுதல்கள்'}
      </h4>
    </div>
    <div className="space-y-2 text-xs text-gray-600">
      <div className="flex items-start space-x-2">
        <Icon name="FileSpreadsheet" size={14} className="text-green-600 mt-0.5" />
        <span>
          {language === 'en' 
            ? 'CSV/Excel: Best for data analysis and spreadsheet applications'
            : 'CSV/Excel: தரவு பகுப்பாய்வு மற்றும் விரிதாள் பயன்பாடுகளுக்கு சிறந்தது'
          }
        </span>
      </div>
      <div className="flex items-start space-x-2">
        <Icon name="FileCode" size={14} className="text-blue-600 mt-0.5" />
        <span>
          {language === 'en' 
            ? 'JSON: Ideal for developers and API integration'
            : 'JSON: டெவலப்பர்கள் மற்றும் API ஒருங்கிணைப்பிற்கு ஏற்றது'
          }
        </span>
      </div>
      <div className="flex items-start space-x-2">
        <Icon name="FilePdf" size={14} className="text-red-600 mt-0.5" />
        <span>
          {language === 'en' 
            ? 'PDF: Professional reports with charts and formatting'
            : 'PDF: விளக்கப்படங்கள் மற்றும் வடிவமைப்புடன் தொழில்முறை அறிக்கைகள்'
          }
        </span>
      </div>
    </div>
  </div>
);
