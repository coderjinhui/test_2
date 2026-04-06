#!/usr/bin/env node

/**
 * Initialize Admin Script
 *
 * Usage:
 *   node scripts/initAdmin.js --username <username> --password <password>
 *   node scripts/initAdmin.js -u <username> -p <password>
 *   node scripts/initAdmin.js  (interactive mode)
 */

/**
 * Print help message
 */
function printHelp() {
  console.log(`
Initialize Admin Script

Usage:
  node scripts/initAdmin.js [options]

Options:
  -u, --username <username>  Admin username (3-50 characters)
  -p, --password <password>  Admin password (min 6 characters)
  -h, --help                 Show this help message

Examples:
  node scripts/initAdmin.js --username admin --password secret123
  node scripts/initAdmin.js -u admin -p secret123
  node scripts/initAdmin.js  (interactive mode)

Environment Variables:
  MONGODB_URI  MongoDB connection string (default: mongodb://localhost:27017/cms)
`);
}

// Check for help flag before loading dependencies
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  printHelp();
  process.exit(0);
}

const mongoose = require('mongoose');
const readline = require('readline');
const Admin = require('../src/models/Admin');

// MongoDB connection URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cms';

/**
 * Parse command line arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const result = { username: null, password: null };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--username' || arg === '-u') {
      result.username = args[++i];
    } else if (arg === '--password' || arg === '-p') {
      result.password = args[++i];
    }
  }

  return result;
}

/**
 * Create readline interface for interactive input
 */
function createReadlineInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
}

/**
 * Prompt user for input
 */
function prompt(rl, question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

/**
 * Prompt user for password (hidden input simulation)
 */
function promptPassword(rl, question) {
  return new Promise((resolve) => {
    // Note: readline doesn't support hidden input natively
    // For production, consider using libraries like 'readline-sync' or 'inquirer'
    process.stdout.write(question);

    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;

    if (stdin.isTTY) {
      stdin.setRawMode(true);
    }

    let password = '';

    const onData = (char) => {
      const charString = char.toString();

      switch (charString) {
        case '\n':
        case '\r':
        case '\u0004': // Ctrl+D
          if (stdin.isTTY) {
            stdin.setRawMode(wasRaw);
          }
          stdin.removeListener('data', onData);
          process.stdout.write('\n');
          resolve(password);
          break;
        case '\u0003': // Ctrl+C
          process.exit(1);
          break;
        case '\u007F': // Backspace
          if (password.length > 0) {
            password = password.slice(0, -1);
            process.stdout.write('\b \b');
          }
          break;
        default:
          password += charString;
          process.stdout.write('*');
          break;
      }
    };

    stdin.resume();
    stdin.on('data', onData);
  });
}

/**
 * Validate username
 */
function validateUsername(username) {
  if (!username || username.trim().length === 0) {
    return 'Username is required';
  }
  if (username.length < 3) {
    return 'Username must be at least 3 characters';
  }
  if (username.length > 50) {
    return 'Username cannot exceed 50 characters';
  }
  return null;
}

/**
 * Validate password
 */
function validatePassword(password) {
  if (!password || password.length === 0) {
    return 'Password is required';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
}

/**
 * Get credentials interactively
 */
async function getCredentialsInteractively() {
  const rl = createReadlineInterface();

  console.log('\n=== Initialize Admin Account ===\n');

  let username;
  let password;

  // Get username
  while (true) {
    username = await prompt(rl, 'Enter username: ');
    const usernameError = validateUsername(username);
    if (usernameError) {
      console.log(`Error: ${usernameError}`);
    } else {
      break;
    }
  }

  // Get password
  while (true) {
    password = await promptPassword(rl, 'Enter password: ');
    const passwordError = validatePassword(password);
    if (passwordError) {
      console.log(`Error: ${passwordError}`);
    } else {
      // Confirm password
      const confirmPassword = await promptPassword(rl, 'Confirm password: ');
      if (password !== confirmPassword) {
        console.log('Error: Passwords do not match');
      } else {
        break;
      }
    }
  }

  rl.close();

  return { username, password };
}

/**
 * Connect to MongoDB
 */
async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
}

/**
 * Disconnect from MongoDB
 */
async function disconnectDB() {
  try {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error.message);
  }
}

/**
 * Create admin user
 */
async function createAdmin(username, password) {
  // Check if admin already exists
  const existingAdmin = await Admin.findOne({ username });
  if (existingAdmin) {
    throw new Error(`Admin with username '${username}' already exists`);
  }

  // Create new admin
  const admin = new Admin({ username, password });
  await admin.save();

  return admin;
}

/**
 * Main function
 */
async function main() {
  let credentials;

  // Parse command line arguments
  const args = parseArgs();

  // Determine if we have both username and password from CLI
  if (args.username && args.password) {
    credentials = args;
  } else if (args.username || args.password) {
    // Partial arguments provided
    console.error('Error: Both --username and --password must be provided together');
    console.error('Run with --help for usage information');
    process.exit(1);
  } else {
    // Interactive mode
    credentials = await getCredentialsInteractively();
  }

  // Validate credentials
  const usernameError = validateUsername(credentials.username);
  if (usernameError) {
    console.error(`Error: ${usernameError}`);
    process.exit(1);
  }

  const passwordError = validatePassword(credentials.password);
  if (passwordError) {
    console.error(`Error: ${passwordError}`);
    process.exit(1);
  }

  // Connect to database
  await connectDB();

  try {
    // Create admin
    const admin = await createAdmin(credentials.username, credentials.password);
    console.log(`\nAdmin account created successfully!`);
    console.log(`Username: ${admin.username}`);
    console.log(`Created at: ${admin.createdAt}`);
  } catch (error) {
    console.error(`\nFailed to create admin: ${error.message}`);
    process.exit(1);
  } finally {
    // Disconnect from database
    await disconnectDB();
  }
}

// Run the script
main().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
