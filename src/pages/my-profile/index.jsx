import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Icon from '../../components/AppIcon';
import Header from '../../components/ui/Header';

const MyProfile = () => {
  const { user, userProfile, updateProfile, loading, authError, clearError } = useAuth();
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [editMode, setEditMode] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (userProfile) {
      setFormData({
        full_name: userProfile.full_name || '',
        email: user?.email || '',
        phone: userProfile.phone || '',
        address: userProfile.address || ''
      });
    }
  }, [userProfile, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = () => {
    setEditMode(true);
    setSuccessMessage('');
    setErrorMessage('');
    clearError();
  };

  const handleCancel = () => {
    setEditMode(false);
    setSuccessMessage('');
    setErrorMessage('');
    clearError();
    setFormData({
      full_name: userProfile.full_name || '',
      email: user?.email || '',
      phone: userProfile.phone || '',
      address: userProfile.address || ''
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');
    clearError();
    const updates = {
      full_name: formData.full_name,
      phone: formData.phone,
      address: formData.address
    };
    const result = await updateProfile(updates);
    if (result.success) {
      setSuccessMessage(language === 'en' ? 'Profile updated successfully!' : 'சுயவிவரம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது!');
      setEditMode(false);
    } else {
      setErrorMessage(result.error || 'Failed to update profile');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>
            {language === 'en' ? 'Loading Profile - TN Elect Historical' : 'சுயவிவரம் ஏற்றப்படுகிறது - TN Elect Historical'}
          </title>
        </Helmet>
        <Header />
        <div className="flex justify-center items-center min-h-[300px]">
          <Icon name="Loader" size={32} className="animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>
            {language === 'en' ? 'Profile Access - TN Elect Historical' : 'சுயவிவர அணுகல் - TN Elect Historical'}
          </title>
        </Helmet>
        <Header />
        <div className="text-center py-12">
          <Icon name="UserX" size={32} className="mx-auto text-destructive mb-2" />
          <h2 className="text-xl font-semibold mb-2">{language === 'en' ? 'Not logged in' : 'உள்நுழையவில்லை'}</h2>
          <p className="text-muted-foreground">{language === 'en' ? 'Please log in to view your profile.' : 'உங்கள் சுயவிவரத்தை பார்க்க உள்நுழையவும்.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          {language === 'en' ? 'My Profile - TN Elect Historical' : 'என் சுயவிவரம் - TN Elect Historical'}
        </title>
        <meta 
          name="description" 
          content={language === 'en' ? 'Manage your profile and account settings for Tamil Nadu electoral data platform' : 'தமிழ்நாடு தேர்தல் தரவு தளத்திற்கான உங்கள் சுயவிவரம் மற்றும் கணக்கு அமைப்புகளை நிர்வகிக்கவும்'}
        />
      </Helmet>
      <Header />
      
      <main className="flex-1">
        <div className="max-w-xl mx-auto py-8 px-4">
          <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Icon name="User" size={24} />
            {language === 'en' ? 'My Profile' : 'என் சுயவிவரம்'}
          </h1>
          {successMessage && (
            <div className="bg-success/10 border border-success/20 rounded-lg p-3 mb-4 flex items-center gap-2">
              <Icon name="CheckCircle" size={18} className="text-success" />
              <span className="text-success text-sm">{successMessage}</span>
            </div>
          )}
          {errorMessage && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 mb-4 flex items-center gap-2">
              <Icon name="AlertCircle" size={18} className="text-destructive" />
              <span className="text-destructive text-sm">{errorMessage}</span>
            </div>
          )}
          <form onSubmit={handleSave} className="space-y-5">
            <Input
              label={language === 'en' ? 'Full Name' : 'முழு பெயர்'}
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              disabled={!editMode}
              required
            />
            <Input
              label={language === 'en' ? 'Email' : 'மின்னஞ்சல்'}
              name="email"
              value={formData.email}
              disabled
            />
            <Input
              label={language === 'en' ? 'Phone' : 'தொலைபேசி'}
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={!editMode}
            />
            <Input
              label={language === 'en' ? 'Address' : 'முகவரி'}
              name="address"
              value={formData.address}
              onChange={handleChange}
              disabled={!editMode}
            />
            <div className="flex gap-3">
              {editMode ? (
                <>
                  <Button type="button" variant="outline" onClick={handleCancel} fullWidth>
                    {language === 'en' ? 'Cancel' : 'ரத்து'}
                  </Button>
                  <Button type="submit" variant="default" loading={loading} fullWidth>
                    {language === 'en' ? 'Save' : 'சேமிக்கவும்'}
                  </Button>
                </>
              ) : (
                <Button type="button" variant="default" onClick={handleEdit} fullWidth>
                  {language === 'en' ? 'Edit Profile' : 'சுயவிவரத்தை திருத்து'}
                </Button>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default MyProfile;
