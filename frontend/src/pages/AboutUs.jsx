import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

export default function AboutUs() {
  return (
    <>
      <SEOHead
        title="About Us - Banks IFSC Code"
        description="Learn about Banks IFSC Code - your trusted platform for finding bank branch details, IFSC codes, and branch information across India."
        keywords="about us, Banks IFSC Code, IFSC code search, bank branch directory"
      />
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">About Us</h1>
          
          <div className="prose prose-lg text-gray-600 space-y-6">
            <p className="text-lg leading-relaxed">
              <strong>Banks IFSC Code</strong> is your trusted platform for finding accurate bank branch details, IFSC codes, and branch information across India. We help individuals and businesses locate bank branches quickly and easily for seamless online money transfers, NEFT, RTGS, and IMPS transactions.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">Our Mission</h2>
            <p>
              Our mission is to simplify the process of finding bank branch information. Whether you need an IFSC code for a fund transfer, want to locate a branch near you, or need complete branch details for documentation, we provide reliable and up-to-date information at your fingertips.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">What We Offer</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Search by IFSC code for instant branch details</li>
              <li>Search by bank name with state and district filters</li>
              <li>Search by location (state, district, or address keyword)</li>
              <li>Comprehensive branch information including address, contact details, and status</li>
              <li>Direct links to view branch location on Google Maps</li>
              <li>Accurate data sourced from official bank records</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">Why Choose Us</h2>
            <p>
              We understand how critical accurate IFSC codes are for financial transactions. Incorrect IFSC codes can delay or fail your transfers. Our database is regularly updated to ensure you get the most current information. Our search is fast, free, and easy to use—no registration required.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8">Contact</h2>
            <p>
              If you have any questions or feedback, we would love to hear from you. Use our search features and let us know if you find any discrepancies—we are committed to improving our service for all users.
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
