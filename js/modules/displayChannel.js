// DisplayChannel - BroadcastChannel wrapper for dual-screen communication

class DisplayChannel {
    constructor() {
        this._channel = null;
        this._readyListeners = [];
        this._init();
    }

    _init() {
        try {
            this._channel = new BroadcastChannel('innovate-display');
        } catch (e) {
            console.warn('BroadcastChannel not supported in this browser.');
        }
    }

    // Send a message to the display window
    send(type, data = {}) {
        if (this._channel) {
            this._channel.postMessage({ type, data, timestamp: Date.now() });
        }
    }

    // Listen for incoming messages (used by display window)
    onMessage(callback) {
        if (this._channel) {
            this._channel.addEventListener('message', (e) => callback(e.data));
        }
    }

    close() {
        if (this._channel) {
            this._channel.close();
        }
    }
}

// Singleton instance shared across the app
export const displayChannel = new DisplayChannel();
export default DisplayChannel;
