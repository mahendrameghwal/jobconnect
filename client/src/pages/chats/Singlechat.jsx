import React, { memo } from 'react';
import { FaRegUser } from 'react-icons/fa';
import { IoSendOutline } from 'react-icons/io5';
import TimeAgo from './Useformattime';

const SingleChat = ({
  isChecked,
  newMessage,
  handleCheckboxChange,
  setNewMessage,
  currentUserId,
  userInfo,
  sendMessage,
  messages,
  OnlineUser,
  messagesEndRef
}) => {
  const isOnline = OnlineUser?.includes(userInfo?._id);

  return (
    <section className={`flex snap-none relative flex-col justify-between flex-1 h-full text-gray-800 overflow-hidden ${isChecked ? 'max-md:hidden' : 'max-md:flex'}`}>
      {!userInfo && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
          <span className="text-gray-400 font-medium">No user selected</span>
        </div>
      )}

      {userInfo && (
        <>
          {/* Header */}
          <div className="w-full dark:bg-gray-900/50 bg-gray-100 border-b border-gray-200 dark:border-gray-700 p-3 shadow-sm flex items-center justify-between z-10">
            <div className="flex items-center gap-x-3">
              <div className="relative">
                {userInfo?.avtar ? (
                  <img
                    src={userInfo?.avtar}
                    className="w-10 h-10 rounded-full object-cover border border-gray-300 dark:border-gray-600"
                    alt={userInfo?.fullname || 'Avatar'}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center border border-gray-300 dark:border-gray-700">
                    <FaRegUser className="w-5 h-5 text-gray-500 dark:text-gray-300" />
                  </div>
                )}
                {isOnline && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full"></span>
                )}
              </div>
              <div>
                <h2 className="text-sm dark:text-white font-semibold text-gray-800 leading-snug">
                  {userInfo?._id === currentUserId ? 'You' : userInfo?.orgname || userInfo?.fullname}
                </h2>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                  {isOnline ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>

            {/* Sidebar toggle button */}
            <button
              onClick={handleCheckboxChange}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
              aria-label="Toggle user list"
            >
              <div className="w-5 h-4 flex flex-col justify-between items-center relative">
                <span className={`w-5 h-[2px] bg-gray-600 dark:bg-gray-300 rounded transition-all duration-300 origin-center ${
                  isChecked ? 'rotate-45 translate-y-[7px]' : ''
                }`}></span>
                <span className={`w-5 h-[2px] bg-gray-600 dark:bg-gray-300 rounded transition-all duration-300 ${
                  isChecked ? 'opacity-0' : ''
                }`}></span>
                <span className={`w-5 h-[2px] bg-gray-600 dark:bg-gray-300 rounded transition-all duration-300 origin-center ${
                  isChecked ? '-rotate-45 -translate-y-[7px]' : ''
                }`}></span>
              </div>
            </button>
          </div>

          {/* Messages List */}
          <div className="flex-1 p-4 overflow-y-auto chat-scrollbar bg-blue-50/30 dark:bg-gray-850 flex flex-col gap-y-1">
            {(!messages || messages.length < 1) && (
              <div className="flex justify-center items-center h-full min-h-[250px]">
                <span className="text-gray-400 dark:text-gray-500 text-sm font-medium">No messages between both of you</span>
              </div>
            )}
            
            {messages && messages.length > 0 && messages.map(({ message, createdAt, sender, _id }) => {
              const isOwn = currentUserId === sender;
              return (
                <div key={_id} className={`flex w-full ${isOwn ? 'justify-end' : 'justify-start'} my-1`}>
                  <div className={`relative px-4 py-2 text-sm shadow-sm border dark:border-gray-700/50 max-w-[70%] max-md:max-w-[85%] rounded-2xl ${
                    isOwn
                      ? 'msg-own bg-slate-200/90 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tr-none'
                      : 'msg-other bg-[#007dfc] text-white rounded-tl-none'
                  }`}>
                    {/* pr-12 ensures space for absolute timestamp at the bottom right */}
                    <p className="font-normal leading-relaxed pr-12 break-words">
                      {message}
                    </p>
                    <span className={`text-[9px] absolute bottom-1 right-2 ${
                      isOwn ? 'text-gray-500 dark:text-gray-400' : 'text-blue-100/80'
                    }`}>
                      {createdAt && <TimeAgo timestamp={createdAt} />}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form Footer */}
          <div className="w-full border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-3">
            <form
              onSubmit={sendMessage}
              className="flex items-center gap-x-3 bg-gray-50 dark:bg-gray-800 rounded-lg px-4 py-2 border border-gray-200 dark:border-gray-700 focus-within:border-blue-500 dark:focus-within:border-blue-500 transition-colors"
            >
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 resize-none focus:outline-none bg-transparent text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm leading-relaxed py-1.5"
                rows="1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
                placeholder="Type your message..."
              ></textarea>
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="flex-shrink-0 bg-[#007dfc] hover:bg-[#0d75dd] disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white disabled:text-gray-400 dark:disabled:text-gray-500 p-2 rounded-full transition-all duration-200 focus:outline-none flex items-center justify-center"
              >
                <IoSendOutline className="w-4 h-4" />
              </button>
            </form>
          </div>
        </>
      )}
    </section>
  );
};

export default memo(SingleChat);
