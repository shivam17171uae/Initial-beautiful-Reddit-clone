import React from 'react';

function UpvoteButton({ direction, onClick }) {
  const isUp = direction === 'up';
  const arrow = isUp ? '▲' : '▼';
  const hoverClass = isUp ? 'hover:text-orange-500' : 'hover:text-blue-500';

  return (
    <button
      onClick={onClick}
      className={`text-2xl text-gray-500 ${hoverClass} transition-colors duration-200`}
    >
      {arrow}
    </button>
  );
}

export default UpvoteButton;
