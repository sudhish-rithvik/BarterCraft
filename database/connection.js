// craftmarket-js/database/connection.js - MongoDB Connection (Complete JavaScript)

const mongoose = require('mongoose');

// Connection state tracking (JavaScript)
let isConnected = false;

// MongoDB connection configuration (JavaScript)
const connectDB = async () => {
  if (isConnected) {
    console.log('🗄️  MongoDB already connected');
    return;
  }

  try {
    // MongoDB URI from environment (JavaScript)
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/craftmarket';
    
    // Connection options (JavaScript object)
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false,
      bufferMaxEntries: 0,
      family: 4
    };
    
    // Connect to MongoDB (JavaScript async/await)
    const conn = await mongoose.connect(mongoURI, options);
    isConnected = true;
    
    console.log(`🗄️  MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`⚡ Connection state: ${conn.connection.readyState}`);
    console.log(`🔧 Connection pool size: ${options.maxPoolSize}`);
    
    // Database event listeners (JavaScript event handling)
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
      isConnected = false;
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('🔌 MongoDB disconnected');
      isConnected = false;
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
      isConnected = true;
    });
    
    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connected successfully');
      isConnected = true;
    });
    
    // Graceful shutdown handling (JavaScript)
    const gracefulClose = async () => {
      try {
        await mongoose.connection.close();
        isConnected = false;
        console.log('🛑 MongoDB connection closed gracefully');
      } catch (error) {
        console.error('❌ Error closing MongoDB connection:', error);
      }
    };
    
    // Process termination handlers (JavaScript)
    process.on('SIGINT', async () => {
      await gracefulClose();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      await gracefulClose();
      process.exit(0);
    });
    
    process.on('SIGUSR2', async () => {
      await gracefulClose();
      process.kill(process.pid, 'SIGUSR2');
    });
    
    return conn;
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    isConnected = false;
    
    // Retry connection after delay (JavaScript)
    setTimeout(() => {
      console.log('🔄 Retrying MongoDB connection...');
      connectDB();
    }, 5000);
    
    throw error;
  }
};

// Connection status check (JavaScript)
const getConnectionStatus = () => {
  return {
    isConnected,
    readyState: mongoose.connection.readyState,
    host: mongoose.connection.host,
    name: mongoose.connection.name,
    states: {
      0: 'disconnected',
      1: 'connected', 
      2: 'connecting',
      3: 'disconnecting'
    }
  };
};

// Database health check (JavaScript)
const healthCheck = async () => {
  try {
    if (!isConnected) {
      throw new Error('Database not connected');
    }
    
    // Ping database (JavaScript)
    await mongoose.connection.db.admin().ping();
    
    return {
      status: 'healthy',
      connected: true,
      timestamp: new Date().toISOString(),
      database: mongoose.connection.name,
      host: mongoose.connection.host
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      connected: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

module.exports = {
  connectDB,
  getConnectionStatus,
  healthCheck
};