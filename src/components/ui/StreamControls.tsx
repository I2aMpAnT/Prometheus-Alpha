import { useState, useCallback } from 'react';
import { usePlayerStore } from '../../store/usePlayerStore';
import { streamHandler } from '../../utils/streamHandler';

export function StreamControls() {
  const [url, setUrl] = useState('ws://localhost:8080');
  const [streamType, setStreamType] = useState<'websocket' | 'http-polling'>('websocket');
  const [pollInterval, setPollInterval] = useState(1000);

  const stream = usePlayerStore((state) => state.stream);

  const handleConnect = useCallback(() => {
    streamHandler.connect({
      url,
      type: streamType,
      pollInterval: streamType === 'http-polling' ? pollInterval : undefined,
    });
  }, [url, streamType, pollInterval]);

  const handleDisconnect = useCallback(() => {
    streamHandler.disconnect();
  }, []);

  const getStatusColor = () => {
    switch (stream.status) {
      case 'connected':
        return 'connected';
      case 'connecting':
        return 'connecting';
      default:
        return 'disconnected';
    }
  };

  const getStatusText = () => {
    switch (stream.status) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Error';
      default:
        return 'Disconnected';
    }
  };

  return (
    <div className="section">
      <h2>Live Stream</h2>

      <div className="stream-status">
        <div className={`status-indicator ${getStatusColor()}`} />
        <span style={{ fontSize: '13px' }}>{getStatusText()}</span>
        {stream.lastUpdate && stream.status === 'connected' && (
          <span style={{
            marginLeft: 'auto',
            fontSize: '11px',
            color: '#666',
          }}>
            Last update: {new Date(stream.lastUpdate).toLocaleTimeString()}
          </span>
        )}
      </div>

      {stream.error && (
        <div style={{
          marginTop: '8px',
          padding: '8px',
          background: 'rgba(239, 68, 68, 0.2)',
          borderRadius: '4px',
          color: '#ef4444',
          fontSize: '12px',
        }}>
          {stream.error}
        </div>
      )}

      <div style={{ marginTop: '12px' }}>
        <div className="stream-url">
          <input
            type="text"
            placeholder="Stream URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={stream.status === 'connected' || stream.status === 'connecting'}
          />
        </div>

        <div style={{
          display: 'flex',
          gap: '8px',
          marginTop: '8px',
        }}>
          <select
            value={streamType}
            onChange={(e) => setStreamType(e.target.value as 'websocket' | 'http-polling')}
            disabled={stream.status === 'connected' || stream.status === 'connecting'}
            style={{
              flex: 1,
              padding: '8px',
              background: '#0f3460',
              border: '1px solid #1a4a7a',
              borderRadius: '4px',
              color: 'white',
              fontSize: '13px',
            }}
          >
            <option value="websocket">WebSocket</option>
            <option value="http-polling">HTTP Polling</option>
          </select>

          {streamType === 'http-polling' && (
            <input
              type="number"
              min={100}
              max={10000}
              step={100}
              value={pollInterval}
              onChange={(e) => setPollInterval(Number(e.target.value))}
              disabled={stream.status === 'connected' || stream.status === 'connecting'}
              placeholder="Poll interval (ms)"
              style={{
                width: '100px',
                padding: '8px',
                background: '#0f3460',
                border: '1px solid #1a4a7a',
                borderRadius: '4px',
                color: 'white',
                fontSize: '13px',
              }}
            />
          )}
        </div>
      </div>

      <div style={{
        display: 'flex',
        gap: '8px',
        marginTop: '12px',
      }}>
        {stream.status === 'connected' || stream.status === 'connecting' ? (
          <button
            className="btn btn-secondary"
            onClick={handleDisconnect}
            style={{ flex: 1 }}
          >
            Disconnect
          </button>
        ) : (
          <button
            className="btn btn-primary"
            onClick={handleConnect}
            style={{ flex: 1 }}
          >
            Connect
          </button>
        )}
      </div>

      <div style={{
        marginTop: '16px',
        padding: '12px',
        background: 'rgba(15, 52, 96, 0.3)',
        borderRadius: '8px',
        fontSize: '11px',
        color: '#888',
      }}>
        <strong style={{ color: '#aaa' }}>Expected JSON Format:</strong>
        <pre style={{
          marginTop: '8px',
          whiteSpace: 'pre-wrap',
          fontFamily: 'monospace',
          fontSize: '10px',
        }}>
{`{
  "players": [
    {
      "id": "p1",
      "name": "Player1",
      "team": "red",
      "x": 10, "y": 0, "z": 5,
      "yaw": 90,
      "isAlive": true
    }
  ]
}`}
        </pre>
      </div>
    </div>
  );
}

export default StreamControls;
