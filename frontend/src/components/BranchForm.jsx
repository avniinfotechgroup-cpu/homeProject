import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bankApi } from '../api/bankApi';
import toast from 'react-hot-toast';

export default function BranchForm({ branch, onClose }) {
  const [formData, setFormData] = useState({
    bank_name: '',
    branch_name: '',
    ifsc_code: '',
    address: '',
    state: '',
    district: '',
    status: 'active'
  });

  const queryClient = useQueryClient();

  const { data: statesData } = useQuery({
    queryKey: ['states'],
    queryFn: () => bankApi.getStates()
  });

  const { data: districtsData, refetch: refetchDistricts } = useQuery({
    queryKey: ['districts', formData.state],
    queryFn: () => bankApi.getDistricts(formData.state),
    enabled: !!formData.state
  });

  useEffect(() => {
    if (branch) {
      setFormData({
        bank_name: branch.bank?.bank_name || '',
        branch_name: branch.branch_name || '',
        ifsc_code: branch.ifsc_code || '',
        address: branch.address || '',
        state: branch.state || '',
        district: branch.district || '',
        status: branch.status || 'active'
      });
    }
  }, [branch]);

  const createMutation = useMutation({
    mutationFn: (data) => bankApi.createBranch(data),
    onSuccess: () => {
      toast.success('Branch created successfully');
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create branch');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => bankApi.updateBranch(id, data),
    onSuccess: () => {
      toast.success('Branch updated successfully');
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to update branch');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (branch) {
      updateMutation.mutate({ id: branch.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{branch ? 'Edit Branch' : 'Add New Branch'}</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bank Name *</label>
              <input
                type="text"
                value={formData.bank_name}
                onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Branch Name *</label>
              <input
                type="text"
                value={formData.branch_name}
                onChange={(e) => setFormData({ ...formData, branch_name: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">IFSC Code *</label>
              <input
                type="text"
                value={formData.ifsc_code}
                onChange={(e) => setFormData({ ...formData, ifsc_code: e.target.value.toUpperCase() })}
                required
                pattern="[A-Z]{4}0[A-Z0-9]{6}"
                maxLength={11}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue font-mono"
              />
              <p className="text-xs text-gray-500 mt-1">Format: ABCD0XXXXXX</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                <select
                  value={formData.state}
                  onChange={(e) => {
                    setFormData({ ...formData, state: e.target.value, district: '' });
                    refetchDistricts();
                  }}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue"
                >
                  <option value="">Select State</option>
                  {statesData?.data?.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">District *</label>
                <select
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  required
                  disabled={!formData.state}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue disabled:bg-gray-100"
                >
                  <option value="">Select District</option>
                  {districtsData?.data?.map((district) => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-blue"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="px-4 py-2 bg-brand-blue-50 text-gray-900 rounded-lg border-2 border-brand-blue hover:bg-brand-blue-100 disabled:opacity-50"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? 'Saving...'
                  : branch
                  ? 'Update'
                  : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

