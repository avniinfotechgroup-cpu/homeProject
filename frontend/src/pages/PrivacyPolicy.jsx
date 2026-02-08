import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

export default function PrivacyPolicy() {
  return (
    <>
      <SEOHead
        title="Privacy Policy - Banks IFSC Code"
        description="Read our Privacy Policy to understand how Banks IFSC Code collects, uses, and protects your information."
        keywords="privacy policy, data protection, Banks IFSC Code"
      />
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
          <p className="text-sm text-gray-500 mb-8">Last updated: {new Date().toLocaleDateString('en-IN')}</p>
          
          <div className="prose prose-lg text-gray-600 space-y-6">
            <p className="text-lg leading-relaxed">
              At <strong>Banks IFSC Code</strong>, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our website.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">1. Information We Collect</h2>
            <p>
              Our website is designed to provide bank branch and IFSC code information. We may collect:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Usage Data:</strong> Information about how you use our website, including search queries, pages visited, and time spent on the site.</li>
              <li><strong>Device Information:</strong> Browser type, IP address, and device type for improving our service.</li>
              <li><strong>Admin Data:</strong> For admin users, we collect login credentials and session data to provide administrative access.</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">2. How We Use Your Information</h2>
            <p>
              We use the collected information to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide and maintain our search and lookup services</li>
              <li>Improve user experience and website performance</li>
              <li>Analyze usage patterns to enhance our offerings</li>
              <li>Ensure security and prevent misuse</li>
              <li>Comply with legal obligations</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">3. Data Sharing</h2>
            <p>
              We do not sell, trade, or rent your personal information to third parties. We may share information only when required by law or to protect our rights and safety.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">4. Cookies and Tracking</h2>
            <p>
              We may use cookies and similar technologies to enhance your experience. You can control cookie preferences through your browser settings.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">5. Data Security</h2>
            <p>
              We implement appropriate security measures to protect your information against unauthorized access, alteration, or destruction. However, no method of transmission over the internet is 100% secure.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">6. Third-Party Links</h2>
            <p>
              Our website may contain links to external sites such as Google Maps. We are not responsible for the privacy practices of these third-party websites.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">7. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify users of significant changes by posting the new policy on this page with an updated revision date.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">8. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy or our practices, please contact us through our website.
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
