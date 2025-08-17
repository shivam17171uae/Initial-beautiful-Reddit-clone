import { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import PostCard from './components/PostCard';
import CreatePost from './components/CreatePost';

function App() {
  const [posts, setPosts] = useState([]);
  const ws = useRef(null);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts');
      const data = await response.json();
      setPosts(data);
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    }
  };

  useEffect(() => {
    fetchPosts();

    const connectWebSocket = () => {
      const wsUrl = `ws://${window.location.host}/ws`;
      ws.current = new WebSocket(wsUrl);

      ws.current.onopen = () => console.log("WebSocket connected!");
      ws.current.onclose = () => {
        console.log("WebSocket disconnected. Retrying...");
        setTimeout(connectWebSocket, 3000); // Retry connection after 3 seconds
      };
      
      ws.current.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.type === 'VOTE_UPDATE') {
          setPosts(prevPosts =>
            prevPosts.map(p => p.id === message.payload.id ? message.payload : p).sort((a,b) => b.votes - a.votes)
          );
        }
        if (message.type === 'NEW_POST') {
          setPosts(prevPosts => [...prevPosts, message.payload].sort((a,b) => b.votes - a.votes));
        }
      };
    };

    connectWebSocket();

    return () => {
      if (ws.current) ws.current.close();
    };
  }, []);

  const handleVote = (postId, voteType) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'VOTE', payload: { postId, voteType } }));
    }
  };
  
  const handlePostCreated = (newPost) => {
     // The websocket will handle the update, no need to do anything here
     // or you could optimistically update the UI:
     // setPosts(prevPosts => [newPost, ...prevPosts].sort((a, b) => b.votes - a.votes));
  };

  return (
    <div className="min-h-screen text-white font-sans">
      <Header />
      <main className="container mx-auto p-4 max-w-3xl">
        <CreatePost onPostCreated={handlePostCreated}/>
        <div className="space-y-4 mt-6">
          {posts.map(post => (
            <PostCard key={post.id} post={post} onVote={handleVote} />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
