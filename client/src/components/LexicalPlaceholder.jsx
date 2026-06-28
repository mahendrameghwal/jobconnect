import React from 'react';

function Placeholder({ children }) {
  return <div className="text-gray-400 overflow-hidden absolute text-ellipsis top-4 left-4 right-4 select-none whitespace-nowrap inline-block pointer-events-none text-sm">{children}</div>;
}

export default Placeholder;

