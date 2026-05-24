/**
 * Mock WebSocket implementation for simulating real-time connections
 * without requiring an actual WebSocket server.
 */

export type MockWebSocketEvent = Event | CloseEvent | MessageEvent;
export type MockWebSocketEventHandler = (event: MockWebSocketEvent) => void;

export class MockWebSocket {
  // WebSocket readyState constants
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;

  readyState: number = MockWebSocket.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;

  private url: string;
  private messageQueue: string[] = [];
  private closed: boolean = false;

  constructor(url: string) {
    this.url = url;

    // Simulate connection delay
    setTimeout(() => {
      if (!this.closed) {
        this.readyState = MockWebSocket.OPEN;
        if (this.onopen) {
          this.onopen(new Event('open'));
        }
      }
    }, 500);
  }

  /**
   * Send a message through the WebSocket.
   * In mock mode, this simply queues the message for logging.
   */
  send(data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
    if (this.readyState !== MockWebSocket.OPEN) {
      console.warn(`[MockWebSocket] Cannot send: connection not open (readyState: ${this.readyState})`);
      return;
    }
    const message = typeof data === 'string' ? data : JSON.stringify(data);
    console.log(`[MockWebSocket] Sent: ${message.substring(0, 100)}...`);
    this.messageQueue.push(message);
  }

  /**
   * Close the WebSocket connection.
   */
  close(code?: number, reason?: string): void {
    if (this.closed) return;
    this.closed = true;
    this.readyState = MockWebSocket.CLOSED;
    if (this.onclose) {
      this.onclose(new CloseEvent('close', { code, reason }));
    }
  }

   /**
    * Simulate receiving a message from the server.
    * This is used internally to trigger onmessage handlers.
    */
   simulateMessage(data: unknown): void {
     if (this.readyState === MockWebSocket.OPEN && this.onmessage) {
       const payload = typeof data === 'string' ? data : JSON.stringify(data);
       const event = new MessageEvent('message', {
         data: payload,
         origin: this.url,
         lastEventId: '',
       });
       this.onmessage(event);
     }
   }

  /**
   * Simulate an error event.
   */
  simulateError(event: Event): void {
    if (this.onerror) {
      this.onerror(event);
    }
  }
}
