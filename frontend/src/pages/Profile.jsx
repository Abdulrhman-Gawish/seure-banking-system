import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, CreditCard, Save, Edit2, Loader2 } from 'lucide-react';
import { userService } from '../api/user.service';
import { toast } from 'react-hot-toast';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await userService.getProfile();
      setProfile(response);
      setFormData(response);
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await userService.updateProfile(formData);
      setProfile(formData);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message || 'Update failed');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Personal Profile</h2>
          <p className="text-slate-500">Manage your personal information and preferences.</p>
        </div>
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)} className="btn btn-secondary flex gap-2">
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-3">
            <button onClick={() => setIsEditing(false)} className="btn btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={isSaving} className="btn btn-primary flex gap-2">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="card lg:col-span-1 p-8 flex flex-col items-center text-center animate-slide-up">
          <div className="w-32 h-32 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-4xl font-bold mb-6 border-4 border-white shadow-lg">
            {profile?.fullName?.charAt(0)}
          </div>
          <h3 className="text-xl font-bold text-slate-900">{profile?.fullName}</h3>
          <p className="text-slate-500 mb-6">{profile?.email}</p>
          <div className="w-full pt-6 border-t border-slate-100 flex justify-around">
            <div className="text-center">
              <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Status</p>
              <span className={`px-2 py-1 text-[10px] font-bold rounded-md uppercase ${profile?.activationStatus === 'ACTIVE' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>{profile?.activationStatus || 'PENDING'}</span>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Member Since</p>
              <p className="text-sm font-bold text-slate-700">{profile?.createdAt ? new Date(profile.createdAt).getFullYear() : '...'}</p>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="card lg:col-span-2 p-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h4 className="text-lg font-bold text-slate-900 mb-6 pb-4 border-b border-slate-100">Contact Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <InfoItem 
              label="Full Name" 
              value={formData.fullName} 
              icon={User} 
              isEditing={isEditing} 
              name="fullName"
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
            />
            <InfoItem 
              label="Email Address" 
              value={formData.email} 
              icon={Mail} 
              isEditing={false} // Email typically not editable directly
            />
            <InfoItem 
              label="Phone Number" 
              value={formData.phone || 'Not set'} 
              icon={Phone} 
              isEditing={isEditing}
              name="phone"
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
            <InfoItem 
              label="National ID" 
              value={formData.nationalId || 'Not set'} 
              icon={CreditCard} 
              isEditing={isEditing}
              name="nationalId"
              onChange={(e) => setFormData({...formData, nationalId: e.target.value})}
            />
            <div className="md:col-span-2">
              <InfoItem 
                label="Home Address" 
                value={formData.address || 'Not set'} 
                icon={MapPin} 
                isEditing={isEditing}
                name="address"
                onChange={(e) => setFormData({...formData, address: e.target.value})}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value, icon: Icon, isEditing, name, onChange }) => (
  <div className="space-y-2">
    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-slate-50 text-slate-400 rounded-lg flex items-center justify-center">
        <Icon className="w-4 h-4" />
      </div>
      {isEditing ? (
        <input
          type="text"
          name={name}
          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
          value={value}
          onChange={onChange}
        />
      ) : (
        <p className="text-sm font-semibold text-slate-700">{value}</p>
      )}
    </div>
  </div>
);

export default Profile;
