import React, { useState } from 'react';
import { motion } from 'framer-motion';
import OfferLetterTemplates from './OfferLetterTemplates';
import OfferCreationForm from './OfferCreationForm';
import CandidateOfferLettersSection from './CandidateOfferLettersSection';
import OfferLetterDashboard from './OfferLetterDashboard';
import {
  FileTextOutlined,
  UserOutlined,
  BarChartOutlined,
  SendOutlined,
  PlusOutlined,
} from '@ant-design/icons';

const OfferLetterSection = ({ isOrg, currentUser }) => {
  const [activeTab, setActiveTab] = useState('templates');

  const tabs = isOrg
    ? [
        { key: 'templates', label: 'Templates', icon: <FileTextOutlined /> },
        { key: 'dashboard', label: 'Dashboard', icon: <BarChartOutlined /> },
      ]
    : [{ key: 'offers', label: 'My Offers', icon: <FileTextOutlined /> }];

  const renderContent = () => {
    switch (activeTab) {
      case 'templates':
        return <OfferLetterTemplates />;
      case 'create':
        return <OfferCreationForm />;
      case 'dashboard':
        return <OfferLetterDashboard />;
      case 'offers':
        return <CandidateOfferLettersSection />;
      default:
        return <OfferLetterTemplates />;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Offer Letter Management
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {isOrg
                ? 'Create and manage offer letter templates and send offers to candidates'
                : 'View and respond to your job offers'}
            </p>
          </div>
          {isOrg && activeTab === 'templates' && (
            <button
              onClick={() => setActiveTab('create')}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PlusOutlined />
              Create Template
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="p-0">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {renderContent()}
        </motion.div>
      </div>
    </div>
  );
};

export default OfferLetterSection;
