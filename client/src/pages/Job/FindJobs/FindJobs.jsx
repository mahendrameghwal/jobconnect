import { Link, useSearchParams } from "react-router-dom";
import { useSearchJobsQuery } from "../../../../app/api/JobApi";
import FindJobCard from "./FIndJob.card";
import jobtypes from "../../../data/Jobtypes";
import { useEffect, useState } from "react";
import jobCategories from "../../../data/JobCategory";
import { useDispatch, useSelector } from "react-redux";
import sort from "../../../data/Sort";
import Salarydata from "../../../data/Salarydata";
import Joblevel from "../../../data/Joblevel";
import SkeletonCard from "./SkeletonCard";
import Loader from "../../../components/Loader";

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const FindJobs = () => {
  const dispatch = useDispatch();
  const { countries } = useSelector((state) => state.address);
  const [searchParams, setSearchParams] = useSearchParams();
  const [userSelect, setUserSelect] = useState({ page: 1, limit: 12 });
  const debouncedUserSelect = useDebounce(userSelect, 800);
  
  // Sync URL search parameters on mount and URL updates
  useEffect(() => {
    const params = { page: 1, limit: 12 };
    for (const [key, value] of searchParams.entries()) {
      if (key === 'page') {
        params.page = parseInt(value, 10) || 1;
      } else if (key === 'limit') {
        params.limit = parseInt(value, 10) || 12;
      } else {
        params[key] = value;
      }
    }
    setUserSelect(prev => ({ ...prev, ...params }));
  }, [searchParams]);

  const { data, isLoading, error, isError, isSuccess } = useSearchJobsQuery(debouncedUserSelect);

  const updateSearchParams = (key, value) => {
    setSearchParams(prev => {
      if (value) {
        prev.set(key, value);
      } else {
        prev.delete(key);
      }
      return prev;
    });
  };

  const handleInputChange = (propertyName, value) => {
    updateSearchParams(propertyName, value);
    updateSearchParams('page', '1');
    setUserSelect(prev => ({ ...prev, [propertyName]: value, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    updateSearchParams('page', newPage.toString());
    setUserSelect(prev => ({ ...prev, page: newPage }));
  };

  const { jobs = [], currentPage = 1, totalPages = 1 } = data || {};

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (startPage > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className={`rounded-md px-3.5 py-2 border text-sm font-medium transition-colors ${
            currentPage === 1
              ? "bg-blue-600 border-blue-600 text-white"
              : "border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
          }`}
        >
          1
        </button>
      );
      if (startPage > 2) {
        pages.push(<span key="ellipsis1" className="px-2 text-gray-500 dark:text-gray-400">...</span>);
      }
    }

    for (let pageNumber = startPage; pageNumber <= endPage; pageNumber++) {
      pages.push(
        <button
          key={pageNumber}
          onClick={() => handlePageChange(pageNumber)}
          className={`rounded-md px-3.5 py-2 border text-sm font-medium transition-colors ${
            currentPage === pageNumber
              ? "bg-blue-600 border-blue-600 text-white"
              : "border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
          }`}
        >
          {pageNumber}
        </button>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="ellipsis2" className="px-2 text-gray-500 dark:text-gray-400">...</span>);
      }
      pages.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className={`rounded-md px-3.5 py-2 border text-sm font-medium transition-colors ${
            currentPage === totalPages
              ? "bg-blue-600 border-blue-600 text-white"
              : "border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
          }`}
        >
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <section>
      <div className="flex bg-gradient-to-r from-gray-900 to-blue-900 items-center bg-bottom p-6 md:p-10">
        <section className="bg-smoke-dark rounded-md w-full">
          <h1 className="capitalize text-2xl md:text-3xl tracking-wider text-center font-medium mb-5 text-white">Find your dream Jobs</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <InputField 
              label="Job Title / Keywords" 
              name="title" 
              value={searchParams.get('title') || ''} 
              onChange={handleInputChange} 
            />
            <SelectField 
              label="Category" 
              name="category" 
              value={searchParams.get('category') || ''} 
              onChange={handleInputChange}
              options={jobCategories}
              optionKey="name"
            />
            <SelectField 
              label="Job Types" 
              name="jobtype" 
              value={searchParams.get('jobtype') || ''} 
              onChange={handleInputChange}
              options={jobtypes}
              optionKey="time"
            />
            <SelectField 
              label="Job Level" 
              name="joblevel" 
              value={searchParams.get('joblevel') || ''} 
              onChange={handleInputChange}
              options={Joblevel}
              optionKey="level"
            />
            <SelectField 
              label="Country" 
              name="country" 
              value={searchParams.get('country') || ''} 
              onChange={handleInputChange}
              options={countries}
              optionKey="name"
            />
            <InputField 
              label="City" 
              name="city" 
              value={searchParams.get('city') || ''} 
              onChange={handleInputChange} 
            />
            <InputField 
              label="State" 
              name="state" 
              value={searchParams.get('state') || ''} 
              onChange={handleInputChange} 
            />
            <SelectField 
              label="Salary" 
              name="salary" 
              value={searchParams.get('salary') || ''} 
              onChange={handleInputChange}
              options={Salarydata}
              optionKey="range"
            />
            <SelectField 
              label="Date Posted" 
              name="datePosted" 
              value={searchParams.get('datePosted') || ''} 
              onChange={handleInputChange}
              options={[
                { value: '24h', label: 'Past 24 Hours' },
                { value: 'week', label: 'Past Week' },
                { value: 'month', label: 'Past Month' }
              ]}
              optionKey="label"
              useValueField={true}
            />
            <SelectField 
              label="Sort By" 
              name="sort" 
              value={searchParams.get('sort') || ''} 
              onChange={handleInputChange}
              options={sort}
              optionKey="sortby"
            />
          </div>
        </section>
      </div>

      {
        isLoading && (
          <div className="container-lg mx-auto max-md:w-11/12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 my-8 max-md:my-12 auto-rows-fr grid-flow-dense">
              {Array(4)
                .fill()
                .map((_, index) => (
                  <SkeletonCard key={index} />
                ))}
            </div>
          </div>
        )
      }
      {isError && error.data && error.data.message && <ErrorMessage error={error} />}
      {error && error.status === 'FETCH_ERROR' && <FetchErrorMessage />}
      {isSuccess && <FindJobCard data={jobs} error={error} isError={isError} isSuccess={isSuccess} />}

      {/* Pagination Controls */}
      {isSuccess && totalPages > 1 && (
        <section className="flex justify-center items-center gap-x-2 my-8 px-4">
          <button
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
            className="rounded-md px-4 py-2 border text-sm font-medium transition-colors border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <div className="flex items-center gap-x-1.5 overflow-x-auto">
            {renderPageNumbers()}
          </div>

          <button
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
            className="rounded-md px-4 py-2 border text-sm font-medium transition-colors border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </section>
      )}
    </section>
  );
};

const InputField = ({ label, name, value, onChange }) => (
  <section className="w-full">
    <label className="block uppercase tracking-wide text-white text-[10px] font-bold mb-1.5" htmlFor={name}>{label}</label>
    <input
      value={value}
      onChange={(e) => onChange(name, e.target.value)}
      name={name}
      className="block w-full max-md:py-1.5 bg-grey-lighter text-grey-darker border border-grey-lighter rounded-sm py-2 px-3 text-sm leading-tight focus:outline-none focus:bg-white focus:border-grey"
      type="search"
      placeholder={label}
    />
  </section>
);

const SelectField = ({ label, name, value, onChange, options, optionKey, useValueField }) => (
  <section className="w-full">
    <div className="w-full">
      <label className="block uppercase tracking-wide text-white text-[10px] font-bold mb-1.5" htmlFor={name}>{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          name={name}
          className="block max-md:py-1.5 w-full bg-grey-lighter border border-grey-lighter text-grey-darker py-2 px-2 text-sm rounded-sm leading-tight focus:outline-none focus:bg-white focus:border-grey"
        >
          <option value="">Select {label.toLowerCase()}</option>
          {options && options.map((option, index) => {
            const optionValue = useValueField ? option.value : option[optionKey].toLowerCase();
            const optionLabel = useValueField ? option.label : option[optionKey];
            return (
              <option key={option.id || index} value={optionValue}>
                {optionLabel}
              </option>
            );
          })}
        </select>
      </div>
    </div>
  </section>
);

const ErrorMessage = ({ error }) => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center flex flex-col">
      <h1 className="bg-transparent uppercase text-gray-700">{error.data.message}</h1>
      <Link to='/' title="Go to home" className="bg-transparent uppercase m-2 text-gray-700 rounded">
        <div className="flex justify-center">
          <button className="flex capitalize gap-x-1 items-center px-4 py-2 bg-blue-600 transition ease-in-out delay-75 hover:bg-blue-700 text-white text-sm font-medium rounded-md">
            <svg width="12px" height="12px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#ffffff">
              <path d="M6 12L18 12M6 12L11 7M6 12L11 17" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Take me Home
          </button>
        </div>
      </Link>
    </div>
  </div>
);

const FetchErrorMessage = () => (
  <div className="company-job-div flex justify-center items-center">
    <div className="flex items-center mx-4">
      <span className="ml-2 text-gray-500 text-xl">Failed to fetch data</span>
    </div>
  </div>
);

export default FindJobs;