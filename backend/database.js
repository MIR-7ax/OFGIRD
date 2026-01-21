// Simple in-memory database module
const fs = require('fs');
const path = require('path');

// Database file paths
const DB_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DB_DIR, 'users.json');
const MESSAGES_FILE = path.join(DB_DIR, 'messages.json');

// Ensure database directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initialize database files if they don't exist
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

if (!fs.existsSync(MESSAGES_FILE)) {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify([]));
}

// Database operations
const db = {
  // User operations
  users: {
    getAll: () => {
      try {
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        return JSON.parse(data);
      } catch (error) {
        console.error('Error reading users:', error);
        return [];
      }
    },
    
    getById: (id) => {
      try {
        const users = db.users.getAll();
        return users.find(user => user.id === id);
      } catch (error) {
        console.error('Error finding user:', error);
        return null;
      }
    },
    
    create: (userData) => {
      try {
        const users = db.users.getAll();
        const newUser = {
          id: Date.now().toString(),
          ...userData,
          createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
        return newUser;
      } catch (error) {
        console.error('Error creating user:', error);
        return null;
      }
    }
  },
  
  // Message operations
  messages: {
    getAll: () => {
      try {
        const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
        return JSON.parse(data);
      } catch (error) {
        console.error('Error reading messages:', error);
        return [];
      }
    },
    
    create: (messageData) => {
      try {
        const messages = db.messages.getAll();
        const newMessage = {
          id: Date.now().toString(),
          ...messageData,
          timestamp: new Date().toISOString()
        };
        
        messages.push(newMessage);
        fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
        return newMessage;
      } catch (error) {
        console.error('Error creating message:', error);
        return null;
      }
    }
  }
};

module.exports = db;