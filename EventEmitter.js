// EventEmitter.js
// A simple event bus to facilitate communication between modules without direct dependencies.

class EventEmitter {
    constructor() {
        this.events = {};
    }

    on(eventName, listener) {
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }
        this.events[eventName].push(listener);
    }

    off(eventName, listener) {
        if (!this.events[eventName]) return;
        this.events[eventName] = this.events[eventName].filter(
            (eventListener) => eventListener !== listener
        );
    }

    emit(eventName, data) {
        if (!this.events[eventName]) return;
        this.events[eventName].forEach((listener) => listener(data));
    }
}

export const eventEmitter = new EventEmitter();