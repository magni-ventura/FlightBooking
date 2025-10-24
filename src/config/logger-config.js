

const { createLogger, format, transports } = require("winston");
const { combine, timestamp, printf, colorize, errors } = format;
const DailyRotateFile = require("winston-daily-rotate-file");
const path = require("path");

// Define logs directory
const logDir = path.join(__dirname, "../logs");

// Custom log format
const customFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${stack || message}`;
});

// Monthly rotating file for general logs
const infoRotateTransport = new DailyRotateFile({
  dirname: logDir,
  filename: "app-%DATE%.log",
  datePattern: "YYYY-MM", // Rotate once every month
  zippedArchive: true, // Automatically compress old logs
  maxSize: "20m", // If file exceeds 20MB, rotate sooner
  maxFiles: "30d", // Delete logs older than 30 days
  level: "info",
});

// Monthly rotating file for error logs
const errorRotateTransport = new DailyRotateFile({
  dirname: logDir,
  filename: "error-%DATE%.log",
  datePattern: "YYYY-MM", // Monthly rotation
  zippedArchive: true,
  maxSize: "20m",
  maxFiles: "30d",
  level: "error",
});

// Create the logger instance
const logger = createLogger({
  level: "info",
  format: combine(
    colorize(), // Add color to console output
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    errors({ stack: true }), // Capture full stack traces for errors
    customFormat
  ),
  transports: [
    new transports.Console(), // Console output
    
    infoRotateTransport,      // General info logs
    errorRotateTransport,     // Error logs
  ],
  exceptionHandlers: [
    new transports.File({ filename: path.join(logDir, "exceptions.log") }),
  ],
  rejectionHandlers: [
    new transports.File({ filename: path.join(logDir, "rejections.log") }),
  ],
  exitOnError: false, // Don’t exit on handled exceptions
});

module.exports = logger;
