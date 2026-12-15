/**
 * Shared leveled logger for diagnostics inside page objects (cleanup/catch
 * blocks mainly) — console-only, no external dependency since this suite's
 * scale doesn't justify one (see Strike's winston-based equivalent, which a
 * much larger multi-module suite does warrant).
 */
type Level = "info" | "warn" | "error" | "debug";

function emit(level: Level, message: string) {
  const timestamp = new Date().toISOString();
  const line = `${timestamp} ${level}: ${message}`;
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

const Logger = {
  info: (message: string) => emit("info", message),
  warn: (message: string) => emit("warn", message),
  error: (message: string) => emit("error", message),
  debug: (message: string) => {
    if (process.env.LOG_LEVEL === "debug") emit("debug", message);
  },
};

export default Logger;
