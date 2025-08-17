import React from 'react';
import UpvoteButton from './UpvoteButton';

function PostCard({ post, onVote }) {
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg flex p-4 transition-transform duration-200 hover:scale-[1.02]">
      <div className="flex flex-col items-center mr-4">
        <UpvoteButton direction="up" onClick={() => onVote(post.id, 'UP')} />
        <span className="text-lg font-bold my-1">{post.votes}</span>
        <UpvoteButton direction="down" onClick={() => onVote(post.id, 'DOWN')} />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-gray-100">{post.title}</h2>
        <p className="text-gray-400 mt-2">{post.content}</p>
      </div>
    </div>
  );
}
export default PostCard;
