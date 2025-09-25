import React from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';

const PartyCard = ({ party, isSelected, onToggle }) => {
  const { language } = useLanguage();
  // Display party name based on selected language or fallback to short name
  const displayName = language === 'en' ? (party.name_en || party.short_name) : (party.name_ta || party.short_name);
  return (
    <div
      onClick={onToggle}
      className={`cursor-pointer p-4 border rounded-lg flex items-center justify-center transition-colors duration-200 \
        ${isSelected ? 'border-primary bg-primary/10' : 'border-border bg-card'} hover:shadow-md`}
    >
      <span className="font-medium text-foreground">{displayName}</span>
    </div>
  );
};

export default PartyCard;
