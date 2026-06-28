import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  useGetOfferLetterQuery,
  useAcceptOfferLetterMutation,
  useRejectOfferLetterMutation,
} from '../../../app/api/OfferLetterApi';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  UserOutlined,
  CompanyOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  MailOutlined,
  PhoneOutlined,
} from '@ant-design/icons';
import { format } from 'date-fns';

const OfferResponsePage = ({ action }) => {
  const { offerLetterId } = useParams();
  const navigate = useNavigate();
  const [rejectReason, setRejectReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: offerLetter, isLoading, error } = useGetOfferLetterQuery(offerLetterId);
  const [acceptOffer] = useAcceptOfferLetterMutation();
  const [rejectOffer] = useRejectOfferLetterMutation();

  useEffect(() => {
    if (offerLetter && action) {
      handleAction();
    }
  }, [offerLetter, action]);

  const handleAction = async () => {
    if (!offerLetter) return;

    setIsProcessing(true);

    try {
      if (action === 'accept') {
        if (window.confirm('Are you sure you want to accept this offer?')) {
          await acceptOffer(offerLetterId).unwrap();
          toast.success('Offer accepted successfully!');
        }
      } else if (action === 'reject') {
        const reason = window.prompt('Please provide a reason for rejecting this offer (optional):');
        await rejectOffer({ offerLetterId, reason: reason || '' }).unwrap();
        toast.success('Offer rejected successfully');
      }
      
      // Redirect to candidate dashboard or offer letters page
      navigate('/profile');
    } catch (error) {
      toast.error(error?.data?.message || `Failed to ${action} offer`);
    } finally {
      setIsProcessing(false);
    }
  };

  const isOfferExpired = (deadline) => {
    return new Date(deadline) < new Date();
  };

  const canRespond = (status, deadline) => {
    return (status === 'sent' || status === 'viewed') && !isOfferExpired(deadline);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading offer letter...</p>
        </div>
      </div>
    );
  }

  if (error || !offerLetter) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <FileTextOutlined className="text-6xl text-gray-400 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Offer Letter Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The offer letter you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  {action === 'accept' ? 'Accept Offer' : action === 'reject' ? 'Reject Offer' : 'Offer Letter'}
                </h1>
                <p className="text-blue-100">
                  {offerLetter.jobId?.title} at {offerLetter.employerId?.fullname || offerLetter.employerId?.name}
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-blue-100 mb-1">Response Deadline</div>
                <div className="text-lg font-semibold">
                  {format(new Date(offerLetter.deadline), 'MMM dd, yyyy')}
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Status Alert */}
            {!canRespond(offerLetter.status, offerLetter.deadline) && (
              <div className="mb-6 p-4 rounded-lg border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20">
                <div className="flex items-center">
                  <CloseCircleOutlined className="text-red-500 mr-2" />
                  <div>
                    <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                      {isOfferExpired(offerLetter.deadline) 
                        ? 'This offer has expired' 
                        : `This offer has been ${offerLetter.status}`
                      }
                    </h3>
                    <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                      {isOfferExpired(offerLetter.deadline)
                        ? 'The deadline for responding to this offer has passed.'
                        : 'You can no longer respond to this offer.'
                      }
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Processing Alert */}
            {isProcessing && (
              <div className="mb-6 p-4 rounded-lg border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900/20">
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Processing your response...
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Offer Letter Content */}
              <div className="lg:col-span-2">
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    Offer Letter
                  </h2>
                  <div 
                    className="prose dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: offerLetter.content }}
                  />
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Job Details */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    Job Details
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <UserOutlined className="text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400">Position:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {offerLetter.dynamicData?.position}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarOutlined className="text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400">Salary:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {offerLetter.dynamicData?.salary}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <EnvironmentOutlined className="text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400">Location:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {offerLetter.dynamicData?.jobLocation}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarOutlined className="text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400">Start Date:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {offerLetter.dynamicData?.startDate ? format(new Date(offerLetter.dynamicData.startDate), 'MMM dd, yyyy') : 'TBD'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Company Information */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    Company Information
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <CompanyOutlined className="text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400">Company:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {offerLetter.dynamicData?.companyName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserOutlined className="text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400">Manager:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {offerLetter.dynamicData?.hiringManager}
                      </span>
                    </div>
                    {offerLetter.dynamicData?.companyContactInfo && (
                      <div className="flex items-center gap-2">
                        <PhoneOutlined className="text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">Contact:</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {offerLetter.dynamicData.companyContactInfo}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Offer Status */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    Offer Status
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        offerLetter.status === 'accepted' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : offerLetter.status === 'rejected'
                          ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      }`}>
                        {offerLetter.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ClockCircleOutlined className="text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400">Deadline:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {format(new Date(offerLetter.deadline), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                    {offerLetter.sentAt && (
                      <div className="flex items-center gap-2">
                        <MailOutlined className="text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">Sent:</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {format(new Date(offerLetter.sentAt), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                {canRespond(offerLetter.status, offerLetter.deadline) && !isProcessing && (
                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        if (window.confirm('Are you sure you want to accept this offer?')) {
                          handleAction();
                        }
                      }}
                      className="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 font-medium"
                    >
                      <CheckCircleOutlined />
                      Accept Offer
                    </button>
                    <button
                      onClick={() => {
                        const reason = window.prompt('Please provide a reason for rejecting this offer (optional):');
                        if (reason !== null) {
                          setRejectReason(reason);
                          handleAction();
                        }
                      }}
                      className="w-full bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 font-medium"
                    >
                      <CloseCircleOutlined />
                      Reject Offer
                    </button>
                  </div>
                )}

                {/* Navigation */}
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => navigate('/profile')}
                    className="w-full bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Back to Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default OfferResponsePage;

