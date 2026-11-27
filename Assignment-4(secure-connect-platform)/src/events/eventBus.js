const EventEmitter = require('node:events');

const eventBus = new EventEmitter();
eventBus.setMaxListeners(30);

// Central event listeners make important activity visible in the server console.
// Do not log passwords, JWTs, or other secrets here.
const loggedEvents = [
  'user:registered',
  'user:logged-in',
  'note:created',
  'note:updated',
  'note:deleted',
  'chat:message'
];

for (const eventName of loggedEvents) {
  eventBus.on(eventName, (payload = {}) => {
    const safePayload = { ...payload };
    console.log(`[event:${eventName}] ${new Date().toISOString()} ${JSON.stringify(safePayload)}`);
  });
}

module.exports = eventBus;
