import { useCallback, useState, useRef } from 'react';
import { parseCSVFile, generateSampleCSV, parseCSV } from '../../utils/csvParser';
import { usePlayerStore } from '../../store/usePlayerStore';

interface CSVUploadProps {
  onUploadComplete?: () => void;
}

export function CSVUpload({ onUploadComplete }: CSVUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{
    totalRows: number;
    uniquePlayers: number;
    frameCount: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadFrames = usePlayerStore((state) => state.loadFrames);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }

    setIsLoading(true);
    setError(null);
    setStats(null);

    try {
      const result = await parseCSVFile(file);

      if (!result.success) {
        setError(result.error || 'Failed to parse CSV');
        return;
      }

      if (result.frames.length === 0) {
        setError('No valid player data found in CSV');
        return;
      }

      loadFrames(result.frames);
      setStats({
        totalRows: result.stats.totalRows,
        uniquePlayers: result.stats.uniquePlayers,
        frameCount: result.stats.frameCount,
      });
      onUploadComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [loadFrames, onUploadComplete]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleLoadSample = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setStats(null);

    try {
      const sampleCSV = generateSampleCSV();
      const result = await parseCSV(sampleCSV);

      if (!result.success) {
        setError(result.error || 'Failed to parse sample data');
        return;
      }

      loadFrames(result.frames);
      setStats({
        totalRows: result.stats.totalRows,
        uniquePlayers: result.stats.uniquePlayers,
        frameCount: result.stats.frameCount,
      });
      onUploadComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [loadFrames, onUploadComplete]);

  return (
    <div className="section">
      <h2>Upload CSV</h2>

      <div
        className={`file-upload ${isDragging ? 'dragover' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleInputChange}
        />

        {isLoading ? (
          <>
            <div className="file-upload-icon">⏳</div>
            <div className="file-upload-text">Processing...</div>
          </>
        ) : (
          <>
            <div className="file-upload-icon">📁</div>
            <div className="file-upload-text">
              <strong>Click to upload</strong> or drag and drop
              <br />
              <span style={{ fontSize: '12px', color: '#666' }}>CSV files only</span>
            </div>
          </>
        )}
      </div>

      {error && (
        <div style={{
          marginTop: '12px',
          padding: '10px',
          background: 'rgba(239, 68, 68, 0.2)',
          border: '1px solid #ef4444',
          borderRadius: '6px',
          color: '#ef4444',
          fontSize: '13px',
        }}>
          {error}
        </div>
      )}

      {stats && (
        <div style={{
          marginTop: '12px',
          padding: '10px',
          background: 'rgba(74, 222, 128, 0.1)',
          border: '1px solid #4ade80',
          borderRadius: '6px',
          color: '#4ade80',
          fontSize: '13px',
        }}>
          Loaded {stats.frameCount} frames with {stats.uniquePlayers} players
        </div>
      )}

      <button
        className="btn btn-secondary"
        onClick={handleLoadSample}
        disabled={isLoading}
        style={{ marginTop: '12px', width: '100%' }}
      >
        Load Sample Data
      </button>

      <div style={{
        marginTop: '16px',
        padding: '12px',
        background: 'rgba(15, 52, 96, 0.3)',
        borderRadius: '8px',
        fontSize: '11px',
        color: '#888',
      }}>
        <strong style={{ color: '#aaa' }}>Expected CSV Format:</strong>
        <pre style={{
          marginTop: '8px',
          whiteSpace: 'pre-wrap',
          fontFamily: 'monospace',
          fontSize: '10px',
        }}>
{`timestamp,playerId,playerName,team,posX,posY,posZ,rotationYaw,isAlive
0,p1,Player1,red,10,0,5,90,true
0,p2,Player2,blue,-10,0,-5,270,true`}
        </pre>
      </div>
    </div>
  );
}

export default CSVUpload;
