/**
 * Field Vision Widget - Interactive Map with PHC locations
 * Uses Leaflet (Free, Open Source)
 * Shows field auditor evidence photos in modal
 */

import React, { useEffect, useState, useRef } from 'react';
import { MapPin, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

// We'll use Leaflet CSS via CDN in the HTML
// For TypeScript support, we'll use a simpler leaflet integration

interface PHCLocation {
  id: string;
  name: string;
  district: string;
  latitude: number;
  longitude: number;
  status: string;
  latestEvidence?: EvidencePhoto[];
}

interface EvidencePhoto {
  id: string;
  photoUrl: string;
  timestamp: string;
  progressPercentage: number;
  auditorName?: string;
  notes?: string;
}

interface MapProps {
  selectedDistrict?: string;
}

export const FieldVisionWidget: React.FC<MapProps> = ({ selectedDistrict = 'Rajkot' }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const [phcLocations, setPhcLocations] = useState<PHCLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPHC, setSelectedPHC] = useState<PHCLocation | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    loadPHCLocations();
  }, [selectedDistrict]);

  useEffect(() => {
    if (mapContainer.current && phcLocations.length > 0) {
      initializeMap();
    }
  }, [phcLocations]);

  const loadPHCLocations = async () => {
    try {
      setLoading(true);

      // Fetch projects with PHC locations
      const { data: projects, error: projectError } = await supabase
        .from('projects')
        .select('id, name, district, phc_location_latitude, phc_location_longitude, status')
        .eq('district', selectedDistrict)
        .not('phc_location_latitude', 'is', null);

      if (projectError) throw projectError;

      if (!projects || projects.length === 0) {
        setPhcLocations([]);
        return;
      }

      // Fetch latest evidence photos for each project
      const locationsWithEvidence: PHCLocation[] = [];

      for (const project of projects) {
        const { data: evidence } = await supabase
          .from('field_evidence')
          .select('id, photo_url, timestamp, progress_percentage, notes')
          .eq('project_id', project.id)
          .order('timestamp', { ascending: false })
          .limit(5);

        locationsWithEvidence.push({
          id: project.id,
          name: project.name,
          district: project.district,
          latitude: parseFloat(project.phc_location_latitude),
          longitude: parseFloat(project.phc_location_longitude),
          status: project.status,
          latestEvidence: evidence ? evidence.map(e => ({
            id: e.id,
            photoUrl: e.photo_url,
            timestamp: new Date(e.timestamp).toLocaleDateString('en-IN'),
            progressPercentage: e.progress_percentage,
            notes: e.notes
          })) : []
        });
      }

      setPhcLocations(locationsWithEvidence);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PHC locations');
      console.error('PHC loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const initializeMap = () => {
    if (!mapContainer.current) return;

    // Check if Leaflet is loaded from CDN
    if ((window as any).L) {
      const L = (window as any).L;

      // Destroy existing map if present
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Clear existing markers
      markersRef.current = [];

      // Initialize map
      const map = L.map(mapContainer.current).setView(
        [phcLocations[0]?.latitude || 22.3, phcLocations[0]?.longitude || 71],
        10
      );

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      // Add markers for each PHC
      phcLocations.forEach((phc) => {
        const marker = L.circleMarker([phc.latitude, phc.longitude], {
          radius: 8,
          fillColor: phc.status === 'active' ? '#10b981' : '#ef4444',
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(map);

        marker.on('click', () => {
          setSelectedPHC(phc);
          setCurrentPhotoIndex(0);
        });

        marker.bindPopup(`<div class="text-sm"><strong>${phc.name}</strong><br/>${phc.district}</div>`);
        markersRef.current.push(marker);
      });

      mapInstanceRef.current = map;
    } else {
      console.warn('Leaflet library not loaded. Include it via CDN in your HTML.');
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg p-6 flex items-center justify-center h-96">
        <div className="animate-pulse text-slate-400">Loading Map...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-red-900/20 to-red-800/20 rounded-lg p-6 border border-red-500/30 h-96 flex items-center justify-center">
        <div className="text-red-400 text-sm">{error}</div>
      </div>
    );
  }

  const currentPhoto = selectedPHC?.latestEvidence?.[currentPhotoIndex];

  return (
    <div className="rounded-lg overflow-hidden h-full flex flex-col bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-600/30">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700/50 bg-slate-900/50">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue-400" />
          <div>
            <h3 className="text-lg font-semibold text-white">Field Vision</h3>
            <p className="text-xs text-slate-400">{selectedDistrict} - {phcLocations.length} PHCs</p>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Map */}
        <div
          ref={mapContainer}
          className="flex-1 rounded-lg border border-slate-600/30 bg-slate-800 overflow-hidden"
          style={{ minHeight: '300px' }}
        >
          {phcLocations.length === 0 && (
            <div className="h-full flex items-center justify-center text-slate-400">
              No PHC locations available
            </div>
          )}
        </div>

        {/* Evidence Panel */}
        {selectedPHC && (
          <div className="w-48 flex flex-col bg-slate-800/50 rounded-lg border border-slate-600/30 p-3">
            {/* PHC Info */}
            <div className="mb-3 pb-3 border-b border-slate-700/50">
              <h4 className="font-semibold text-white text-sm truncate">{selectedPHC.name}</h4>
              <p className="text-xs text-slate-400">{selectedPHC.district}</p>
              <span className={`inline-block text-xs px-2 py-1 rounded mt-2 ${
                selectedPHC.status === 'active'
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-red-500/20 text-red-400'
              }`}>
                {selectedPHC.status}
              </span>
            </div>

            {/* Evidence Photos */}
            {selectedPHC.latestEvidence && selectedPHC.latestEvidence.length > 0 ? (
              <div className="flex-1 flex flex-col">
                {/* Current Photo */}
                {currentPhoto && (
                  <div className="flex-1 flex flex-col">
                    <div className="flex-1 bg-slate-900/50 rounded border border-slate-600/30 overflow-hidden mb-3">
                      <img
                        src={currentPhoto.photoUrl}
                        alt="Evidence"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"%3E%3Ccircle cx="12" cy="12" r="10" fill="%23333"%3E%3C/circle%3E%3C/svg%3E';
                        }}
                      />
                    </div>

                    {/* Photo Info */}
                    <div className="space-y-2 text-xs">
                      <div>
                        <p className="text-slate-400">Date</p>
                        <p className="text-white font-semibold">{currentPhoto.timestamp}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Progress</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-slate-700 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-blue-500 h-full transition-all"
                              style={{ width: `${currentPhoto.progressPercentage}%` }}
                            />
                          </div>
                          <span className="text-white font-bold">{currentPhoto.progressPercentage}%</span>
                        </div>
                      </div>
                      {currentPhoto.notes && (
                        <div>
                          <p className="text-slate-400">Notes</p>
                          <p className="text-slate-300 text-xs line-clamp-2">{currentPhoto.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Navigation */}
                {selectedPHC.latestEvidence.length > 1 && (
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700/50">
                    <button
                      onClick={() => setCurrentPhotoIndex(Math.max(0, currentPhotoIndex - 1))}
                      disabled={currentPhotoIndex === 0}
                      className="p-1 rounded hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4 text-slate-400" />
                    </button>
                    <span className="text-xs text-slate-400">
                      {currentPhotoIndex + 1} / {selectedPHC.latestEvidence.length}
                    </span>
                    <button
                      onClick={() =>
                        setCurrentPhotoIndex(
                          Math.min(selectedPHC.latestEvidence.length - 1, currentPhotoIndex + 1)
                        )
                      }
                      disabled={currentPhotoIndex === selectedPHC.latestEvidence.length - 1}
                      className="p-1 rounded hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
                No evidence photos
              </div>
            )}

            {/* Close Button */}
            <button
              onClick={() => setSelectedPHC(null)}
              className="mt-3 p-2 rounded bg-slate-700/30 hover:bg-slate-700/60 transition-colors"
            >
              <X className="w-4 h-4 text-slate-300 mx-auto" />
            </button>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="px-4 py-2 border-t border-slate-700/50 bg-slate-900/50 text-xs flex gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-slate-400">Active</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-slate-400">Inactive</span>
        </div>
      </div>
    </div>
  );
};
