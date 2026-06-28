import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  useGetTemplatesQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useDeleteTemplateMutation,
  useSetDefaultTemplateMutation,
} from '../../app/api/OfferLetterApi';
import LexicalEditor from './LexicalEditor';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  StarOutlined,
  StarFilled,
  FileTextOutlined,
  CalendarOutlined,
  UserOutlined
} from '@ant-design/icons';

const OfferLetterTemplates = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const { data: templates = [], isLoading, refetch } = useGetTemplatesQuery({
    search: searchTerm,
    category: selectedCategory,
  });

  const [createTemplate, { isLoading: isCreating }] = useCreateTemplateMutation();
  const [updateTemplate, { isLoading: isUpdating }] = useUpdateTemplateMutation();
  const [deleteTemplate, { isLoading: isDeleting }] = useDeleteTemplateMutation();
  const [setDefaultTemplate] = useSetDefaultTemplateMutation();

  const handleCreateTemplate = async (templateData) => {
    try {
      await createTemplate(templateData).unwrap();
      toast.success('Template created successfully!');
      setShowCreateForm(false);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to create template');
    }
  };

  const handleUpdateTemplate = async (templateId, templateData) => {
    try {
      await updateTemplate({ templateId, ...templateData }).unwrap();
      toast.success('Template updated successfully!');
      setEditingTemplate(null);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to update template');
    }
  };

  const handleDeleteTemplate = async (templateId) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      try {
        await deleteTemplate(templateId).unwrap();
        toast.success('Template deleted successfully!');
        refetch();
      } catch (error) {
        toast.error(error?.data?.message || 'Failed to delete template');
      }
    }
  };

  const handleSetDefault = async (templateId) => {
    try {
      await setDefaultTemplate(templateId).unwrap();
      toast.success('Default template updated!');
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to set default template');
    }
  };

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'standard', label: 'Standard' },
    { value: 'executive', label: 'Executive' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'custom', label: 'Custom' },
  ];

  if (showCreateForm) {
    return (
      <CreateTemplateForm
        onSave={handleCreateTemplate}
        onCancel={() => setShowCreateForm(false)}
        isLoading={isCreating}
      />
    );
  }

  if (editingTemplate) {
    return (
      <EditTemplateForm
        template={editingTemplate}
        onSave={(data) => handleUpdateTemplate(editingTemplate._id, data)}
        onCancel={() => setEditingTemplate(null)}
        isLoading={isUpdating}
      />
    );
  }

  if (previewTemplate) {
    return (
      <PreviewTemplate
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
      />
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Offer Letter Templates
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Create and manage your offer letter templates
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusOutlined />
          Create Template
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
        >
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </div>

      {/* Templates Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-12">
          <FileTextOutlined className="text-6xl text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No templates found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Create your first offer letter template to get started
          </p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(templates) && templates.map((template) => (
            <motion.div
              key={template._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {template.name}
                  </h3>
                  {template.isDefault && (
                    <StarFilled className="text-yellow-500" />
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setPreviewTemplate(template)}
                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Preview"
                  >
                    <EyeOutlined />
                  </button>
                  <button
                    onClick={() => setEditingTemplate(template)}
                    className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                    title="Edit"
                  >
                    <EditOutlined />
                  </button>
                  <button
                    onClick={() => handleDeleteTemplate(template._id)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="Delete"
                    disabled={isDeleting}
                  >
                    <DeleteOutlined />
                  </button>
                </div>
              </div>

              {template.description && (
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                  {template.description}
                </p>
              )}

              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                <span className="flex items-center gap-1">
                  <FileTextOutlined />
                  {template.category}
                </span>
                <span className="flex items-center gap-1">
                  <CalendarOutlined />
                  {new Date(template.createdAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <UserOutlined />
                  {template.usageCount} uses
                </span>
              </div>

              {template.tags && template.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {template.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                  {template.tags.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                      +{template.tags.length - 3}
                    </span>
                  )}
                </div>
              )}

              <div className="flex gap-2">
                {!template.isDefault && (
                  <button
                    onClick={() => handleSetDefault(template._id)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <StarOutlined />
                    Set Default
                  </button>
                )}
                <button
                  onClick={() => setEditingTemplate(template)}
                  className="flex-1 bg-blue-600 text-white px-3 py-2 text-sm rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Edit Template
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

// Create Template Form Component
const CreateTemplateForm = ({ onSave, onCancel, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'standard',
    tags: [],
    content: '',
    htmlContent: '',
  });

  const [newTag, setNewTag] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.htmlContent.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    // Ensure content field is populated with the same value as htmlContent
    const templateData = {
      ...formData,
      content: formData.htmlContent // Make sure content field is set
    };
    
    onSave(templateData);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Create New Template
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Template Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                placeholder="Enter template name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              >
                <option value="standard">Standard</option>
                <option value="executive">Executive</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              rows={3}
              placeholder="Describe this template..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tags
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                placeholder="Add a tag and press Enter"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm rounded-full flex items-center gap-1"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Template Content *
            </label>
            <div className="border border-gray-300 dark:border-gray-600 rounded-lg">
              <LexicalEditor
                initialHtml={formData.htmlContent}
                onChange={(html) => setFormData(prev => ({ 
                  ...prev, 
                  htmlContent: html,
                  content: html // Also update content field
                }))}
                placeholder="Start writing your offer letter template... Use placeholders like {{employeeName}}, {{position}}, {{salary}}, etc."
              />
            </div>
            <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              <p className="font-medium mb-1">Available placeholders:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-1 text-xs">
                {[
                  '{{employeeName}}', '{{position}}', '{{salary}}', '{{startDate}}',
                  '{{department}}', '{{jobDescription}}', '{{workHours}}', '{{companyName}}',
                  '{{companyAddress}}', '{{hiringManager}}', '{{companyContactInfo}}', '{{offerValidityPeriod}}',
                  '{{confidentialityClauses}}', '{{nonCompeteClause}}', '{{leavePolicy}}', '{{relocationAssistance}}',
                  '{{signingBonus}}', '{{stockOptions}}', '{{jobLocation}}', '{{employeeNumber}}', '{{benefits}}'
                ].map((placeholder) => (
                  <code key={placeholder} className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded">
                    {placeholder}
                  </code>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Creating...' : 'Create Template'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Edit Template Form Component (similar to Create but with existing data)
const EditTemplateForm = ({ template, onSave, onCancel, isLoading }) => {
  const [formData, setFormData] = useState({
    name: template.name || '',
    description: template.description || '',
    category: template.category || 'standard',
    tags: template.tags || [],
    content: template.content || '',
    htmlContent: template.htmlContent || '',
  });

  const [newTag, setNewTag] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.htmlContent.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    // Ensure content field is populated with the same value as htmlContent
    const templateData = {
      ...formData,
      content: formData.htmlContent // Make sure content field is set
    };
    
    onSave(templateData);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Edit Template
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Template Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                placeholder="Enter template name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              >
                <option value="standard">Standard</option>
                <option value="executive">Executive</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              rows={3}
              placeholder="Describe this template..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tags
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                placeholder="Add a tag and press Enter"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm rounded-full flex items-center gap-1"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Template Content *
            </label>
            <div className="border border-gray-300 dark:border-gray-600 rounded-lg">
              <LexicalEditor
                initialHtml={formData.htmlContent}
                onChange={(html) => setFormData(prev => ({ 
                  ...prev, 
                  htmlContent: html,
                  content: html // Also update content field
                }))}
                placeholder="Start writing your offer letter template... Use placeholders like {{employeeName}}, {{position}}, {{salary}}, etc."
              />
            </div>
            <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              <p className="font-medium mb-1">Available placeholders:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-1 text-xs">
                {[
                  '{{employeeName}}', '{{position}}', '{{salary}}', '{{startDate}}',
                  '{{department}}', '{{jobDescription}}', '{{workHours}}', '{{companyName}}',
                  '{{companyAddress}}', '{{hiringManager}}', '{{companyContactInfo}}', '{{offerValidityPeriod}}',
                  '{{confidentialityClauses}}', '{{nonCompeteClause}}', '{{leavePolicy}}', '{{relocationAssistance}}',
                  '{{signingBonus}}', '{{stockOptions}}', '{{jobLocation}}', '{{employeeNumber}}', '{{benefits}}'
                ].map((placeholder) => (
                  <code key={placeholder} className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded">
                    {placeholder}
                  </code>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Updating...' : 'Update Template'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Preview Template Component
const PreviewTemplate = ({ template, onClose }) => {
  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Template Preview: {template.name}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Close
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {template.name}
            </h3>
            {template.description && (
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {template.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span>Category: {template.category}</span>
              <span>Created: {new Date(template.createdAt).toLocaleDateString()}</span>
              <span>Used: {template.usageCount} times</span>
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-600 pt-6">
            <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
              Template Content:
            </h4>
            <div 
              className="prose dark:prose-invert max-w-none prose-p:text-gray-900 dark:prose-p:text-gray-100 prose-headings:text-gray-900 dark:prose-headings:text-gray-100 prose-strong:text-gray-900 dark:prose-strong:text-gray-100 prose-em:text-gray-900 dark:prose-em:text-gray-100"
              dangerouslySetInnerHTML={{ __html: template.htmlContent }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfferLetterTemplates;

