import React from 'react';
import { HelpCircle, MessageCircle, FileText, ExternalLink, Mail, Phone, Clock } from 'lucide-react';

const AdminSupport: React.FC = () => {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Support</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Help center and platform documentation</p>
      </div>

      {/* Quick Help */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
          <div className="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-4">
            <FileText size={24} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Documentation</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">API docs, platform guides, and integration references</p>
          <a href="#" className="text-sm text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline">
            View Docs <ExternalLink size={14} />
          </a>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
          <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
            <MessageCircle size={24} className="text-green-600 dark:text-green-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Live Chat</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Get instant help from our support team</p>
          <p className="text-sm text-slate-400 dark:text-slate-500 flex items-center gap-1"><Clock size={14} /> Mon–Fri, 9am–6pm IST</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors">
          <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4">
            <Mail size={24} className="text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Email Support</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">Send a detailed inquiry for complex issues</p>
          <a href="mailto:support@nexgen.com" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
            support@nexgen.com
          </a>
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <HelpCircle size={20} className="text-indigo-600 dark:text-indigo-400" />
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {[
            {
              q: 'How do I approve a new recruiter registration?',
              a: 'Navigate to the Verifications page and click "Approve" on the pending recruiter. They will receive an email notification once activated.'
            },
            {
              q: 'How do job postings get approved?',
              a: 'All new job postings go to the "Job Postings" page with "Pending" status. You can approve or reject them. Recruiters are notified via email.'
            },
            {
              q: 'Can I suspend a previously verified recruiter?',
              a: 'Yes. Go to the Recruiters page and click "Suspend" next to any active recruiter. This will deactivate their account and prevent job posting.'
            },
            {
              q: 'How are email notifications sent?',
              a: 'The platform uses Gmail SMTP to send emails for status changes, verifications, interview scheduling, and other important events. Configuration is in the Settings page.'
            },
            {
              q: 'What application statuses exist?',
              a: 'The pipeline is: Applied → Shortlisted → Interview Mail Sent → Hired. Applicants can be Rejected at any stage. Each status change sends an email notification.'
            },
            {
              q: 'How do I view system statistics?',
              a: 'The Dashboard page shows key metrics including total recruiters, applicants, jobs, pending verifications, and recent platform activity.'
            },
          ].map((faq, i) => (
            <details key={i} className="group">
              <summary className="flex items-center justify-between cursor-pointer py-2 text-sm font-medium text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                {faq.q}
                <svg className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <p className="text-sm text-slate-600 dark:text-slate-400 pb-2 pl-1">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* Contact Card */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
        <h3 className="font-semibold text-lg mb-1">Need more help?</h3>
        <p className="text-indigo-100 text-sm mb-4">Our team is here to help you manage the platform effectively.</p>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Mail size={16} />
            <span>admin@nexgen.com</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} />
            <span>+91 1800-NEXGEN</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSupport;
