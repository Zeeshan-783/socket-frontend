import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import './App.css'; // We'll create this CSS file

function App() {
  const socket = useRef(null);
  const [username, setUsername] = useState(""); 
  const [message, setMessage] = useState(""); 
  const [messages, setMessages] = useState([]);
  const [roomId, setRoomId] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(0);

  useEffect(() => {
    socket.current = io("https://socketbackend-khalidzeeshan78.replit.app");

    socket.current.on("receive_message", (data) => {
      setMessages((prev) => [...prev, { ...data, timestamp: new Date() }]);
    });

    socket.current.on("user_joined", (data) => {
      setOnlineUsers(data.userCount); 
      // Show join notification
      setMessages((prev) => [...prev, {
        author: "System",
        message: `${data.username} joined the room`,
        timestamp: new Date(),
        isSystem: true
      }]);
    });

    socket.current.on("user_left", (data) => {
      setOnlineUsers(data.userCount);
      // Show leave notification
      setMessages((prev) => [...prev, {
        author: "System",
        message: `${data.username} left the room`,
        timestamp: new Date(),
        isSystem: true
      }]);
    });

    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
  }, []);

  const sendMessage = () => {
    if (roomId !== "" && message !== "" && isJoined) {
      const data = { 
        roomId, 
        message, 
        author: username,
        timestamp: new Date()
      };
      socket.current.emit("send_message", data);
      setMessage("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const joinRoom = () => {
    if (roomId !== "" && username !== "") {
socket.current.emit("join_room", roomId);
      setIsJoined(true);
      
      // Add join message
      setMessages((prev) => [...prev, {
        author: "System",
        message: `You joined room ${roomId}`,
        timestamp: new Date(),
        isSystem: true
      }]);
    }
  };

  const leaveRoom = () => {
    if (socket.current && roomId !== "") {
      socket.current.emit("leave_room", { roomId, username });
      setIsJoined(false);
      setMessages([]);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="logo">
          <i className="fas fa-comments"></i>
          <h1>Modern Chat</h1>
        </div>
        
        <div className="user-info">
          <p>Logged in as:</p>
          <p className="username">{username || "Guest"}</p>
        </div>
        
        <div className="room-info">
          <p>Current Room:</p>
          <p className="room-id">{roomId || "Not joined"}</p>
          <p className="online-count">
            <i className="fas fa-circle online-dot"></i>
            {onlineUsers} online
          </p>
        </div>
        
        {!isJoined ? (
          <div className="join-section">
            <div className="input-group">
              <label htmlFor="username-input">
                <i className="fas fa-user"></i> Your Name
              </label>
              <input 
                id="username-input"
                type="text" 
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            
            <div className="input-group">
              <label htmlFor="room-input">
                <i className="fas fa-door-closed"></i> Room ID
              </label>
              <input 
                id="room-input"
                type="text" 
                placeholder="Enter room ID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
              />
            </div>
            
            <button className="btn btn-success" onClick={joinRoom}>
              <i className="fas fa-sign-in-alt"></i> Join Room
            </button>
          </div>
        ) : (
          <div className="leave-section">
            <button className="btn btn-danger" onClick={leaveRoom}>
              <i className="fas fa-sign-out-alt"></i> Leave Room
            </button>
          </div>
        )}
      </div>
      
      <div className="chat-area">
        <div className="chat-header">
          <div className="chat-title">
            {roomId ? `Room: ${roomId}` : 'Group Chat'}
          </div>
          <div className="chat-info">
            <i className="fas fa-circle online-dot"></i>
            <span>{onlineUsers} users online</span>
          </div>
        </div>
        
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="empty-state">
              <i className="far fa-comment-dots"></i>
              <p>No messages yet. Start a conversation by joining a room and sending a message!</p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div 
                key={i} 
                className={`message ${msg.author === username ? 'own' : 'other'} ${msg.isSystem ? 'system' : ''}`}
              >
                {!msg.isSystem && (
                  <div className="message-author">{msg.author}</div>
                )}
                <div className="message-content">{msg.message}</div>
                <div className="message-time">
                  {formatTime(msg.timestamp)}
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="chat-input">
          <input 
            type="text"
            className="message-input"
            placeholder={isJoined ? "Type your message..." : "Join a room to start chatting"}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!isJoined}
          />
          <button 
            className="send-btn"
            onClick={sendMessage}
            disabled={!isJoined || message === ""}
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;