import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
import { useLanguage } from '../../../contexts/LanguageContext';


const SocialAuth = () => {
  const { language } = useLanguage();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isFacebookLoading, setIsFacebookLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSocialAuth = async (provider) => {
    if (provider === 'google') {
      setIsGoogleLoading(true);
    } else {
      setIsFacebookLoading(true);
    }

    try {
      // Simulate social auth
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Show success message
      setSuccessMessage(language === 'en' 
        ? `${provider} authentication successful! Redirecting...` 
        : `${provider} அங்கீகாரம் வெற்றிகரமாக! திருப்பி அனுப்புகிறது...`
      );
      setShowSuccess(true);
      
      // Hide success message after 2 seconds and simulate redirect
      setTimeout(() => {
        setShowSuccess(false);
        setSuccessMessage('');
        // Here you would typically redirect or call the actual auth method
      }, 2000);
      
    } catch (error) {
      console.error(`${provider} auth error:`, error);
    } finally {
      setIsGoogleLoading(false);
      setIsFacebookLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Show success message */}
      {showSuccess && successMessage && (
        <div className="bg-success/10 border border-success/20 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="CheckCircle" size={16} className="text-success flex-shrink-0" />
            <p className="text-sm text-success">{successMessage}</p>
          </div>
        </div>
      )}

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-card text-muted-foreground">
            {language === 'en' ? 'Or continue with' : 'அல்லது இதனுடன் தொடரவும்'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Button
          variant="outline"
          onClick={() => handleSocialAuth('Google')}
          loading={isGoogleLoading}
          iconName="Chrome"
          iconPosition="left"
          className="justify-center"
        >
          Google
        </Button>
        
        <Button
          variant="outline"
          onClick={() => handleSocialAuth('Facebook')}
          loading={isFacebookLoading}
          iconName="Facebook"
          iconPosition="left"
          className="justify-center"
        >
          Facebook
        </Button>
      </div>
    </div>
  );
};

export default SocialAuth;