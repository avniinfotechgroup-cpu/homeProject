import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  {
    question: 'What is an IFSC Code?',
    answer: 'IFSC (Indian Financial System Code) is an 11-character alphanumeric code that uniquely identifies a bank branch participating in the NEFT, RTGS, and IMPS systems. The format is: AAAA0BBBBBB where AAAA represents the bank code, 0 is a fixed digit, and BBBBBB is the branch code.'
  },
  {
    question: 'How to find IFSC code of a bank branch?',
    answer: 'You can find IFSC code by: 1) Searching by bank name, state, and district on our platform, 2) Entering the IFSC code directly if you know it, 3) Searching by address (state, district, and area name), 4) Checking your bank passbook or cheque book where IFSC code is usually printed.'
  },
  {
    question: 'What is the difference between IFSC code and branch code?',
    answer: 'IFSC code is the complete 11-character code that identifies a bank branch. Branch code is the last 6 characters of the IFSC code. For example, in IFSC code "SBIN0001234", "SBIN" is the bank code, "0" is a fixed digit, and "001234" is the branch code.'
  },
  {
    question: 'Can I use IFSC code for online money transfer?',
    answer: 'Yes, IFSC code is essential for online money transfers through NEFT (National Electronic Funds Transfer), RTGS (Real Time Gross Settlement), and IMPS (Immediate Payment Service). You need the beneficiary\'s account number and IFSC code to transfer money.'
  },
  {
    question: 'Is IFSC code same for all branches of a bank?',
    answer: 'No, each bank branch has a unique IFSC code. Even branches of the same bank in different locations will have different IFSC codes. The first 4 characters (bank code) remain the same for all branches of a particular bank, but the branch code (last 6 characters) is unique to each branch.'
  },
  {
    question: 'What if I enter wrong IFSC code?',
    answer: 'If you enter an incorrect IFSC code, the money transfer will fail and the amount will be credited back to your account. However, if the IFSC code exists but belongs to a different branch, the money might be transferred to the wrong account. Always verify the IFSC code and beneficiary details before initiating a transfer.'
  },
  {
    question: 'How to verify IFSC code?',
    answer: 'You can verify IFSC code by: 1) Using our search tool to check if the IFSC code exists and matches the branch details, 2) Contacting your bank directly, 3) Checking the official RBI website, 4) Verifying through your bank\'s mobile app or internet banking portal.'
  },
  {
    question: 'What information do I need for bank branch search?',
    answer: 'You can search for bank branches using: 1) Bank name, state, district, and branch name, 2) IFSC code directly, 3) State, district, and address keyword. The more information you provide, the more accurate your search results will be.'
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">
        Frequently Asked Questions
      </h2>
      <p className="text-gray-600 mb-8">
        Common questions about IFSC codes and bank branch search
      </p>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-xl overflow-hidden"
          >
            <button
              onClick={() => toggleFAQ(index)}
              className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
            >
              <span className="font-semibold text-gray-800 pr-4">
                {faq.question}
              </span>
              <motion.span
                animate={{ rotate: openIndex === index ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="text-brand-blue text-xl flex-shrink-0"
              >
                ▼
              </motion.span>
            </button>
            <AnimatePresence>
              {openIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 py-4 bg-gray-50 text-gray-700 leading-relaxed">
                    {faq.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}




