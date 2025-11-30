import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Shield, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-white selection:bg-purple-500/30">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-50 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto border-b border-zinc-800/50">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Logo size={32} className="w-8 h-8" />
          <span className="font-bold text-xl tracking-tight">DeployVibe</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/">
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-6">
            <Shield className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-300">Privacy</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Privacy Policy
          </h1>
          <p className="text-xl text-zinc-400">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="prose prose-invert prose-lg max-w-none space-y-8 text-zinc-300"
        >
          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">1. Introduction</h2>
            <p className="text-zinc-400 leading-relaxed mb-4">
              DeployVibe ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, 
              use, disclose, and safeguard your information when you use our Service.
            </p>
            <p className="text-zinc-400 leading-relaxed">
              Please read this Privacy Policy carefully. By using the Service, you agree to the collection and use of information 
              in accordance with this policy.
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">2. Information We Collect</h2>
            
            <h3 className="text-xl font-semibold text-white mt-6 mb-3">2.1 Information You Provide</h3>
            <ul className="list-disc list-inside space-y-2 text-zinc-400 ml-4">
              <li><strong className="text-zinc-300">Account Information:</strong> Email address, username, profile information</li>
              <li><strong className="text-zinc-300">Authentication Credentials:</strong> OAuth tokens from third-party services (GitHub, Google)</li>
              <li><strong className="text-zinc-300">Integration Tokens:</strong> Encrypted API tokens for deployment providers (Vercel, Netlify, Cloudflare)</li>
              <li><strong className="text-zinc-300">Project Information:</strong> Repository URLs, project names, deployment configurations</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mt-6 mb-3">2.2 Automatically Collected Information</h3>
            <ul className="list-disc list-inside space-y-2 text-zinc-400 ml-4">
              <li>Device information (browser type, operating system)</li>
              <li>Usage data (pages visited, features used, time spent)</li>
              <li>IP address and general location information</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">3. How We Use Your Information</h2>
            <p className="text-zinc-400 leading-relaxed mb-4">We use the collected information for the following purposes:</p>
            <ul className="list-disc list-inside space-y-2 text-zinc-400 ml-4">
              <li>To provide, maintain, and improve the Service</li>
              <li>To authenticate and authorize your access to the Service</li>
              <li>To manage your deployments and integrate with third-party services</li>
              <li>To send you technical notices, updates, and support messages</li>
              <li>To respond to your comments, questions, and requests</li>
              <li>To monitor and analyze usage patterns and trends</li>
              <li>To detect, prevent, and address technical issues or fraudulent activity</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">4. Information Sharing and Disclosure</h2>
            
            <h3 className="text-xl font-semibold text-white mt-6 mb-3">4.1 Third-Party Services</h3>
            <p className="text-zinc-400 leading-relaxed mb-4">
              We share information with third-party services that you choose to integrate with:
            </p>
            <ul className="list-disc list-inside space-y-2 text-zinc-400 ml-4">
              <li><strong className="text-zinc-300">GitHub:</strong> Repository access, workflow management, commit information</li>
              <li><strong className="text-zinc-300">Vercel/Netlify/Cloudflare:</strong> Deployment configurations and API tokens</li>
              <li><strong className="text-zinc-300">Supabase:</strong> Authentication and database storage (encrypted)</li>
            </ul>

            <h3 className="text-xl font-semibold text-white mt-6 mb-3">4.2 Service Providers</h3>
            <p className="text-zinc-400 leading-relaxed">
              We may share your information with service providers who perform services on our behalf, such as hosting, analytics, 
              and customer support. These service providers are contractually obligated to protect your information.
            </p>

            <h3 className="text-xl font-semibold text-white mt-6 mb-3">4.3 Legal Requirements</h3>
            <p className="text-zinc-400 leading-relaxed">
              We may disclose your information if required by law or in response to valid requests by public authorities.
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">5. Data Security</h2>
            <p className="text-zinc-400 leading-relaxed mb-4">
              We implement appropriate technical and organizational security measures to protect your information, including:
            </p>
            <ul className="list-disc list-inside space-y-2 text-zinc-400 ml-4">
              <li>Encryption of sensitive data (API tokens) using industry-standard encryption methods</li>
              <li>Secure authentication through OAuth protocols</li>
              <li>Regular security audits and updates</li>
              <li>Access controls and authentication requirements</li>
              <li>Secure data transmission (HTTPS/TLS)</li>
            </ul>
            <p className="text-zinc-400 leading-relaxed mt-4">
              However, no method of transmission over the Internet or electronic storage is 100% secure. While we strive to use 
              commercially acceptable means to protect your information, we cannot guarantee absolute security.
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">6. Data Retention</h2>
            <p className="text-zinc-400 leading-relaxed mb-4">
              We retain your information for as long as necessary to provide the Service and fulfill the purposes outlined in this 
              Privacy Policy, unless a longer retention period is required or permitted by law.
            </p>
            <p className="text-zinc-400 leading-relaxed">
              When you delete your account, we will delete or anonymize your personal information, except where we are required 
              to retain it for legal purposes.
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">7. Your Rights and Choices</h2>
            <p className="text-zinc-400 leading-relaxed mb-4">You have the right to:</p>
            <ul className="list-disc list-inside space-y-2 text-zinc-400 ml-4">
              <li>Access and receive a copy of your personal information</li>
              <li>Rectify inaccurate or incomplete information</li>
              <li>Request deletion of your personal information</li>
              <li>Object to or restrict processing of your information</li>
              <li>Withdraw consent where processing is based on consent</li>
              <li>Export your data in a portable format</li>
            </ul>
            <p className="text-zinc-400 leading-relaxed mt-4">
              To exercise these rights, please contact us at{" "}
              <a href="mailto:june@nanumlab.com" className="text-purple-400 hover:text-purple-300 underline">
                june@nanumlab.com
              </a>
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">8. Cookies and Tracking Technologies</h2>
            <p className="text-zinc-400 leading-relaxed mb-4">
              We use cookies and similar tracking technologies to track activity on our Service and hold certain information. 
              Cookies are files with a small amount of data that are sent to your browser from a website and stored on your device.
            </p>
            <p className="text-zinc-400 leading-relaxed">
              You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do 
              not accept cookies, you may not be able to use some portions of our Service.
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">9. Children's Privacy</h2>
            <p className="text-zinc-400 leading-relaxed">
              Our Service is not intended for individuals under the age of 13. We do not knowingly collect personal information 
              from children under 13. If you are a parent or guardian and believe your child has provided us with personal information, 
              please contact us immediately.
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">10. International Data Transfers</h2>
            <p className="text-zinc-400 leading-relaxed">
              Your information may be transferred to and processed in countries other than your country of residence. These countries 
              may have data protection laws that are different from those in your country. By using the Service, you consent to the 
              transfer of your information to these countries.
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">11. Changes to This Privacy Policy</h2>
            <p className="text-zinc-400 leading-relaxed">
              We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy 
              on this page and updating the "Last updated" date. You are advised to review this Privacy Policy periodically for any changes.
            </p>
          </section>

          <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-white mb-4">12. Contact Us</h2>
            <p className="text-zinc-400 leading-relaxed">
              If you have any questions about this Privacy Policy, please contact us at:{" "}
              <a href="mailto:june@nanumlab.com" className="text-purple-400 hover:text-purple-300 underline">
                june@nanumlab.com
              </a>
            </p>
          </section>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-800/50 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Logo size={24} className="w-6 h-6" />
              <span className="font-bold text-lg">DeployVibe</span>
            </div>
            <div className="flex gap-6 text-sm text-zinc-400">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <Link to="/docs" className="hover:text-white transition-colors">Docs</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
              <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            </div>
          </div>
          <div className="mt-8 text-center text-sm text-zinc-500">
            <p>© 2025 DeployVibe. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

