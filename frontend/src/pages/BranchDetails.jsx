import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { bankApi } from '../api/bankApi';
import SEOHead from '../components/SEOHead';
import toast from 'react-hot-toast';

export default function BranchDetails() {
  const { ifsc } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['branch', ifsc],
    queryFn: () => bankApi.getBranchByIFSC(ifsc)
  });

  const handleCopyIFSC = () => {
    navigator.clipboard.writeText(ifsc);
    toast.success('IFSC code copied to clipboard!');
  };

  const getMapUrl = () => {
    const b = branch;
    if (!b) return null;
    const parts = [
      b.branch_name,
      b.address || b.branch_address,
      b.district,
      b.city,
      b.state,
      b.pincode
    ].filter(Boolean);
    const query = parts.join(', ');
    if (!query.trim()) return null;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  };

  const handleShare = () => {
    const branch = data?.data?.data;
    if (navigator.share && branch) {
      navigator.share({
        title: `${branch.branch_name} - ${branch.ifsc_code}`,
        text: `Bank: ${branch.bank?.bank_name}\nBranch: ${branch.branch_name}\nIFSC: ${branch.ifsc_code}`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue"></div>
          <p className="mt-4 text-gray-600">Loading branch details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    console.error('Error fetching branch:', error);
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-red-800 mb-2">Error Loading Branch</h2>
          <p className="text-red-600 mb-2">{error.response?.data?.error || error.message || 'Failed to load branch details'}</p>
          <p className="text-gray-600 text-sm mb-6">IFSC Code: {ifsc}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-brand-blue-50 text-gray-900 rounded-lg border-2 border-brand-blue hover:bg-brand-blue-100 transition"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  // Axios returns AxiosResponse object, API returns { data: {...} }
  // React Query stores the AxiosResponse, so data.data = { data: {...} }, data.data.data = branch object
  const branch = data?.data?.data;
  
  if (!branch || typeof branch !== 'object' || !branch.ifsc_code) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-red-800 mb-2">Branch Not Found</h2>
          <p className="text-red-600 mb-6">The IFSC code you're looking for doesn't exist in our database.</p>
          <p className="text-gray-600 text-sm mb-6">IFSC Code: {ifsc}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-brand-blue-50 text-gray-900 rounded-lg border-2 border-brand-blue hover:bg-brand-blue-100 transition"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title={`${branch.branch_name || 'Branch'} - IFSC Code ${branch.ifsc_code || ifsc} | ${branch.bank?.bank_name || ''}`}
        description={`Find complete details of ${branch.branch_name || 'this'}, ${branch.bank?.bank_name || ''} branch. IFSC Code: ${branch.ifsc_code || ifsc}, Address: ${branch.address || `${branch.district || ''}, ${branch.state || ''}`}`}
        keywords={`${branch.ifsc_code || ifsc}, ${branch.branch_name || ''}, ${branch.bank?.bank_name || ''}, ${branch.state || ''}, ${branch.district || ''}, bank branch details`}
      />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            {/* Header - light background, dark text */}
            <div className="bg-brand-blue-50 border-b-2 border-brand-blue px-6 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <button
                      onClick={() => navigate('/')}
                      className="text-gray-900 hover:text-brand-blue transition p-1"
                      aria-label="Back to search"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900 truncate">{branch.branch_name || 'Branch Details'}</h1>
                  </div>
                  <p className="text-gray-700 text-base truncate">{branch.bank?.bank_name}</p>
                </div>
                <span className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap ${
                  branch.status?.toLowerCase() === 'active' 
                    ? 'bg-brand-green-100 text-brand-green-800' 
                    : 'bg-gray-200 text-gray-800'
                }`}>
                  {branch.status}
                </span>
              </div>
            </div>

            {/* Content Grid */}
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - IFSC & Location */}
                <div className="lg:col-span-2 space-y-4">
                  {/* IFSC Code */}
                  <div className="bg-brand-blue-50 rounded-xl p-4 border-2 border-brand-blue-200">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700 mb-1">IFSC Code</p>
                        <p className="text-2xl font-mono font-bold text-gray-900 truncate">{branch.ifsc_code || ifsc || 'N/A'}</p>
                      </div>
                      <button
                        onClick={handleCopyIFSC}
                        className="px-4 py-2 bg-brand-blue-50 text-gray-900 rounded-lg border-2 border-brand-blue hover:bg-brand-blue-100 transition font-medium flex items-center gap-2 shadow-sm"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Location Info Grid */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-2">State</p>
                      <p className="text-base font-semibold text-gray-900 truncate">{branch.state || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-2">District</p>
                      <p className="text-base font-semibold text-gray-900 truncate">{branch.district || 'N/A'}</p>
                    </div>
                    {branch.city ? (
                      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <p className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-2">City</p>
                        <p className="text-base font-semibold text-gray-900 truncate">{branch.city}</p>
                      </div>
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <p className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-2">Status</p>
                        <p className="text-base font-semibold text-gray-900 capitalize">{branch.status}</p>
                      </div>
                    )}
                  </div>

                  {/* Address */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-2">Address</p>
                    <p className="text-sm text-gray-900 leading-relaxed">
                      {branch.address || branch.branch_address || 'Address not available'}
                    </p>
                  </div>
                </div>

                {/* Right Column - Additional Info */}
                <div className="space-y-4">
                  {/* Additional Information */}
                  {(branch.pincode || branch.contact || branch.micr_code) && (
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-3">Additional Information</p>
                      <div className="space-y-3">
                        {branch.pincode && (
                          <div>
                            <p className="text-xs text-gray-700 mb-1">Pincode</p>
                            <p className="text-sm font-semibold text-gray-900">{branch.pincode}</p>
                          </div>
                        )}
                        {branch.contact && (
                          <div>
                            <p className="text-xs text-gray-700 mb-1">Contact</p>
                            <p className="text-sm font-semibold text-gray-900">{branch.contact}</p>
                          </div>
                        )}
                        {branch.micr_code && (
                          <div>
                            <p className="text-xs text-gray-700 mb-1">MICR Code</p>
                            <p className="text-sm font-mono font-semibold text-gray-900">{branch.micr_code}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <button
                      onClick={handleShare}
                      className="w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342c8.288 0 12-6.075 12-11.342 0-1.752-.681-3.4-1.94-4.61 0 0-1.12.5-3.66 1.94-1.28-.5-2.64-.75-4-.75s-2.72.25-4 .75c-2.54-1.44-3.66-1.94-3.66-1.94-1.259 1.21-1.94 2.858-1.94 4.61 0 5.267 3.712 11.342 12 11.342z" />
                      </svg>
                      Share Branch Details
                    </button>
                    {getMapUrl() && (
                      <a
                        href={getMapUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full px-4 py-2.5 bg-brand-green-50 text-brand-green-700 border border-brand-green-200 rounded-lg hover:bg-brand-green-100 transition font-medium flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        View on Google Maps
                      </a>
                    )}
                    <button
                      onClick={() => navigate('/')}
                      className="w-full px-4 py-2.5 bg-brand-blue-50 text-gray-900 rounded-lg border-2 border-brand-blue hover:bg-brand-blue-100 transition font-medium shadow-sm"
                    >
                      Search Another Branch
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
