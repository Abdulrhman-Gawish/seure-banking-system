import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ClipboardCheck, 
  MapPin, 
  Phone, 
  CreditCard, 
  Loader2, 
  ChevronRight,
  UserCheck,
  Building2,
  FileText
} from 'lucide-react';
import { userService } from '../api/user.service';
import { accountService } from '../api/account.service';
import { toast } from 'react-hot-toast';

const Apply = () => {
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    nationalId: '',
  });

  const navigate = useNavigate();

  useEffect(() => {
    const checkAccount = async () => {
      try {
        const acc = await accountService.getMyAccount();
        setAccount(acc);
        if (acc?.status === 'ACTIVE') {
          toast.info('You already have an active account');
          navigate('/account');
        }
        
        const profile = await userService.getProfile();
        setFormData({
          fullName: profile.fullName || '',
          phone: profile.phone || '',
          address: profile.address || '',
          nationalId: profile.nationalId || '',
        });
      } catch (err) {
        if (err.message !== 'Account not found') {
          toast.error('Failed to load application data');
        }
      }
    };
    checkAccount();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Update Profile in user-service
      await userService.updateProfile(formData);
      
      // 2. Account is already PENDING by default in my new logic.
      // We could add a 'Submit for Review' step if we had a status like 'DRAFT'.
      // For now, updating the profile is the "application".
      
      toast.success('Application submitted successfully!');
      navigate('/account');
    } catch (err) {
      toast.error(err.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Bank Account Application</h1>
        <p className="text-slate-500 mt-2">Please provide the required information to activate your banking services.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Identity Information</h2>
                <p className="text-xs text-slate-500">Government issued ID and contact details</p>
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Full Name</label>
                <div className="relative">
                  <UserCheck className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    name="fullName"
                    type="text"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none"
                    placeholder="John Doe"
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">National ID / Passport</label>
                  <div className="relative">
                    <ClipboardCheck className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      name="nationalId"
                      type="text"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none"
                      placeholder="A1234567"
                      value={formData.nationalId}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      name="phone"
                      type="tel"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none"
                      placeholder="+1 234 567 890"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Residential Address</label>
                <div className="relative">
                  <MapPin className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                  <textarea
                    name="address"
                    required
                    rows="3"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none"
                    placeholder="Enter your full residential address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-primary-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                    <>
                      Submit Application
                      <ChevronRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary-600" />
              What happens next?
            </h3>
            <ul className="space-y-4">
              <StepItem 
                number="1" 
                title="Review" 
                text="Our compliance team will review your identity documents within 24 hours." 
              />
              <StepItem 
                number="2" 
                title="Verification" 
                text="We may contact you if additional information is required." 
              />
              <StepItem 
                number="3" 
                title="Activation" 
                text="Once approved, your account will be activated and ready for use." 
              />
            </ul>
          </div>

          <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl">
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="font-bold text-amber-900 text-sm">Security Policy</p>
                <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                  Your data is encrypted and stored securely according to international banking standards.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StepItem = ({ number, title, text }) => (
  <li className="flex gap-4">
    <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
      {number}
    </div>
    <div>
      <p className="font-bold text-slate-800 text-sm">{title}</p>
      <p className="text-xs text-slate-500 mt-1">{text}</p>
    </div>
  </li>
);

export default Apply;
