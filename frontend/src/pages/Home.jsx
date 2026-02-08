import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { bankApi } from '../api/bankApi';
import toast from 'react-hot-toast';
import FAQ from '../components/FAQ';
import SearchableSelect from '../components/SearchableSelect';
import { createIFSCUrl, createBankSearchUrl, createLocationSearchUrl } from '../utils/urlSlug';

const tabs = [
  { id: 'ifsc', label: 'IFSC Code', icon: '🔍' },
  { id: 'bank-name', label: 'Bank Name', icon: '🏦' },
  { id: 'address', label: 'Location', icon: '📍' }
];

export default function Home() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('ifsc');
  
  const [bankNameFilters, setBankNameFilters] = useState({
    bank_id: '',
    state_id: '',
    state_name: '',
    district_id: '',
    district_name: '',
    branch_name: ''
  });

  const [ifscQuery, setIfscQuery] = useState('');

  const [addressFilters, setAddressFilters] = useState({
    state_id: '',
    state_name: '',
    district_id: '',
    district_name: '',
    address: ''
  });

  const { data: banksData } = useQuery({
    queryKey: ['banks'],
    queryFn: () => bankApi.getBanks()
  });

  // Ensure banks array - API returns { data: banks }, axios puts it at response.data.data
  const banks = Array.isArray(banksData?.data) ? banksData.data : Array.isArray(banksData?.data?.data) ? banksData.data.data : [];

  const { data: statesData } = useQuery({
    queryKey: ['states'],
    queryFn: () => bankApi.getStates()
  });

  const statesRaw = Array.isArray(statesData?.data) ? statesData.data : Array.isArray(statesData?.data?.data) ? statesData.data.data : [];
  const states = statesRaw.map(s => typeof s === 'string' ? { state_id: s, state_name: s } : { state_id: s.state_id, state_name: s.state_name });

  const { data: bankNameDistrictsData, refetch: refetchBankNameDistricts } = useQuery({
    queryKey: ['districts-from-banks', 'bank-name', bankNameFilters.state_id, bankNameFilters.state_name],
    queryFn: () => bankApi.getDistrictsFromBanks(bankNameFilters.state_id ? { state_id: bankNameFilters.state_id } : { state: bankNameFilters.state_name }),
    enabled: !!(bankNameFilters.state_id || bankNameFilters.state_name)
  });

  const { data: addressDistrictsData, refetch: refetchAddressDistricts } = useQuery({
    queryKey: ['districts', 'address', addressFilters.state_id, addressFilters.state_name],
    queryFn: () => bankApi.getDistricts(addressFilters.state_id ? { state_id: addressFilters.state_id } : { state: addressFilters.state_name }),
    enabled: !!(addressFilters.state_id || addressFilters.state_name)
  });

  const bankNameDistrictsRaw = Array.isArray(bankNameDistrictsData?.data) ? bankNameDistrictsData.data : Array.isArray(bankNameDistrictsData?.data?.data) ? bankNameDistrictsData.data.data : [];
  const bankNameDistricts = bankNameDistrictsRaw.map(d => typeof d === 'string' ? { district_id: d, district_name: d } : { district_id: d.district_id, district_name: d.district_name });
  const addressDistrictsRaw = Array.isArray(addressDistrictsData?.data) ? addressDistrictsData.data : Array.isArray(addressDistrictsData?.data?.data) ? addressDistrictsData.data.data : [];
  const addressDistricts = addressDistrictsRaw.map(d => typeof d === 'string' ? { district_id: d, district_name: d } : { district_id: d.district_id, district_name: d.district_name });


  const handleBankNameSearch = (e) => {
    e.preventDefault();
    if (!bankNameFilters.bank_id) {
      toast.error('Please select a bank');
      return;
    }
    if (!bankNameFilters.state_id && !bankNameFilters.state_name) {
      toast.error('Please select a state');
      return;
    }
    if (!bankNameFilters.district_id && !bankNameFilters.district_name) {
      toast.error('Please select a district');
      return;
    }
    const bankName = banks.find(b => b.id === parseInt(bankNameFilters.bank_id))?.bank_name || '';
    const url = createBankSearchUrl({
      bank_id: bankNameFilters.bank_id,
      bankName,
      state_id: bankNameFilters.state_id,
      state_name: bankNameFilters.state_name,
      district_id: bankNameFilters.district_id,
      district_name: bankNameFilters.district_name,
      branch_name: bankNameFilters.branch_name
    });
    navigate(url);
  };

  const handleIFSCSearch = (e) => {
    e.preventDefault();
    if (!ifscQuery.trim()) {
      toast.error('Please enter an IFSC code');
      return;
    }
    // Navigate directly to branch details page with SEO-friendly URL
    const url = createIFSCUrl(ifscQuery.trim());
    navigate(url);
  };

  const handleAddressSearch = (e) => {
    e.preventDefault();
    if (!addressFilters.state_id && !addressFilters.state_name && !addressFilters.district_id && !addressFilters.district_name && !addressFilters.address) {
      toast.error('Please enter at least one search criteria');
      return;
    }
    const url = createLocationSearchUrl({
      state_id: addressFilters.state_id,
      state_name: addressFilters.state_name,
      district_id: addressFilters.district_id,
      district_name: addressFilters.district_name,
      address: addressFilters.address
    });
    navigate(url);
  };


  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section 
        className="relative py-12 md:py-16 overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(to bottom right, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.88) 50%, rgba(241,245,249,0.9) 100%), url('https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?auto=format&fit=crop&w=1920&q=60')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Find Bank IFSC Code
            </h1>
            <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
              Search bank branches instantly by IFSC code, bank name, or location across India
            </p>
          </motion.div>

          {/* Search Card with Banner Background */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative rounded-2xl shadow-xl border border-gray-100 overflow-visible max-w-4xl mx-auto"
          >
            {/* AI-Generated Style Banking Background Image */}
            <div className="absolute inset-0 opacity-30 bg-gradient-to-br from-brand-blue-50/40 via-brand-green-50/30 to-brand-blue-50/30" />
            
            {/* Form Content */}
            <div className="relative bg-white/90 backdrop-blur-md p-8">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 px-6 py-3 text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'text-brand-blue border-b-2 border-brand-blue'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Forms */}
            <AnimatePresence mode="wait">
              {activeTab === 'ifsc' && (
                <motion.form
                  key="ifsc"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleIFSCSearch}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Enter IFSC Code</label>
                    <input
                      type="text"
                      value={ifscQuery}
                      onChange={(e) => setIfscQuery(e.target.value.toUpperCase())}
                      placeholder="Enter IFSC code (e.g., SBIN0001234)"
                      maxLength={11}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base font-mono uppercase text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-auto inline-block bg-brand-blue-50 text-gray-900 py-3 px-6 rounded-lg text-base font-semibold hover:bg-brand-blue-100 transition border-2 border-brand-blue shadow-md"
                  >
                    Search IFSC Code
                  </button>
                </motion.form>
              )}

              {activeTab === 'bank-name' && (
                <motion.form
                  key="bank-name"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleBankNameSearch}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">1. Select Bank <span className="text-red-500">*</span></label>
                      <SearchableSelect
                        options={banks.map((b) => ({ value: b.id, label: b.bank_name }))}
                        value={bankNameFilters.bank_id}
                        onChange={(val) => setBankNameFilters({ ...bankNameFilters, bank_id: val })}
                        placeholder="Search or select bank..."
                        required
                        inputClassName="focus:ring-brand-green focus:border-brand-green"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">2. Select State <span className="text-red-500">*</span></label>
                      <SearchableSelect
                        options={states.map((s) => ({ value: s.state_id, label: s.state_name }))}
                        value={bankNameFilters.state_id}
                        onChange={(val) => {
                          const sel = states.find((s) => String(s.state_id) === String(val));
                          setBankNameFilters({
                            ...bankNameFilters,
                            state_id: val,
                            state_name: sel?.state_name || '',
                            district_id: '',
                            district_name: ''
                          });
                          refetchBankNameDistricts();
                        }}
                        placeholder="Search or select state..."
                        required
                        inputClassName="focus:ring-brand-green focus:border-brand-green"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">3. Select District <span className="text-red-500">*</span></label>
                      <SearchableSelect
                        options={bankNameDistricts.map((d) => ({ value: d.district_id, label: d.district_name }))}
                        value={bankNameFilters.district_id}
                        onChange={(val) => {
                          const sel = bankNameDistricts.find((d) => String(d.district_id) === String(val));
                          setBankNameFilters({ ...bankNameFilters, district_id: val, district_name: sel?.district_name || '' });
                        }}
                        disabled={!bankNameFilters.state_id}
                        placeholder="Search or select district..."
                        required
                        inputClassName="focus:ring-brand-green focus:border-brand-green"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">4. Branch Name Keyword <span className="text-gray-400">(optional)</span></label>
                      <input
                        type="text"
                        value={bankNameFilters.branch_name}
                        onChange={(e) => setBankNameFilters({ ...bankNameFilters, branch_name: e.target.value })}
                        placeholder="Enter branch name or location keyword (optional)"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand-green focus:border-brand-green outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-brand-green-50 text-gray-900 py-3 px-6 rounded-lg text-base font-semibold hover:bg-brand-green-100 transition border-2 border-brand-green shadow-sm"
                  >
                    Search Branches
                  </button>
                </motion.form>
              )}

              {activeTab === 'address' && (
                <motion.form
                  key="address"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleAddressSearch}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Select State</label>
                      <SearchableSelect
                        options={states.map((s) => ({ value: s.state_id, label: s.state_name }))}
                        value={addressFilters.state_id}
                        onChange={(val) => {
                          const sel = states.find((s) => String(s.state_id) === String(val));
                          setAddressFilters({
                            ...addressFilters,
                            state_id: val,
                            state_name: sel?.state_name || '',
                            district_id: '',
                            district_name: ''
                          });
                          refetchAddressDistricts();
                        }}
                        placeholder="Search or select state..."
                        inputClassName="focus:ring-brand-blue focus:border-brand-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Select District</label>
                      <SearchableSelect
                        options={addressDistricts.map((d) => ({ value: d.district_id, label: d.district_name }))}
                        value={addressFilters.district_id}
                        onChange={(val) => {
                          const sel = addressDistricts.find((d) => String(d.district_id) === String(val));
                          setAddressFilters({ ...addressFilters, district_id: val, district_name: sel?.district_name || '' });
                        }}
                        disabled={!addressFilters.state_id}
                        placeholder="Search or select district..."
                        inputClassName="focus:ring-brand-blue focus:border-brand-blue"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Address Keyword</label>
                      <input
                        type="text"
                        value={addressFilters.address}
                        onChange={(e) => setAddressFilters({ ...addressFilters, address: e.target.value })}
                        placeholder="Enter area, street, landmark, or city name"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-auto inline-block bg-brand-blue-50 text-gray-900 py-3 px-6 rounded-lg text-base font-semibold hover:bg-brand-blue-100 transition border-2 border-brand-blue shadow-md"
                  >
                    Search by Location
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
            </div>
          </motion.div>

          {/* Top 6 Banks - Quick Search */}
          {banks.length > 0 && (() => {
            const topBanks = [
              { name: 'HDFC Bank', domain: 'hdfcbank.com', searchTerms: ['hdfc'], logo: 'https://upload.wikimedia.org/wikipedia/commons/2/28/HDFC_Bank_Logo.svg' },
              { name: 'State Bank of India', domain: 'sbi.co.in', searchTerms: ['state bank', 'sbi'], logo: 'https://upload.wikimedia.org/wikipedia/commons/3/33/State_Bank_of_India.svg' },
              { name: 'ICICI Bank', domain: 'icicibank.com', searchTerms: ['icici'], logo: 'https://upload.wikimedia.org/wikipedia/commons/1/12/ICICI_Bank_Logo.svg' },
              { name: 'Canara Bank', domain: 'canarabank.com', searchTerms: ['canara'], logo: 'https://upload.wikimedia.org/wikipedia/commons/5/50/Canara_Bank_Logo.svg' },
              { name: 'PNB Bank', domain: 'pnb.co.in', searchTerms: ['punjab national', 'pnb'], logo: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Punjab_National_Bank.svg' },
              { name: 'Kotak Bank', domain: 'kotak.com', searchTerms: ['kotak'] }
            ];
            const findBank = (item) => banks.find(b => 
              item.searchTerms.some(term => (b.bank_name || '').toLowerCase().includes(term))
            );

            return (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-10"
            >
              <h3 className="text-center text-lg font-semibold text-gray-700 mb-6">Search by Bank — Click to search</h3>
              <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                {topBanks.map((item) => {
                  const bank = findBank(item);
                  const logoUrl = item.logo || `https://logo.clearbit.com/${item.domain}`;
                  const initials = item.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                  const displayName = item.name;

                  return (
                    <button
                      key={item.name}
                      onClick={() => {
                        if (bank) {
                          const url = createBankSearchUrl({
                            bank_id: bank.id,
                            bankName: bank.bank_name
                          });
                          navigate(url);
                        } else {
                          setActiveTab('bank-name');
                          toast.success(`Select ${displayName} from the dropdown and choose state & district`);
                        }
                      }}
                      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border-2 border-gray-100 hover:border-brand-blue-300 hover:shadow-md transition-all duration-200 min-w-[100px] group"
                    >
                      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden group-hover:bg-brand-blue-50 transition-colors relative">
                        <img
                          src={logoUrl}
                          alt={displayName}
                          className="w-12 h-12 object-contain"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                            const fallback = e.target.parentElement.querySelector('.bank-initials');
                            if (fallback) fallback.classList.remove('hidden');
                          }}
                        />
                        <span className="bank-initials hidden absolute inset-0 text-lg font-bold text-brand-blue flex items-center justify-center w-full h-full">
                          {initials}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-gray-700 text-center line-clamp-2 group-hover:text-brand-blue transition-colors">
                        {displayName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
            );
          })()}
        </div>
      </section>

      {/* Search by Cities Only Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Search by Cities Only</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Click a city to search bank branches in that location</p>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-3"
          >
            {[
              'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Surat', 'Pune', 'Jaipur',
              'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Vadodara', 'Ludhiana', 'Patna',
              'Agra', 'Nashik', 'Faridabad', 'Meerut', 'Rajkot', 'Varanasi', 'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar',
              'Allahabad', 'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur', 'Gwalior', 'Vijayawada', 'Jodhpur', 'Madurai', 'Raipur'
            ].map((city) => (
              <button
                key={city}
                onClick={() => {
                  const url = createLocationSearchUrl({ address: city });
                  navigate(url);
                }}
                className="px-4 py-2.5 rounded-lg bg-gray-50 text-gray-900 border-2 border-gray-200 hover:border-brand-blue hover:bg-brand-blue-50 hover:text-brand-blue transition font-medium text-sm"
              >
                {city}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Search Options</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Multiple ways to find bank branches and IFSC codes</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition"
            >
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">IFSC Code Search</h3>
              <p className="text-gray-600">Quickly find branch details by entering the 11-character IFSC code. Get instant results with complete branch information.</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition"
            >
              <div className="text-4xl mb-4">🏦</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Bank Name Search</h3>
              <p className="text-gray-600">Search by bank name, state, district, or branch name. Filter results to find exactly what you're looking for.</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition"
            >
              <div className="text-4xl mb-4">📍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Location Search</h3>
              <p className="text-gray-600">Find branches near you by searching with state, district, or address keywords. Perfect for locating nearby banks.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-brand-blue mb-2">10k+</div>
              <div className="text-sm text-gray-600">Banks Listed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-brand-green mb-2">50k+</div>
              <div className="text-sm text-gray-600">Branches</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-brand-blue mb-2">100%</div>
              <div className="text-sm text-gray-600">Verified Data</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-brand-green mb-2">24/7</div>
              <div className="text-sm text-gray-600">Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <FAQ />
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-12 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
            <h3 className="text-lg font-bold text-amber-900 mb-3">Disclaimer</h3>
            <p className="text-sm text-amber-900/90 leading-relaxed">
              Banks-IFSCCode.com endeavours to keep IFSC codes and bank branch information as up-to-date as possible based on data available from the Reserve Bank of India (RBI). However, we strongly advise users to verify the accuracy of IFSC codes and branch details with the respective bank before initiating any financial transactions. Banks-IFSCCode.com does not warrant the topicality, correctness, completeness, or quality of the information provided. No liability shall be accepted for any damage or loss arising from the use of information on this website, including incomplete or incorrect data.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
