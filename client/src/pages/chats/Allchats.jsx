import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';

const Allchats = ({
  AllchattingUserError,
  AllchattingUserInformation,
  recipient,
  handleCheckboxChange,
  setIsChecked
}) => {
  const Navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-gray-900/30 dark:border-gray-700 chat-scrollbar border-r flex flex-col h-full w-1/3 max-md:w-full transition-all duration-300 ease-in-out">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50">
        <h1 className="text-base font-bold text-gray-800 dark:text-gray-200">Chats</h1>
        <button
          onClick={handleCheckboxChange}
          className="md:hidden text-xs font-semibold px-3 py-1.5 rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
        >
          Close
        </button>
      </div>

      {/* User list */}
      <div className="flex-1 overflow-y-auto chat-scrollbar">
        {(AllchattingUserError || !AllchattingUserInformation || AllchattingUserInformation.length < 1) && (
          <div className="flex justify-center items-center min-h-[60%]">
            <p className="text-sm tracking-wide text-gray-400">User not available for Chat</p>
          </div>
        )}

        {Array.isArray(AllchattingUserInformation) && AllchattingUserInformation.map(({ avtar, name, id }) => {
          const isSelected = recipient === id;
          return (
            <div
              key={id}
              onClick={() => {
                Navigate(`/chat/${id}`);
                // Auto-close sidebar on mobile after choosing a contact
                if (window.innerWidth < 768) {
                  setIsChecked(false);
                }
              }}
              className={`flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800/60 cursor-pointer transition-all duration-150 ${
                isSelected
                  ? 'bg-blue-300/40 dark:bg-blue-900/30 border-l-4 border-l-blue-500'
                  : 'border-l-4 border-l-transparent hover:bg-[#b9d1e954]/20'
              }`}
            >
              <div className="flex items-center min-w-0 flex-1">
                {avtar ? (
                  <img
                    src={`${avtar}`}
                    className="w-11 h-11 object-cover rounded-full mr-3 flex-shrink-0 border border-gray-200 dark:border-gray-700"
                    alt={name}
                  />
                ) : (
                  <FaUserCircle className="w-11 h-11 dark:text-gray-400 text-gray-400 rounded-full mr-3 flex-shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <h2 className={`text-sm font-semibold truncate ${
                    isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-800 dark:text-gray-300'
                  }`}>
                    {name}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">Active conversation</p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-y-1.5 ml-3 flex-shrink-0">
                <span className="bg-gray-300/80 dark:bg-gray-800 px-2 py-0.5 text-gray-600 dark:text-gray-400 border border-gray-400/50 dark:border-gray-700 rounded-sm text-[9px] font-medium whitespace-nowrap">
                  Joined 1d ago
                </span>
                <span className="bg-green-300 dark:bg-green-900/50 text-green-700 dark:text-green-400 border border-green-400/30 rounded-full text-[10px] px-1.5 py-0.5 font-bold min-w-[20px] text-center leading-none">
                  02
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Allchats;
