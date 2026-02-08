import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { bankApi } from '../api/bankApi';
import SEOHead from '../components/SEOHead';
import toast from 'react-hot-toast';
import { slugToText } from '../utils/urlSlug';

export default function SearchResults() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [keywordFilter, setKeywordFilter] = useState('');
  
  const limit = 20;

  // Determine search type from URL path
  let searchType = 'ifsc';
  if (location.pathname.startsWith('/search/ifsc-code/')) {
    searchType = 'ifsc';
  } else if (location.pathname.startsWith('/search/location')) {
    searchType = 'address';
  } else if (location.pathname.startsWith('/search/bank-branches')) {
    // Bank-branches can be either bank-name or address search
    // If it has path params (state/district in path), it's address search
    // Otherwise check query params or legacy type param
    if (params.state && params.district) {
      searchType = 'address';
    } else {
      searchType = searchParams.get('type') || 'bank-name';
    }
  } else {
    // Legacy query param support
    searchType = searchParams.get('type') || 'ifsc';
  }

  // Get search parameters from URL
  let ifscQuery = '';
  let bankId = '';
  let state = '';
  let district = '';
  let branchName = '';
  let address = '';

  if (searchType === 'ifsc') {
    // IFSC code from path parameter (SEO-friendly) or query param (legacy)
    ifscQuery = params.ifsc || searchParams.get('ifsc') || '';
  } else if (searchType === 'bank-name') {
    bankId = searchParams.get('bank-id') || searchParams.get('bank_id') || '';
    state = slugToText(searchParams.get('state') || '');
    district = slugToText(searchParams.get('district') || '');
    branchName = slugToText(searchParams.get('branch') || searchParams.get('branch_name') || '');
  } else if (searchType === 'address') {
    // Location search parameters from path (SEO-friendly) or query params
    if (params.state && params.district) {
      // Path-based URL: /search/bank-branches/{state}/{district} or /search/location/{state}/{district}
      state = slugToText(params.state);
      district = slugToText(params.district);
    } else {
      // Query parameter URL
      state = slugToText(searchParams.get('state') || '');
      district = slugToText(searchParams.get('district') || '');
    }
    address = slugToText(searchParams.get('address') || '');
  }

  // IFSC Search
  const { data: ifscResults, isLoading: loadingIFSC, error: ifscError } = useQuery({
    queryKey: ['search-ifsc', ifscQuery, page],
    queryFn: () => bankApi.searchByIFSC({
      ifsc: ifscQuery,
      page,
      limit
    }),
    enabled: searchType === 'ifsc' && !!ifscQuery,
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to search by IFSC code');
    }
  });

  const stateId = searchParams.get('state-id') || searchParams.get('state_id') || '';
  const districtId = searchParams.get('district-id') || searchParams.get('district_id') || '';

  const hasBankSearchParams = !!(bankId || stateId || state || districtId || district || branchName);
  const { data: bankNameResults, isLoading: loadingBankName, error: bankNameError } = useQuery({
    queryKey: ['search-bank-name', bankId, stateId, state, districtId, district, branchName, page],
    queryFn: () => bankApi.searchByBankName({
      bank_id: bankId,
      state_id: stateId,
      state,
      district_id: districtId,
      district,
      branch_name: branchName,
      page,
      limit
    }),
    enabled: searchType === 'bank-name' && hasBankSearchParams,
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to search by bank name');
    }
  });

  // Address Search
  const { data: addressResults, isLoading: loadingAddress, error: addressError } = useQuery({
    queryKey: ['search-address', stateId, state, districtId, district, address, page],
    queryFn: () => bankApi.searchByAddress({
      state_id: stateId,
      state,
      district_id: districtId,
      district,
      address,
      page,
      limit
    }),
    enabled: searchType === 'address' && (!!stateId || !!state || !!districtId || !!district || !!address),
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to search by address');
    }
  });

  // Get current results based on search type
  const getCurrentResults = () => {
    if (searchType === 'bank-name') return bankNameResults;
    if (searchType === 'ifsc') return ifscResults;
    return addressResults;
  };

  const getCurrentError = () => {
    if (searchType === 'bank-name') return bankNameError;
    if (searchType === 'ifsc') return ifscError;
    return addressError;
  };

  const isLoading = loadingBankName || loadingIFSC || loadingAddress;
  const results = getCurrentResults();
  const searchError = getCurrentError();

  // Safely extract response data - API returns { data: { branches, total, page, ... } }
  const responseData = results?.data?.data ?? results?.data;
  const allBranches = Array.isArray(responseData?.branches) ? responseData.branches : [];
  const total = responseData?.total ?? 0;
  const totalPages = responseData?.totalPages ?? 1;

  // Filter branches by keyword (branch name, bank, address, district, state, IFSC)
  const keyword = keywordFilter.trim().toLowerCase();
  const branches = keyword
    ? allBranches.filter((b) => {
        const searchText = [
          b.branch_name,
          b.bank?.bank_name,
          b.address,
          b.district,
          b.state,
          b.city,
          b.ifsc_code
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return searchText.includes(keyword);
      })
    : allBranches;

  const handleIFSCClick = (ifsc) => {
    navigate(`/ifsc-code/${ifsc.toUpperCase()}`);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset page when search params change
  useEffect(() => {
    setPage(1);
  }, [location.pathname, searchParams.toString()]);

  // Get search criteria display text
  const getSearchCriteria = () => {
    if (searchType === 'ifsc') {
      return `IFSC Code: ${ifscQuery}`;
    }
    if (searchType === 'bank-name') {
      const criteria = [];
      if (bankId) criteria.push(`Bank ID: ${bankId}`);
      if (state) criteria.push(`State: ${state}`);
      if (district) criteria.push(`District: ${district}`);
      if (branchName) criteria.push(`Branch: ${branchName}`);
      return criteria.join(' | ') || 'Bank Branches Search';
    }
    if (searchType === 'address') {
      const criteria = [];
      if (state) criteria.push(`State: ${state}`);
      if (district) criteria.push(`District: ${district}`);
      if (address) criteria.push(`Address: ${address}`);
      return criteria.join(' | ') || 'Location Search';
    }
    return 'Search Results';
  };

  // Generate SEO metadata
  const getSEOTitle = () => {
    if (searchType === 'ifsc' && ifscQuery) {
      return `IFSC Code ${ifscQuery} - Bank Branch Search Results | Banks IFSC Code`;
    }
    if (searchType === 'bank-name') {
      const parts = [];
      if (state) parts.push(state);
      if (district) parts.push(district);
      return `Bank Branches${parts.length ? ` in ${parts.join(', ')}` : ''} - Search Results | Banks IFSC Code`;
    }
    if (searchType === 'address') {
      const parts = [];
      if (state) parts.push(state);
      if (district) parts.push(district);
      return `Bank Branches${parts.length ? ` in ${parts.join(', ')}` : ''} - Location Search | Banks IFSC Code`;
    }
    return 'Bank Branch Search Results - Find IFSC Codes | Banks IFSC Code';
  };

  const getSEODescription = () => {
    if (searchType === 'ifsc' && ifscQuery) {
      return `Search results for IFSC code ${ifscQuery}. Find bank branch details, address, and contact information.`;
    }
    const criteria = getSearchCriteria();
    return `Search bank branches ${criteria ? `for ${criteria.toLowerCase()}` : ''}. Find complete branch details with IFSC codes, addresses, and contact information.`;
  };

  const getSEOKeywords = () => {
    const keywords = ['IFSC code', 'bank branch search', 'Banks IFSC Code'];
    if (ifscQuery) keywords.push(`IFSC ${ifscQuery}`);
    if (state) keywords.push(`banks in ${state}`);
    if (district) keywords.push(`banks in ${district}`);
    return keywords.join(', ');
  };

  return (
    <>
      <SEOHead
        title={getSEOTitle()}
        description={getSEODescription()}
        keywords={getSEOKeywords()}
      />
      <div className="min-h-screen bg-white">
        <section className="py-12 bg-gradient-to-br from-gray-50 to-white">
          <div className="container mx-auto px-4 max-w-6xl">
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={() => navigate('/')}
                className="text-brand-blue hover:text-brand-blue-700 mb-4 flex items-center gap-2"
              >
                <span>←</span> Back to Search
              </button>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Search Results</h1>
              <p className="text-gray-600">{getSearchCriteria()}</p>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-brand-blue border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Searching branches...</p>
              </div>
            )}

            {/* Error State */}
            {searchError && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-xl p-6 text-center"
              >
                <div className="text-red-600 text-4xl mb-3">⚠️</div>
                <h3 className="text-lg font-semibold text-red-800 mb-2">Search Error</h3>
                <p className="text-red-600">
                  {searchError.response?.data?.error || searchError.message || 'An error occurred while searching. Please try again.'}
                </p>
              </motion.div>
            )}

            {/* Results */}
            {responseData && !isLoading && !searchError && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden"
              >
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="text-2xl font-bold text-gray-900">Search Results</h2>
                    <span className="text-sm text-gray-600">
                      <span className="font-semibold text-brand-blue">{total}</span> branches found
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={keywordFilter}
                      onChange={(e) => setKeywordFilter(e.target.value)}
                      placeholder="Filter by keyword (branch name, address, IFSC...)"
                      className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </span>
                  </div>
                </div>
                
                {branches.length > 0 ? (
                  <>
                    {keyword && (
                      <p className="px-6 py-2 text-sm text-gray-600 bg-brand-blue-50">
                        Showing {branches.length} of {allBranches.length} branches matching &quot;{keywordFilter.trim()}&quot;
                      </p>
                    )}
                    <div className="divide-y divide-gray-100">
                      {branches.map((branch) => (
                        <div
                          key={branch.id}
                          className="p-6 hover:bg-gray-50 transition cursor-pointer"
                          onClick={() => handleIFSCClick(branch.ifsc_code)}
                        >
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                            <div className="flex-1">
                              <h3 className="font-bold text-lg text-gray-900 mb-1">{branch.branch_name}</h3>
                              <p className="text-brand-blue font-semibold mb-2">{branch.bank?.bank_name}</p>
                              {branch.address && (
                                <p className="text-gray-600 mb-2">{branch.address}</p>
                              )}
                              <p className="text-sm text-gray-500">
                                {branch.district}, {branch.state}{branch.city && `, ${branch.city}`}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <span className="bg-brand-blue-100 text-gray-900 px-4 py-2 rounded-lg text-sm font-mono font-bold border border-brand-blue">
                                {branch.ifsc_code}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                branch.status === 'active' 
                                  ? 'bg-brand-green-100 text-brand-green-700' 
                                  : 'bg-gray-100 text-gray-700'
                              }`}>
                                {branch.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600">
                            Page {responseData.page ?? page} of {totalPages}
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handlePageChange(page - 1)}
                              disabled={page <= 1}
                              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Previous
                            </button>
                            <button
                              onClick={() => handlePageChange(page + 1)}
                              disabled={page >= totalPages}
                              className="px-4 py-2 bg-brand-blue-50 text-gray-900 rounded-lg text-sm font-medium border-2 border-brand-blue hover:bg-brand-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : keyword ? (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-base">No branches match &quot;{keywordFilter.trim()}&quot; in this page. Try a different keyword.</p>
                    <button
                      onClick={() => setKeywordFilter('')}
                      className="mt-4 text-brand-blue hover:text-brand-blue-700 font-medium"
                    >
                      Clear filter
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-base">No branches found. Please try different search criteria.</p>
                    <button
                      onClick={() => navigate('/')}
                      className="mt-4 text-brand-blue hover:text-brand-blue-700 font-medium"
                    >
                      Go back to search
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* No Results State */}
            {!isLoading && !searchError && (!responseData || branches.length === 0) && (
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-12 text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Results Found</h3>
                <p className="text-gray-600 mb-6">We couldn't find any branches matching your search criteria.</p>
                <button
                  onClick={() => navigate('/')}
                  className="px-6 py-3 bg-brand-blue-50 text-gray-900 rounded-lg font-semibold border-2 border-brand-blue hover:bg-brand-blue-100 transition"
                >
                  Try a New Search
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
