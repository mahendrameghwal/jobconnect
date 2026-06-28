import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  useGetCandidateOfferLettersQuery,
  useAcceptOfferLetterMutation,
  useRejectOfferLetterMutation,
} from '../../app/api/OfferLetterApi';
import {
  FileTextOutlined,
  CalendarOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  ClockCircleOutlined,
  UserOutlined,
  BankOutlined,
  FilePdfOutlined,
  DownloadOutlined
} from '@ant-design/icons';

const CandidateOfferLettersSection = ({ candidateId }) => {
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');

  const { data: offerLetters = [], isLoading, error, refetch } = useGetCandidateOfferLettersQuery();
  
  // Debug logging
  console.log('Offer Letters Data:', { offerLetters, isLoading, error });
  const [acceptOffer, { isLoading: isAccepting }] = useAcceptOfferLetterMutation();
  const [rejectOffer, { isLoading: isRejecting }] = useRejectOfferLetterMutation();

  const handleAcceptOffer = async (offerId) => {
    try {
      await acceptOffer(offerId).unwrap();
      toast.success('Offer accepted successfully!');
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to accept offer');
    }
  };

  const handleRejectOffer = async (offerId) => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    try {
      await rejectOffer({ offerLetterId: offerId, reason: rejectReason }).unwrap();
      toast.success('Offer rejected');
      setRejectReason('');
      setSelectedOffer(null);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to reject offer');
    }
  };

  const generatePDF = async (offer) => {
    try {
      // Create a new window for PDF generation
      const printWindow = window.open('', '_blank');
      
      // Get the offer letter content
      const content = offer.content;
      
      // Create HTML for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Offer Letter - ${offer.dynamicData?.position || 'Position'}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              margin: 40px;
              color: #333;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #007bff;
              padding-bottom: 20px;
            }
            .company-name {
              font-size: 24px;
              font-weight: bold;
              color: #007bff;
              margin-bottom: 10px;
            }
            .offer-title {
              font-size: 20px;
              color: #333;
              margin-bottom: 20px;
            }
            .offer-details {
              background-color: #f8f9fa;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 10px;
              padding: 5px 0;
              border-bottom: 1px solid #e9ecef;
            }
            .detail-label {
              font-weight: bold;
              color: #495057;
            }
            .detail-value {
              color: #333;
            }
            .content {
              margin-top: 30px;
              line-height: 1.8;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              font-size: 12px;
              color: #6c757d;
              border-top: 1px solid #dee2e6;
              padding-top: 20px;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-name">${offer.dynamicData?.companyName || 'Company Name'}</div>
            <div class="offer-title">Job Offer Letter</div>
          </div>
          
          <div class="offer-details">
            <div class="detail-row">
              <span class="detail-label">Position:</span>
              <span class="detail-value">${offer.dynamicData?.position || 'Not specified'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Salary:</span>
              <span class="detail-value">${offer.dynamicData?.salary || 'To be discussed'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Start Date:</span>
              <span class="detail-value">${offer.dynamicData?.startDate || 'To be determined'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Location:</span>
              <span class="detail-value">${offer.dynamicData?.jobLocation || 'Not specified'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Work Hours:</span>
              <span class="detail-value">${offer.dynamicData?.workHours || 'Full-time'}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Department:</span>
              <span class="detail-value">${offer.dynamicData?.department || 'Not specified'}</span>
            </div>
          </div>
          
          <div class="content">
            ${content}
          </div>
          
          <div class="footer">
            <p>This offer letter was generated on ${new Date().toLocaleDateString()}</p>
            <p>Please review all terms and conditions carefully.</p>
          </div>
        </body>
        </html>
      `;
      
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      // Wait for content to load then print
      printWindow.onload = () => {
        printWindow.print();
      };
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF');
    }
  };

  const downloadPDF = async (offer) => {
    try {
      await generatePDF(offer);
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };

  const viewPDF = async (offer) => {
    try {
      setSelectedOffer(offer);
      setShowPdfViewer(true);
    } catch (error) {
      toast.error('Failed to open PDF viewer');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'text-gray-600 bg-gray-100';
      case 'sent': return 'text-blue-600 bg-blue-100';
      case 'viewed': return 'text-purple-600 bg-purple-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'accepted': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      case 'withdrawn': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'draft': return <FileTextOutlined />;
      case 'sent': return <EyeOutlined />;
      case 'viewed': return <EyeOutlined />;
      case 'pending': return <ClockCircleOutlined />;
      case 'accepted': return <CheckOutlined />;
      case 'rejected': return <CloseOutlined />;
      case 'expired': return <ClockCircleOutlined />;
      case 'withdrawn': return <CloseOutlined />;
      default: return <ClockCircleOutlined />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-6xl mb-4">⚠️</div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Failed to Load Offer Letters
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          {error?.data?.message || error?.message || 'An error occurred while loading offer letters.'}
        </p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FileTextOutlined className="text-2xl text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Offer Letters
          </h2>
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {offerLetters.length} offer{offerLetters.length !== 1 ? 's' : ''}
        </span>
      </div>

      {offerLetters.length === 0 ? (
        <div className="text-center py-12">
          <FileTextOutlined className="text-6xl text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No offer letters yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            When employers send you offer letters, they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {offerLetters.map((offer) => (
            <motion.div
              key={offer._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <BankOutlined className="text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {offer.dynamicData?.position || 'Position'}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(offer.status)}`}>
                      {getStatusIcon(offer.status)}
                      {offer.status.charAt(0).toUpperCase() + offer.status.slice(1)}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                    <div className="flex items-center gap-1">
                      <BankOutlined />
                      <span>{offer.dynamicData?.companyName || 'Company'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarOutlined />
                      <span>{offer.dynamicData?.salary || 'Salary not specified'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CalendarOutlined />
                      <span>Start: {formatDate(offer.dynamicData?.startDate || offer.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <UserOutlined />
                      <span>Manager: {offer.dynamicData?.hiringManager || 'Not specified'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <EnvironmentOutlined />
                      <span>{offer.dynamicData?.jobLocation || 'Location not specified'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedOffer(offer)}
                    className="flex items-center gap-1 px-3 py-1 text-sm text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 rounded-md transition-colors"
                  >
                    <EyeOutlined />
                    View Details
                  </button>

                  <button
                    onClick={() => viewPDF(offer)}
                    className="flex items-center gap-1 px-3 py-1 text-sm text-purple-600 hover:text-purple-700 border border-purple-200 hover:border-purple-300 rounded-md transition-colors"
                  >
                    <FilePdfOutlined />
                    View PDF
                  </button>

                  <button
                    onClick={() => downloadPDF(offer)}
                    className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-700 border border-gray-200 hover:border-gray-300 rounded-md transition-colors"
                  >
                    <DownloadOutlined />
                    Download
                  </button>

                  {(() => {
                    console.log('Offer status:', offer.status, 'Should show buttons:', (offer.status === 'sent' || offer.status === 'viewed'));
                    return (offer.status === 'sent' || offer.status === 'viewed');
                  })() && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAcceptOffer(offer._id)}
                        disabled={isAccepting}
                        className="flex items-center gap-1 px-3 py-1 text-sm text-green-600 hover:text-green-700 border border-green-200 hover:border-green-300 rounded-md transition-colors disabled:opacity-50"
                      >
                        <CheckOutlined />
                        Accept
                      </button>
                      <button
                        onClick={() => setSelectedOffer(offer)}
                        className="flex items-center gap-1 px-3 py-1 text-sm text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 rounded-md transition-colors"
                      >
                        <CloseOutlined />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Offer Details Modal */}
      {selectedOffer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Offer Letter Details
                </h3>
                <button
                  onClick={() => setSelectedOffer(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <CloseOutlined />
                </button>
              </div>

              <div className="space-y-6">
                {/* Company and Position Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Company
                    </label>
                    <p className="text-gray-900 dark:text-white">{selectedOffer.dynamicData?.companyName || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Position
                    </label>
                    <p className="text-gray-900 dark:text-white">{selectedOffer.dynamicData?.position || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Salary
                    </label>
                    <p className="text-gray-900 dark:text-white">{selectedOffer.dynamicData?.salary || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Start Date
                    </label>
                    <p className="text-gray-900 dark:text-white">{formatDate(selectedOffer.dynamicData?.startDate || selectedOffer.createdAt)}</p>
                  </div>
                </div>

                {/* Job Description */}
                {selectedOffer.dynamicData?.jobDescription && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Job Description
                    </label>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                        {selectedOffer.dynamicData.jobDescription}
                      </p>
                    </div>
                  </div>
                )}

                {/* Benefits */}
                {selectedOffer.dynamicData?.benefits && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Benefits
                    </label>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                        {selectedOffer.dynamicData.benefits}
                      </p>
                    </div>
                  </div>
                )}

                {/* Offer Letter Content */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Offer Letter
                  </label>
                  <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                    <div 
                      className="prose dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: selectedOffer.content }}
                    />
                  </div>
                </div>

                {/* Rejection Form */}
                {(selectedOffer.status === 'sent' || selectedOffer.status === 'viewed') && (
                  <div className="border-t pt-6">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                      Respond to Offer
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Reason for rejection (if rejecting)
                        </label>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                          rows={3}
                          placeholder="Please provide a reason for rejecting this offer..."
                        />
                      </div>
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => handleAcceptOffer(selectedOffer._id)}
                          disabled={isAccepting}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                        >
                          <CheckOutlined />
                          Accept Offer
                        </button>
                        <button
                          onClick={() => handleRejectOffer(selectedOffer._id)}
                          disabled={isRejecting || !rejectReason.trim()}
                          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                        >
                          <CloseOutlined />
                          Reject Offer
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {showPdfViewer && selectedOffer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-6xl w-full max-h-[95vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FilePdfOutlined />
                Offer Letter PDF - {selectedOffer.dynamicData?.position || 'Position'}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => downloadPDF(selectedOffer)}
                  className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-700 border border-gray-200 hover:border-gray-300 rounded-md transition-colors"
                >
                  <DownloadOutlined />
                  Download PDF
                </button>
                <button
                  onClick={() => setShowPdfViewer(false)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <CloseOutlined />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(95vh-80px)]">
              <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-lg">
                {/* PDF Header */}
                <div className="text-center mb-8 border-b-2 border-blue-500 pb-6">
                  <h1 className="text-3xl font-bold text-blue-600 mb-2">
                    {selectedOffer.dynamicData?.companyName || 'Company Name'}
                  </h1>
                  <h2 className="text-xl text-gray-700">Job Offer Letter</h2>
                </div>

                {/* Offer Details Table */}
                <div className="bg-gray-50 rounded-lg p-6 mb-8">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">Offer Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-600">Position:</span>
                      <span className="text-gray-800">{selectedOffer.dynamicData?.position || 'Not specified'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-600">Salary:</span>
                      <span className="text-gray-800">{selectedOffer.dynamicData?.salary || 'To be discussed'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-600">Start Date:</span>
                      <span className="text-gray-800">{selectedOffer.dynamicData?.startDate || 'To be determined'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-600">Location:</span>
                      <span className="text-gray-800">{selectedOffer.dynamicData?.jobLocation || 'Not specified'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-600">Work Hours:</span>
                      <span className="text-gray-800">{selectedOffer.dynamicData?.workHours || 'Full-time'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="font-medium text-gray-600">Department:</span>
                      <span className="text-gray-800">{selectedOffer.dynamicData?.department || 'Not specified'}</span>
                    </div>
                  </div>
                </div>

                {/* Offer Letter Content */}
                <div className="prose dark:prose-invert max-w-none">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Offer Letter Content</h3>
                  <div 
                    className="border border-gray-200 dark:border-gray-600 rounded-lg p-6 bg-white dark:bg-gray-800"
                    dangerouslySetInnerHTML={{ __html: selectedOffer.content }}
                  />
                </div>

                {/* Footer */}
                <div className="mt-8 text-center text-sm text-gray-500 border-t border-gray-200 pt-4">
                  <p>This offer letter was generated on {new Date().toLocaleDateString()}</p>
                  <p>Please review all terms and conditions carefully.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateOfferLettersSection;
