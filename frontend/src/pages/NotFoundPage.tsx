import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { RiShieldLine, RiArrowLeftLine } from 'react-icons/ri';

export default function NotFoundPage() {
  return (
    <div className="fixed inset-0 bg-bg-primary flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6 max-w-md"
      >
        <motion.div
          animate={{ rotate: [0, -5, 5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="flex justify-center"
        >
          <RiShieldLine className="text-8xl text-border" />
        </motion.div>

        <div>
          <p className="text-brand-primary font-mono text-sm mb-2">ERROR 404</p>
          <h1 className="text-3xl font-display font-bold text-text-primary mb-3">
            Page Not Found
          </h1>
          <p className="text-text-muted text-sm">
            This route doesn't exist in the PhishGuard system.
          </p>
        </div>

        <Link to="/dashboard" className="btn-primary inline-flex">
          <RiArrowLeftLine />
          Back to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
