import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

export default function TermsAndConditions() {
  return (
    <>
      <SEOHead
        title="Terms & Conditions - Banks IFSC Code"
        description="Read the Terms and Conditions for using Banks IFSC Code website and services."
        keywords="terms and conditions, terms of use, Banks IFSC Code"
      />
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Terms & Conditions</h1>
          <p className="text-sm text-gray-500 mb-8">Last updated: {new Date().toLocaleDateString('en-IN')}</p>
          
          <div className="prose prose-lg text-gray-600 space-y-6">
            <p className="text-lg leading-relaxed">
              Welcome to <strong>Banks IFSC Code</strong>. By accessing and using this website, you agree to be bound by these Terms and Conditions. Please read them carefully.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">1. Acceptance of Terms</h2>
            <p>
              By using our website and services, you acknowledge that you have read, understood, and agree to comply with these Terms and Conditions. If you do not agree with any part of these terms, please do not use our website.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">2. Use of Service</h2>
            <p>
              Banks IFSC Code provides information about bank branches, IFSC codes, and related details for informational purposes. You may use our search and lookup features for personal or business purposes. You agree to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Use the service only for lawful purposes</li>
              <li>Not attempt to access or interfere with our systems, data, or security</li>
              <li>Not use the service for any fraudulent or misleading activity</li>
              <li>Not scrape, copy, or redistribute our data without permission</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">3. Accuracy of Information</h2>
            <p>
              We strive to provide accurate and up-to-date bank branch information. However, we do not guarantee the completeness, accuracy, or timeliness of the data. Always verify IFSC codes and branch details with your bank before making financial transactions. We are not liable for any losses arising from reliance on the information provided on this website.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">4. Intellectual Property</h2>
            <p>
              The content, design, logo, and layout of this website are owned by Banks IFSC Code or our licensors. You may not reproduce, distribute, or create derivative works without our prior written consent. Bank names, logos, and related information may be trademarks of their respective owners.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">5. Disclaimer of Warranties</h2>
            <p>
              Our website and services are provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, either express or implied. We disclaim all warranties, including but not limited to implied warranties of merchantability, fitness for a particular purpose, and non-infringement.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">6. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, Banks IFSC Code shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our website or services. This includes any damages resulting from errors in IFSC codes, failed transactions, or reliance on the information provided.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">7. Third-Party Services</h2>
            <p>
              Our website may include links to third-party services such as Google Maps. We do not control these services and are not responsible for their content, privacy practices, or terms. Your use of third-party services is at your own risk.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">8. Modifications</h2>
            <p>
              We reserve the right to modify these Terms and Conditions at any time. Changes will be effective upon posting on this page. Your continued use of the website after changes constitutes acceptance of the modified terms.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">9. Governing Law</h2>
            <p>
              These Terms and Conditions shall be governed by and construed in accordance with the laws of India. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the courts in India.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">10. Contact</h2>
            <p>
              For any questions regarding these Terms and Conditions, please contact us through our website.
            </p>

            <div className="pt-8">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand-blue-50 text-gray-900 rounded-lg border-2 border-brand-blue hover:bg-brand-blue-100 transition font-medium"
              >
                <span>←</span> Back to Search
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
