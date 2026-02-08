import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { bankApi } from '../api/bankApi';
import toast from 'react-hot-toast';

export default function AdminUpload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const uploadMutation = useMutation({
    mutationFn: (file) => bankApi.uploadCSV(file),
    onSuccess: (data) => {
      toast.success(`Upload completed! ${data.data.success} successful, ${data.data.failed} failed`);
      if (data.data.errors?.length > 0) {
        toast.error(`${data.data.errors.length} rows had errors. Check the error list below.`);
      }
      setFile(null);
      setPreview(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Upload failed');
    }
  });

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      // Preview first few lines
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        const lines = text.split('\n').slice(0, 5);
        setPreview(lines.join('\n'));
      };
      reader.readAsText(selectedFile);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a CSV file');
      return;
    }
    uploadMutation.mutate(file);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Upload Bank Data (CSV)</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">CSV Format</h2>
          <p className="text-sm text-gray-600 mb-2">Your CSV file should have the following columns:</p>
          <code className="block bg-gray-100 p-3 rounded text-sm mb-4 text-gray-800">
            bank_name,branch_name,ifsc,address,state,district,status
          </code>
          <p className="text-sm text-gray-600">
            <strong>Required:</strong> bank_name, branch_name, ifsc, state, district<br />
            <strong>Optional:</strong> address, status (defaults to 'active' if not provided)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select CSV File
            </label>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          {preview && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Preview (first 5 lines)</label>
              <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto text-gray-800">
                {preview}
              </pre>
            </div>
          )}

          <button
            type="submit"
            disabled={!file || uploadMutation.isPending}
            className="w-full bg-brand-blue-50 text-gray-900 py-2 px-4 rounded-lg border-2 border-brand-blue hover:bg-brand-blue-100 transition disabled:opacity-50"
          >
            {uploadMutation.isPending ? 'Uploading...' : 'Upload CSV'}
          </button>
        </form>

        {uploadMutation.data?.data?.errors?.length > 0 && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-semibold text-red-800 mb-2">Errors ({uploadMutation.data.data.errors.length})</h3>
            <div className="max-h-60 overflow-y-auto">
              {uploadMutation.data.data.errors.slice(0, 20).map((error, index) => (
                <div key={index} className="text-sm text-red-700 mb-1">
                  Row: {JSON.stringify(error.row)} - {error.error}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

