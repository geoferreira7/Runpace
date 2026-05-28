import { useState, useRef, useEffect } from 'react';
import { MapPin, Trash2, Plus } from 'lucide-react';

interface Point {
  x: number;
  y: number;
  lat: number;
  lng: number;
}

interface MapPickerProps {
  onDistanceChange: (distance: number) => void;
  onPointsChange: (points: Point[]) => void;
}

export function MapPicker({ onDistanceChange, onPointsChange }: MapPickerProps) {
  const [points, setPoints] = useState<Point[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gpsEnabled, setGpsEnabled] = useState(false);

  // Simula ativação do GPS
  useEffect(() => {
    const timeout = setTimeout(() => setGpsEnabled(true), 1500);
    return () => clearTimeout(timeout);
  }, []);

  // Desenha o mapa e os pontos
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Limpa o canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenha grid de fundo simulando mapa
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    // Desenha elementos de mapa simulados
    ctx.fillStyle = '#dcfce7';
    ctx.fillRect(50, 50, 100, 80);
    ctx.fillStyle = '#bfdbfe';
    ctx.fillRect(200, 150, 120, 60);
    
    // Labels simulados
    ctx.fillStyle = '#6b7280';
    ctx.font = '10px sans-serif';
    ctx.fillText('Parque', 70, 90);
    ctx.fillText('Lago', 235, 180);

    // Desenha linhas entre os pontos
    if (points.length > 1) {
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();

      // Desenha linhas pontilhadas mais finas conectando os pontos
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Desenha os pontos
    points.forEach((point, index) => {
      // Sombra do ponto
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.arc(point.x + 1, point.y + 1, 8, 0, Math.PI * 2);
      ctx.fill();

      // Ponto
      if (index === 0) {
        // Ponto inicial (verde)
        ctx.fillStyle = '#10b981';
      } else if (index === points.length - 1) {
        // Ponto final (vermelho)
        ctx.fillStyle = '#ef4444';
      } else {
        // Pontos intermediários (roxo)
        ctx.fillStyle = '#8b5cf6';
      }
      ctx.beginPath();
      ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
      ctx.fill();

      // Borda branca
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Número do ponto
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((index + 1).toString(), point.x, point.y);
    });
  }, [points]);

  // Calcula distância entre dois pontos (simulação baseada em pixels)
  const calculateDistance = (p1: Point, p2: Point): number => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const pixelDistance = Math.sqrt(dx * dx + dy * dy);
    // Converte pixels para km (aproximação: 100 pixels = 1 km)
    return pixelDistance / 100;
  };

  // Calcula distância total da rota
  const calculateTotalDistance = (pts: Point[]): number => {
    if (pts.length < 2) return 0;
    
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += calculateDistance(pts[i - 1], pts[i]);
    }
    return total;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !gpsEnabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Simula coordenadas GPS (lat/lng fictícias)
    const lat = -23.5505 + (y / canvas.height) * 0.1;
    const lng = -46.6333 + (x / canvas.width) * 0.1;

    const newPoint: Point = { x, y, lat, lng };
    const newPoints = [...points, newPoint];
    
    setPoints(newPoints);
    onPointsChange(newPoints);
    
    const distance = calculateTotalDistance(newPoints);
    onDistanceChange(distance);
  };

  const handleStartDrawing = () => {
    setIsDrawing(true);
    setPoints([]);
    onPointsChange([]);
    onDistanceChange(0);
  };

  const handleClearPoints = () => {
    setPoints([]);
    onPointsChange([]);
    onDistanceChange(0);
    setIsDrawing(false);
  };

  const handleRemoveLastPoint = () => {
    if (points.length > 0) {
      const newPoints = points.slice(0, -1);
      setPoints(newPoints);
      onPointsChange(newPoints);
      const distance = calculateTotalDistance(newPoints);
      onDistanceChange(distance);
    }
  };

  const totalDistance = calculateTotalDistance(points);

  return (
    <div className="space-y-4">
      {/* Status do GPS */}
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${gpsEnabled ? 'bg-green-500' : 'bg-yellow-500'} animate-pulse`} />
          <span className="text-sm text-gray-700">
            {gpsEnabled ? 'GPS Ativo' : 'Conectando GPS...'}
          </span>
        </div>
        {totalDistance > 0 && (
          <span className="text-sm font-medium text-purple-600">
            {totalDistance.toFixed(2)} km
          </span>
        )}
      </div>

      {/* Canvas do Mapa */}
      <div className="relative border-2 border-gray-300 rounded-lg overflow-hidden bg-gray-100">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          onClick={handleCanvasClick}
          className={`w-full ${isDrawing && gpsEnabled ? 'cursor-crosshair' : 'cursor-not-allowed'}`}
          style={{ maxWidth: '100%', height: 'auto' }}
        />
        
        {!gpsEnabled && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <div className="text-white text-center">
              <div className="animate-spin mb-2 mx-auto">⚙️</div>
              <p className="text-sm">Carregando mapa...</p>
            </div>
          </div>
        )}

        {!isDrawing && gpsEnabled && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="text-white text-center bg-black/50 p-6 rounded-lg">
              <MapPin className="mx-auto mb-3" size={48} />
              <p className="mb-4">Clique em "Iniciar Traçado" para marcar a rota</p>
            </div>
          </div>
        )}
      </div>

      {/* Instruções */}
      {isDrawing && points.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
          <p className="font-medium mb-1">📍 Como criar a rota:</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Clique no mapa para marcar o <strong>ponto inicial</strong></li>
            <li>Continue clicando para adicionar pontos intermediários</li>
            <li>O último ponto será o <strong>ponto final</strong></li>
          </ul>
        </div>
      )}

      {/* Legenda */}
      {points.length > 0 && (
        <div className="flex items-center justify-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
            <span className="text-gray-600">Início</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-purple-600 rounded-full border-2 border-white" />
            <span className="text-gray-600">Intermediário</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
            <span className="text-gray-600">Final</span>
          </div>
        </div>
      )}

      {/* Controles */}
      <div className="flex gap-3">
        {!isDrawing ? (
          <button
            type="button"
            onClick={handleStartDrawing}
            disabled={!gpsEnabled}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-colors ${
              gpsEnabled
                ? 'bg-purple-600 text-white hover:bg-purple-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Plus size={20} />
            Iniciar Traçado
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleRemoveLastPoint}
              disabled={points.length === 0}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Trash2 size={20} />
              Remover Último
            </button>
            <button
              type="button"
              onClick={handleClearPoints}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 size={20} />
              Limpar Tudo
            </button>
          </>
        )}
      </div>

      {/* Resumo dos pontos */}
      {points.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium mb-2">Pontos da Rota:</h4>
          <div className="space-y-1 text-xs">
            {points.map((point, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-gray-600">
                  {index === 0 ? '🟢 Início' : index === points.length - 1 ? '🔴 Final' : `🟣 Ponto ${index}`}
                </span>
                <span className="text-gray-500 font-mono">
                  {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="font-medium">Distância Total:</span>
              <span className="text-lg font-bold text-purple-600">{totalDistance.toFixed(2)} km</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
