import React from 'react';
import Select from '../../../components/ui/Select';

const ElectionYearSelector = ({ selectedYear, onYearChange, availableYears = [], language }) => {
  const handleYearChange = (value) => {
    onYearChange(parseInt(value));
  };

  // Transform years into options format that Select component expects
  const yearOptions = availableYears.map(year => ({
    value: year?.toString(),
    label: year?.toString()
  }));

  return (
    <div className="flex items-center space-x-3">
      <span className="text-sm font-medium text-foreground whitespace-nowrap">
        {language === 'en' ? 'Election Year:' : 'தேர்தல் ஆண்டு:'}
      </span>
      <Select
        value={selectedYear?.toString()}
        onChange={handleYearChange}
        options={yearOptions}
        placeholder={language === 'en' ? 'Select Year' : 'ஆண்டு தேர்வு'}
        className="w-32"
      />
    </div>
  );
};

export default ElectionYearSelector;
