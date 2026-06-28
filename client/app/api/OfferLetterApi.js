import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const offerLetterApi = createApi({
  reducerPath: 'offerLetterApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER_URL}/offer-letter`,
    credentials: 'include',
  }),
  tagTypes: ['OfferLetterTemplate', 'OfferLetter', 'OfferLetterStats'],
  endpoints: (builder) => ({
    // ==================== TEMPLATE MANAGEMENT ====================

    // Get all templates for employer
    getTemplates: builder.query({
      query: (params = {}) => ({
        url: '/templates',
        params,
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: ['OfferLetterTemplate'],
    }),

    // Get single template
    getTemplate: builder.query({
      query: (templateId) => `/templates/${templateId}`,
      transformResponse: (response) => response?.data ?? response,
      providesTags: (result, error, templateId) => [
        { type: 'OfferLetterTemplate', id: templateId },
      ],
    }),

    // Create new template
    createTemplate: builder.mutation({
      query: (templateData) => ({
        url: '/templates',
        method: 'POST',
        body: templateData,
      }),
      invalidatesTags: ['OfferLetterTemplate'],
    }),

    // Update template
    updateTemplate: builder.mutation({
      query: ({ templateId, ...templateData }) => ({
        url: `/templates/${templateId}`,
        method: 'PUT',
        body: templateData,
      }),
      invalidatesTags: (result, error, { templateId }) => [
        { type: 'OfferLetterTemplate', id: templateId },
        'OfferLetterTemplate',
      ],
    }),

    // Delete template
    deleteTemplate: builder.mutation({
      query: (templateId) => ({
        url: `/templates/${templateId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['OfferLetterTemplate'],
    }),

    // Set default template
    setDefaultTemplate: builder.mutation({
      query: (templateId) => ({
        url: `/templates/${templateId}/set-default`,
        method: 'PATCH',
      }),
      invalidatesTags: ['OfferLetterTemplate'],
    }),

    // ==================== OFFER LETTER MANAGEMENT ====================

    // Create offer letter from template
    createOfferLetter: builder.mutation({
      query: (offerData) => ({
        url: '/',
        method: 'POST',
        body: offerData,
      }),
      invalidatesTags: ['OfferLetter', 'OfferLetterStats'],
    }),

    // Send offer letter to candidate
    sendOfferLetter: builder.mutation({
      query: (offerLetterId) => ({
        url: `/${offerLetterId}/send`,
        method: 'POST',
      }),
      invalidatesTags: ['OfferLetter', 'OfferLetterStats'],
    }),

    // Get offer letters for employer
    getEmployerOfferLetters: builder.query({
      query: (params = {}) => ({
        url: '/employer',
        params,
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: ['OfferLetter'],
    }),

    // Get single offer letter
    getOfferLetter: builder.query({
      query: (offerLetterId) => `/${offerLetterId}`,
      transformResponse: (response) => response?.data ?? response,
      providesTags: (result, error, offerLetterId) => [
        { type: 'OfferLetter', id: offerLetterId },
      ],
    }),

    // Update offer letter (draft only)
    updateOfferLetter: builder.mutation({
      query: ({ offerLetterId, ...updateData }) => ({
        url: `/${offerLetterId}`,
        method: 'PUT',
        body: updateData,
      }),
      invalidatesTags: (result, error, { offerLetterId }) => [
        { type: 'OfferLetter', id: offerLetterId },
        'OfferLetter',
      ],
    }),

    // Delete offer letter (draft only)
    deleteOfferLetter: builder.mutation({
      query: (offerLetterId) => ({
        url: `/${offerLetterId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['OfferLetter', 'OfferLetterStats'],
    }),

    // Withdraw offer letter
    withdrawOfferLetter: builder.mutation({
      query: ({ offerLetterId, reason }) => ({
        url: `/${offerLetterId}/withdraw`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['OfferLetter', 'OfferLetterStats'],
    }),

    // Extend offer letter deadline
    extendOfferDeadline: builder.mutation({
      query: ({ offerLetterId, newDeadline, reason }) => ({
        url: `/${offerLetterId}/extend-deadline`,
        method: 'PATCH',
        body: { newDeadline, reason },
      }),
      invalidatesTags: (result, error, { offerLetterId }) => [
        { type: 'OfferLetter', id: offerLetterId },
        'OfferLetter',
      ],
    }),

    // ==================== CANDIDATE ACTIONS ====================

    // Get offer letters for candidate
    getCandidateOfferLetters: builder.query({
      query: (params = {}) => ({
        url: '/candidate/list',
        params,
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: ['OfferLetter'],
    }),

    // Check if offer letter exists for candidate and job
    checkExistingOfferLetter: builder.query({
      query: ({ candidateId, jobId }) => `/check/${candidateId}/${jobId}`,
      transformResponse: (response) => response?.data ?? response,
    }),

    // Accept offer letter
    acceptOfferLetter: builder.mutation({
      query: (offerLetterId) => ({
        url: `/${offerLetterId}/accept`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, offerLetterId) => [
        { type: 'OfferLetter', id: offerLetterId },
        'OfferLetter',
      ],
    }),

    // Reject offer letter
    rejectOfferLetter: builder.mutation({
      query: ({ offerLetterId, reason }) => ({
        url: `/${offerLetterId}/reject`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: (result, error, { offerLetterId }) => [
        { type: 'OfferLetter', id: offerLetterId },
        'OfferLetter',
      ],
    }),

    // ==================== STATISTICS ====================

    // Get offer letter statistics
    getOfferLetterStats: builder.query({
      query: (params = {}) => ({
        url: '/stats/overview',
        params,
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: ['OfferLetterStats'],
    }),

    // ==================== UTILITY QUERIES ====================

    // Search jobs for offer letter creation
    searchJobs: builder.query({
      queryFn: async (params = {}, _queryApi, _extraOptions, fetchWithBQ) => {
        const result = await fetchWithBQ({
          url: `${import.meta.env.VITE_SERVER_URL}/job/post/search`,
          params: { ...params, limit: 50 },
        });
        return result.error ? { error: result.error } : { data: result.data };
      },
    }),

    // Search candidates for offer letter creation
    searchCandidates: builder.query({
      queryFn: async (params = {}, _queryApi, _extraOptions, fetchWithBQ) => {
        const result = await fetchWithBQ({
          url: `${import.meta.env.VITE_SERVER_URL}/org/candidate/search`,
          params: { ...params, limit: 50 },
        });
        return result.error ? { error: result.error } : { data: result.data };
      },
    }),
  }),
});

export const {
  // Template Management
  useGetTemplatesQuery,
  useGetTemplateQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useDeleteTemplateMutation,
  useSetDefaultTemplateMutation,

  // Offer Letter Management
  useCreateOfferLetterMutation,
  useSendOfferLetterMutation,
  useGetEmployerOfferLettersQuery,
  useGetOfferLetterQuery,
  useUpdateOfferLetterMutation,
  useDeleteOfferLetterMutation,
  useWithdrawOfferLetterMutation,
  useExtendOfferDeadlineMutation,

  // Candidate Actions
  useGetCandidateOfferLettersQuery,
  useCheckExistingOfferLetterQuery,
  useAcceptOfferLetterMutation,
  useRejectOfferLetterMutation,

  // Statistics
  useGetOfferLetterStatsQuery,

  // Utility
  useSearchJobsQuery,
  useSearchCandidatesQuery,
} = offerLetterApi;

export default offerLetterApi;
