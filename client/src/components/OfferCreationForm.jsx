import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  useGetTemplatesQuery,
  useCreateOfferLetterMutation,
  useGetOfferLetterQuery,
} from '../../app/api/OfferLetterApi';
import { useJobdetailWithCandidateQuery } from '../../app/api/JobApi';
import { 
  UserOutlined, 
  CalendarOutlined, 
  DollarOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  FileTextOutlined,
  EyeOutlined,
  SendOutlined,
  SaveOutlined
} from '@ant-design/icons';

const OfferCreationForm = ({ jobId, candidateId, onSuccess, onCancel }) => {
  const [step, setStep] = useState(1); // 1: Template Selection, 2: Data Entry, 3: Preview
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [offerData, setOfferData] = useState({
    templateId: '',
    jobId: jobId || '',
    candidateId: candidateId || '',
    dynamicData: {
      employeeName: '',
      position: '',
      salary: '',
      startDate: '',
      department: '',
      jobDescription: '',
      workHours: '',
      companyName: '',
      companyAddress: '',
      hiringManager: '',
      companyContactInfo: '',
      offerValidityPeriod: '7 days',
      confidentialityClauses: '',
      nonCompeteClause: '',
      leavePolicy: '',
      relocationAssistance: '',
      signingBonus: '',
      stockOptions: '',
      jobLocation: '',
      employeeNumber: '',
      benefits: ''
    },
    deadline: '',
    notes: ''
  });
  const [previewContent, setPreviewContent] = useState('');

  const { data: templates = [], isLoading: templatesLoading } = useGetTemplatesQuery();
  const { data: jobDetail } = useJobdetailWithCandidateQuery(jobId);
  const [createOfferLetter, { isLoading: isCreating }] = useCreateOfferLetterMutation();

  // Auto-fill data when job and candidate are available
  useEffect(() => {
    if (jobDetail?.job && jobDetail?.candidate) {
      const job = jobDetail.job;
      const candidate = jobDetail.candidate;
      
      setOfferData(prev => ({
        ...prev,
        dynamicData: {
          ...prev.dynamicData,
          employeeName: candidate.fullname || candidate.name || '',
          position: job.title || '',
          salary: job.salary || '',
          department: job.department || '',
          jobDescription: job.description || '',
          workHours: job.workHours || 'Full-time',
          companyName: job.companyName || '',
          companyAddress: job.location || '',
          jobLocation: job.location || '',
          benefits: job.benefits || 'Standard benefits package',
          startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 weeks from now
          hiringManager: 'Hiring Manager',
          companyContactInfo: 'Contact HR Department',
          offerValidityPeriod: '7 days',
          employeeNumber: 'TBD'
        }
      }));
    }
  }, [jobDetail]);

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setOfferData(prev => ({
      ...prev,
      templateId: template._id
    }));
    setStep(2);
  };

  const handleDataChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setOfferData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setOfferData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const generatePreview = () => {
    if (!selectedTemplate) return;
    
    let content = selectedTemplate.htmlContent;
    const placeholders = {
      '{{employeeName}}': offerData.dynamicData.employeeName,
      '{{position}}': offerData.dynamicData.position,
      '{{salary}}': offerData.dynamicData.salary,
      '{{startDate}}': offerData.dynamicData.startDate,
      '{{department}}': offerData.dynamicData.department,
      '{{jobDescription}}': offerData.dynamicData.jobDescription,
      '{{workHours}}': offerData.dynamicData.workHours,
      '{{companyName}}': offerData.dynamicData.companyName,
      '{{companyAddress}}': offerData.dynamicData.companyAddress,
      '{{hiringManager}}': offerData.dynamicData.hiringManager,
      '{{companyContactInfo}}': offerData.dynamicData.companyContactInfo,
      '{{offerValidityPeriod}}': offerData.dynamicData.offerValidityPeriod,
      '{{confidentialityClauses}}': offerData.dynamicData.confidentialityClauses,
      '{{nonCompeteClause}}': offerData.dynamicData.nonCompeteClause,
      '{{leavePolicy}}': offerData.dynamicData.leavePolicy,
      '{{relocationAssistance}}': offerData.dynamicData.relocationAssistance,
      '{{signingBonus}}': offerData.dynamicData.signingBonus,
      '{{stockOptions}}': offerData.dynamicData.stockOptions,
      '{{jobLocation}}': offerData.dynamicData.jobLocation,
      '{{employeeNumber}}': offerData.dynamicData.employeeNumber,
      '{{benefits}}': offerData.dynamicData.benefits
    };

    Object.entries(placeholders).forEach(([placeholder, value]) => {
      content = content.replace(new RegExp(placeholder, 'g'), value || placeholder);
    });

    setPreviewContent(content);
    setStep(3);
  };

  const handleCreateOffer = async () => {
    try {
      const result = await createOfferLetter(offerData).unwrap();
      toast.success('Offer letter created successfully!');
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to create offer letter');
    }
  };

  const renderTemplateSelection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Select Template
        </h3>
        {templatesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-8">
            <FileTextOutlined className="text-4xl text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              No templates available. Please create a template first.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.isArray(templates) && templates.map((template) => (
              <motion.div
                key={template._id}
                whileHover={{ scale: 1.02 }}
                className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 cursor-pointer hover:border-blue-500 transition-colors"
                onClick={() => handleTemplateSelect(template)}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {template.name}
                  </h4>
                  {template.isDefault && (
                    <span className="text-xs bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded-full">
                      Default
                    </span>
                  )}
                </div>
                {template.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                    {template.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>{template.category}</span>
                  <span>{template.usageCount} uses</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderDataEntry = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Fill Offer Details
        </h3>
        <button
          onClick={() => setStep(1)}
          className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← Back to Templates
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
            <UserOutlined />
            Basic Information
          </h4>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Employee Name *
            </label>
            <input
              type="text"
              value={offerData.dynamicData.employeeName}
              onChange={(e) => handleDataChange('dynamicData.employeeName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Position *
            </label>
            <input
              type="text"
              value={offerData.dynamicData.position}
              onChange={(e) => handleDataChange('dynamicData.position', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Salary *
            </label>
            <input
              type="text"
              value={offerData.dynamicData.salary}
              onChange={(e) => handleDataChange('dynamicData.salary', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              placeholder="e.g., $50,000 - $60,000 annually"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Start Date *
            </label>
            <input
              type="date"
              value={offerData.dynamicData.startDate}
              onChange={(e) => handleDataChange('dynamicData.startDate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Department
            </label>
            <input
              type="text"
              value={offerData.dynamicData.department}
              onChange={(e) => handleDataChange('dynamicData.department', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Work Hours
            </label>
            <select
              value={offerData.dynamicData.workHours}
              onChange={(e) => handleDataChange('dynamicData.workHours', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
        </div>

        {/* Company Information */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
            <EnvironmentOutlined />
            Company Information
          </h4>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Company Name *
            </label>
            <input
              type="text"
              value={offerData.dynamicData.companyName}
              onChange={(e) => handleDataChange('dynamicData.companyName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Company Address
            </label>
            <textarea
              value={offerData.dynamicData.companyAddress}
              onChange={(e) => handleDataChange('dynamicData.companyAddress', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Job Location
            </label>
            <input
              type="text"
              value={offerData.dynamicData.jobLocation}
              onChange={(e) => handleDataChange('dynamicData.jobLocation', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Hiring Manager
            </label>
            <input
              type="text"
              value={offerData.dynamicData.hiringManager}
              onChange={(e) => handleDataChange('dynamicData.hiringManager', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Company Contact Info
            </label>
            <input
              type="text"
              value={offerData.dynamicData.companyContactInfo}
              onChange={(e) => handleDataChange('dynamicData.companyContactInfo', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Employee Number
            </label>
            <input
              type="text"
              value={offerData.dynamicData.employeeNumber}
              onChange={(e) => handleDataChange('dynamicData.employeeNumber', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
          <FileTextOutlined />
          Additional Information
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Job Description
            </label>
            <textarea
              value={offerData.dynamicData.jobDescription}
              onChange={(e) => handleDataChange('dynamicData.jobDescription', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Benefits
            </label>
            <textarea
              value={offerData.dynamicData.benefits}
              onChange={(e) => handleDataChange('dynamicData.benefits', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              rows={4}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Signing Bonus
            </label>
            <input
              type="text"
              value={offerData.dynamicData.signingBonus}
              onChange={(e) => handleDataChange('dynamicData.signingBonus', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              placeholder="e.g., $5,000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Stock Options
            </label>
            <input
              type="text"
              value={offerData.dynamicData.stockOptions}
              onChange={(e) => handleDataChange('dynamicData.stockOptions', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              placeholder="e.g., 100 shares"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Relocation Assistance
            </label>
            <input
              type="text"
              value={offerData.dynamicData.relocationAssistance}
              onChange={(e) => handleDataChange('dynamicData.relocationAssistance', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              placeholder="e.g., $10,000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Offer Validity Period
            </label>
            <select
              value={offerData.dynamicData.offerValidityPeriod}
              onChange={(e) => handleDataChange('dynamicData.offerValidityPeriod', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
            >
              <option value="3 days">3 days</option>
              <option value="7 days">7 days</option>
              <option value="14 days">14 days</option>
              <option value="30 days">30 days</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Leave Policy
            </label>
            <textarea
              value={offerData.dynamicData.leavePolicy}
              onChange={(e) => handleDataChange('dynamicData.leavePolicy', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Confidentiality Clauses
            </label>
            <textarea
              value={offerData.dynamicData.confidentialityClauses}
              onChange={(e) => handleDataChange('dynamicData.confidentialityClauses', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              rows={3}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Non-compete Clause
          </label>
          <textarea
            value={offerData.dynamicData.nonCompeteClause}
            onChange={(e) => handleDataChange('dynamicData.nonCompeteClause', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
            rows={3}
          />
        </div>
      </div>

      {/* Deadline and Notes */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
          <CalendarOutlined />
          Offer Details
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Response Deadline *
            </label>
            <input
              type="datetime-local"
              value={offerData.deadline}
              onChange={(e) => handleDataChange('deadline', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notes
            </label>
            <textarea
              value={offerData.notes}
              onChange={(e) => handleDataChange('notes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              rows={3}
              placeholder="Additional notes or instructions..."
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <button
          onClick={() => setStep(1)}
          className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Back
        </button>
        <button
          onClick={generatePreview}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <EyeOutlined />
          Preview Offer
        </button>
      </div>
    </div>
  );

  const renderPreview = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Preview Offer Letter
        </h3>
        <button
          onClick={() => setStep(2)}
          className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← Back to Edit
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div 
          className="prose dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: previewContent }}
        />
      </div>

      <div className="flex justify-end gap-4">
        <button
          onClick={() => setStep(2)}
          className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Back to Edit
        </button>
        <button
          onClick={handleCreateOffer}
          disabled={isCreating}
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          <SaveOutlined />
          {isCreating ? 'Creating...' : 'Create Offer Letter'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Create Offer Letter
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Step {step} of 3: {step === 1 ? 'Select Template' : step === 2 ? 'Fill Details' : 'Preview & Create'}
            </p>
          </div>
          {onCancel && (
            <button
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center">
            {[1, 2, 3].map((stepNumber) => (
              <React.Fragment key={stepNumber}>
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                  step >= stepNumber 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}>
                  {stepNumber}
                </div>
                {stepNumber < 3 && (
                  <div className={`flex-1 h-1 mx-2 ${
                    step > stepNumber 
                      ? 'bg-blue-600' 
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Step Content */}
        {step === 1 && renderTemplateSelection()}
        {step === 2 && renderDataEntry()}
        {step === 3 && renderPreview()}
      </div>
    </div>
  );
};

export default OfferCreationForm;

