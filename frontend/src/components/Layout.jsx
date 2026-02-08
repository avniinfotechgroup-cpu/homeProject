import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authUtils } from '../utils/auth';

export default function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const admin = authUtils.getAdmin();

  const handleLogout = () => {
    authUtils.logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center space-x-3">
              <img src="/logo.png" alt="Banks IFSC Code" className="h-12 md:h-14 w-auto object-contain" />
            </Link>
            <div className="flex gap-6 items-center">
              {!isAdmin && (
                <>
                  <Link 
                    to="/" 
                    className={`text-gray-700 hover:text-brand-blue font-medium transition-colors ${
                      location.pathname === '/' ? 'text-brand-blue border-b-2 border-brand-blue pb-1' : ''
                    }`}
                  >
                    Search
                  </Link>
                  <Link 
                    to="/admin/login" 
                    className="text-gray-700 hover:text-brand-blue font-medium transition-colors"
                  >
                    Admin
                  </Link>
                </>
              )}
              {isAdmin && admin && (
                <>
                  <Link 
                    to="/admin/dashboard" 
                    className={`text-gray-700 hover:text-brand-blue font-medium transition-colors ${
                      location.pathname === '/admin/dashboard' ? 'text-brand-blue' : ''
                    }`}
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/admin/branches" 
                    className={`text-gray-700 hover:text-brand-blue font-medium transition-colors ${
                      location.pathname === '/admin/branches' ? 'text-brand-blue' : ''
                    }`}
                  >
                    Manage Banks
                  </Link>
                  <Link 
                    to="/admin/upload" 
                    className={`text-gray-700 hover:text-brand-blue font-medium transition-colors ${
                      location.pathname === '/admin/upload' ? 'text-brand-blue' : ''
                    }`}
                  >
                    Upload CSV
                  </Link>
                  <span className="text-gray-600 font-medium">{admin.name}</span>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-red-50 text-red-700 border-2 border-red-500 rounded-lg hover:bg-red-100 transition-colors font-medium"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main>{children}</main>
      <footer className="bg-gray-100 border-t border-gray-200 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <Link to="/" className="inline-block mb-4">
                <img src="/logo.png" alt="Banks IFSC Code" className="h-10 w-auto object-contain" />
              </Link>
              <p className="text-gray-600 text-sm">
                Your trusted source for finding bank branch details, IFSC codes, and branch information across India.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4 text-gray-800">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/" className="hover:text-brand-blue transition-colors">Search by Bank Name</Link></li>
                <li><Link to="/" className="hover:text-brand-blue transition-colors">Search by IFSC Code</Link></li>
                <li><Link to="/" className="hover:text-brand-blue transition-colors">Search by Address</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-4 text-gray-800">Legal</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><Link to="/about" className="hover:text-brand-blue transition-colors">About Us</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-brand-blue transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms-and-conditions" className="hover:text-brand-blue transition-colors">Terms & Conditions</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-300 mt-8 pt-8 text-center text-sm text-gray-600">
            <p>&copy; {new Date().getFullYear()} Banks IFSC Code. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
