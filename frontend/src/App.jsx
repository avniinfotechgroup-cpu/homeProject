import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import SEOHead from './components/SEOHead'
import Home from './pages/Home'
import SearchResults from './pages/SearchResults'
import BranchDetails from './pages/BranchDetails'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import AdminBranches from './pages/AdminBranches'
import AdminUpload from './pages/AdminUpload'
import AboutUs from './pages/AboutUs'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsAndConditions from './pages/TermsAndConditions'

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <SEOHead 
          title="Banks IFSC Code - Search Bank Branches by IFSC, Name, or Address"
          description="Search bank branches by IFSC code, bank name, or address. Find complete bank branch details with IFSC codes, addresses, and contact information."
          keywords="IFSC code, bank branch search, Banks IFSC Code, branch code, bank details, IFSC code search, bank directory"
        />
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            {/* SEO-friendly routes */}
            <Route path="/ifsc-code/:ifsc" element={<BranchDetails />} />
            <Route path="/search/ifsc-code/:ifsc" element={<SearchResults />} />
            <Route path="/search/bank-branches" element={<SearchResults />} />
            <Route path="/search/bank-branches/:state/:district" element={<SearchResults />} />
            <Route path="/search/location/:state/:district" element={<SearchResults />} />
            <Route path="/search/location" element={<SearchResults />} />
            {/* Legacy routes for backward compatibility */}
            <Route path="/search" element={<SearchResults />} />
            <Route path="/ifsc/:ifsc" element={<BranchDetails />} />
            <Route path="/branch/:ifsc" element={<BranchDetails />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/branches"
              element={
                <ProtectedRoute>
                  <AdminBranches />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/upload"
              element={
                <ProtectedRoute>
                  <AdminUpload />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Layout>
      </Router>
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: '#1f2937',
            color: '#fff',
          },
        }}
      />
    </QueryClientProvider>
  )
}

export default App

