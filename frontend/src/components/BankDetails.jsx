import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { bankApi } from '../api/bankApi';

export default function BankDetails() {
  const navigate = useNavigate();
  const [selectedBank, setSelectedBank] = useState(null);

  const { data: banksData, isLoading, error } = useQuery({
    queryKey: ['banks'],
    queryFn: () => bankApi.getBanks()
  });

  const { data: bankDetails } = useQuery({
    queryKey: ['bank-details', selectedBank],
    queryFn: () => bankApi.getBankDetails(selectedBank),
    enabled: !!selectedBank
  });

  const { data: bankBranches } = useQuery({
    queryKey: ['bank-branches', selectedBank],
    queryFn: () => bankApi.getBankBranches(selectedBank, { page: 1, limit: 10 }),
    enabled: !!selectedBank
  });

  const handleBankSelect = (bankId) => {
    setSelectedBank(bankId);
  };

  const handleBranchClick = (ifsc) => {
    navigate(`/ifsc-code/${ifsc.toUpperCase()}`);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-blue"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
        <div className="text-center py-8 text-red-600">
          <p>Error loading banks: {error.message}</p>
        </div>
      </div>
    );
  }

  // Ensure banksData.data is an array
  const banks = Array.isArray(banksData?.data) ? banksData.data : [];

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">
        Bank Details & Branch Directory
      </h2>
      <p className="text-gray-600 mb-8">
        Select a bank to view details and browse branches
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bank List */}
        <div className="lg:col-span-1">
          <h3 className="font-semibold text-gray-700 mb-4">Select Bank</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {banks.length > 0 ? (
              banks.map((bank) => (
                <button
                  key={bank.id}
                  onClick={() => handleBankSelect(bank.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                    selectedBank === bank.id
                      ? 'bg-brand-blue-100 text-gray-900 border-2 border-brand-blue shadow-md'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {bank.bank_name}
                </button>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">
                <p>No banks available</p>
              </div>
            )}
          </div>
        </div>

        {/* Bank Details */}
        <div className="lg:col-span-2">
          {!selectedBank ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">Select a bank from the list to view details</p>
            </div>
          ) : bankDetails?.data ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-gradient-to-r from-brand-blue-50 to-brand-green-50 rounded-xl p-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  {bankDetails.data.bank_name}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Total Branches</p>
                    <p className="text-2xl font-bold text-brand-blue">
                      {bankDetails.data.branchCount || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Bank ID</p>
                    <p className="text-lg font-semibold text-gray-800">
                      #{bankDetails.data.id}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sample Branches */}
              {bankBranches?.data?.branches?.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-700 mb-4">
                    Sample Branches ({bankBranches.data.total} total)
                  </h4>
                  <div className="space-y-3">
                    {bankBranches.data.branches.map((branch) => (
                      <motion.div
                        key={branch.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all cursor-pointer"
                        onClick={() => handleBranchClick(branch.ifsc_code)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h5 className="font-semibold text-gray-800">{branch.branch_name}</h5>
                            <p className="text-sm text-gray-600 mt-1">
                              {branch.district}, {branch.state}
                            </p>
                          </div>
                          <span className="ml-4 bg-brand-blue-100 text-brand-blue-800 px-3 py-1 rounded text-sm font-mono">
                            {branch.ifsc_code}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  {bankBranches.data.total > 10 && (
                    <p className="text-sm text-gray-500 mt-4 text-center">
                      Showing 10 of {bankBranches.data.total} branches. Use search to find more.
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>Loading bank details...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

