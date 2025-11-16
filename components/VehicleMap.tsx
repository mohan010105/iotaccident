import React, { useState, useEffect, useRef, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { MapMarkerIcon, GeofenceIcon, TrashIcon, CameraIcon, UserCircleIcon, DownloadIcon } from './icons';

interface VehicleMapProps {
  latitude?: number;
  longitude?: number;
  onGeofenceAlert: (type: 'enter' | 'exit' | 'set' | 'clear', details: { lat?: number; lng?: number; radius?: number }) => void;
}

// Haversine formula to calculate distance between two lat/lng points
function getDistanceInKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

const VehicleMap: React.FC<VehicleMapProps> = ({ latitude, longitude, onGeofenceAlert }) => {
  const [geofenceCenter, setGeofenceCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [geofenceRadiusKm, setGeofenceRadiusKm] = useState<number>(1);
  const vehicleInsideStatus = useRef<boolean | null>(null);

  // State for camera feature
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [vehiclePhoto, setVehiclePhoto] = useState<{ src: string; lat: number; lng: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // State and refs for map visualization
  const [markerPosition, setMarkerPosition] = useState({ transform: 'translate(-50%, -50%)' });
  const [geofencePosition, setGeofencePosition] = useState<{ top: string; left: string; width: string; height: string } | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapOriginRef = useRef<{ lat: number; lng: number } | null>(null);
  const VIEWPORT_DEGREES = 0.015; // The range of lat/lng visible in the map

  // Effect to update marker and geofence positions
  useEffect(() => {
    if (latitude === undefined || longitude === undefined || !mapContainerRef.current) {
      return;
    }

    // Set map origin on first valid coordinates
    if (!mapOriginRef.current) {
      mapOriginRef.current = { lat: latitude, lng: longitude };
    }

    // --- Calculate Marker Position ---
    const deltaLng = longitude - mapOriginRef.current.lng;
    const deltaLat = latitude - mapOriginRef.current.lat;

    // Convert GPS delta to a percentage offset from the map's center
    const percentOffsetX = (deltaLng / VIEWPORT_DEGREES) * 100;
    const percentOffsetY = (deltaLat / VIEWPORT_DEGREES) * -100; // Y-axis is inverted for screen coordinates

    // Clamp values to keep the marker mostly within view
    const clampedX = Math.max(-45, Math.min(45, percentOffsetX));
    const clampedY = Math.max(-45, Math.min(45, percentOffsetY));

    // Update marker position using CSS transform for smoother animation
    setMarkerPosition({
      transform: `translate(calc(-50% + ${clampedX}%), calc(-50% + ${clampedY}%))`,
    });


    // --- Calculate Geofence Position & Size ---
    if (geofenceCenter) {
      const fenceDeltaLng = geofenceCenter.lng - mapOriginRef.current.lng;
      const fenceDeltaLat = geofenceCenter.lat - mapOriginRef.current.lat;

      const fencePercentOffsetX = (fenceDeltaLng / VIEWPORT_DEGREES) * 100;
      const fencePercentOffsetY = (fenceDeltaLat / VIEWPORT_DEGREES) * -100;

      // Convert radius from km to a percentage of the map container's width/height
      const KM_PER_DEGREE_LAT = 111.32;
      const radiusInDegrees = geofenceRadiusKm / KM_PER_DEGREE_LAT;
      const radiusPercentOfViewport = (radiusInDegrees / VIEWPORT_DEGREES) * 200; // *200 for diameter

      setGeofencePosition({
        left: `calc(50% + ${fencePercentOffsetX}%)`,
        top: `calc(50% + ${fencePercentOffsetY}%)`,
        width: `${radiusPercentOfViewport}%`,
        height: `${radiusPercentOfViewport}%`,
      });
    } else {
      setGeofencePosition(null);
    }
  }, [latitude, longitude, geofenceCenter, geofenceRadiusKm]);


  const handleSetGeofence = () => {
    if (latitude !== undefined && longitude !== undefined) {
      setGeofenceCenter({ lat: latitude, lng: longitude });
      onGeofenceAlert('set', { lat: latitude, lng: longitude });
    }
  };

  const handleClearGeofence = () => {
    setGeofenceCenter(null);
    vehicleInsideStatus.current = null;
    onGeofenceAlert('clear', {});
  };
  
  const distanceToCenter = geofenceCenter && latitude !== undefined && longitude !== undefined
    ? getDistanceInKm(latitude, longitude, geofenceCenter.lat, geofenceCenter.lng)
    : null;
    
  const isInside = distanceToCenter !== null && distanceToCenter <= geofenceRadiusKm;

  // This effect is responsible for triggering alerts when the vehicle enters or exits the geofence.
  useEffect(() => {
    if (distanceToCenter === null) {
      return;
    }

    if (vehicleInsideStatus.current === null) {
      vehicleInsideStatus.current = isInside;
      return;
    }

    const hasEntered = isInside && !vehicleInsideStatus.current;
    const hasExited = !isInside && vehicleInsideStatus.current;

    if (hasEntered) {
      onGeofenceAlert('enter', { radius: geofenceRadiusKm });
    } else if (hasExited) {
      onGeofenceAlert('exit', { radius: geofenceRadiusKm });
    }

    vehicleInsideStatus.current = isInside;
    
  }, [isInside, distanceToCenter, geofenceRadiusKm, onGeofenceAlert]);

  const handleExportMap = () => {
    if (mapContainerRef.current) {
      html2canvas(mapContainerRef.current, {
        useCORS: true,
        backgroundColor: '#2C2C2C', // Matches the map's bg-gray-700
      }).then(canvas => {
        const link = document.createElement('a');
        link.download = `vehicle_map_${new Date().toISOString()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      });
    }
  };

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const handleOpenCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraOpen(true);
      } catch (err) {
        console.error("Error accessing camera: ", err);
        alert("Could not access camera. Please ensure permissions are granted.");
      }
    }
  };

  const handleCloseCamera = useCallback(() => {
    stopCameraStream();
    setIsCameraOpen(false);
  }, [stopCameraStream]);

  const handleCapturePhoto = () => {
    if (videoRef.current && latitude !== undefined && longitude !== undefined) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        setVehiclePhoto({
          src: canvas.toDataURL('image/png'),
          lat: latitude,
          lng: longitude,
        });
      }
      handleCloseCamera();
    }
  };

  useEffect(() => {
    // Cleanup function to stop camera when component unmounts
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);


  return (
    <>
      <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Vehicle Location</h2>
          <div className="flex items-center space-x-1">
             <button
               onClick={handleOpenCamera}
               disabled={latitude === undefined}
               className="p-2 text-gray-400 hover:text-blue-500 transition-colors disabled:text-gray-600 disabled:cursor-not-allowed"
               aria-label="Take vehicle photo"
               title="Take vehicle photo"
             >
               <CameraIcon className="w-5 h-5" />
             </button>
             <button
               onClick={handleExportMap}
               disabled={latitude === undefined}
               className="p-2 text-gray-400 hover:text-green-500 transition-colors disabled:text-gray-600 disabled:cursor-not-allowed"
               aria-label="Export map as image"
               title="Export map as image"
             >
               <DownloadIcon className="w-5 h-5" />
             </button>
            {geofenceCenter ? (
               <button onClick={handleClearGeofence} className="p-2 text-gray-400 hover:text-red-500 transition-colors" title="Clear Geofence"><TrashIcon className="w-5 h-5"/></button>
            ) : (
               <button onClick={handleSetGeofence} disabled={latitude === undefined} className="flex items-center space-x-2 px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-semibold disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors" title="Set Geofence at current location"><GeofenceIcon className="w-4 h-4" /> <span>Set</span></button>
            )}
          </div>
        </div>

        <div ref={mapContainerRef} className="relative aspect-video rounded-lg overflow-hidden bg-gray-700 mb-4 border border-gray-600">
          <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px)`, backgroundSize: '2rem 2rem', backgroundPosition: 'center center' }}></div>
          <div className="absolute top-1/2 left-0 right-0 h-px bg-gray-600/50"></div>
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-600/50"></div>
          
          {geofencePosition && (
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 border-2 border-dashed border-blue-400 bg-blue-500/10 rounded-full transition-all duration-500 ease-in-out"
              style={geofencePosition}
            ></div>
          )}

          {latitude !== undefined && (
             <div
              className="absolute top-1/2 left-1/2 transition-transform duration-1000 ease-linear"
              style={markerPosition}
            >
              <div className="relative flex items-center justify-center w-10 h-10">
                  <span className="absolute w-16 h-16 bg-red-500/20 rounded-full animate-ping"></span>
                  <MapMarkerIcon className="relative w-10 h-10 text-red-500" />
              </div>
            </div>
          )}
        </div>

        {latitude !== undefined && longitude !== undefined ? (
          <div className="grid grid-cols-2 gap-4 text-center mb-4">
            <div><p className="text-sm text-gray-400">Latitude</p><p className="text-lg font-mono font-semibold text-white">{latitude.toFixed(6)}</p></div>
            <div><p className="text-sm text-gray-400">Longitude</p><p className="text-lg font-mono font-semibold text-white">{longitude.toFixed(6)}</p></div>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-4 mb-4"><p>Acquiring GPS signal...</p></div>
        )}

        {geofenceCenter && (
          <div className="bg-gray-700/50 p-4 rounded-lg">
            <div className="mb-3">
              <label htmlFor="radius" className="text-sm font-medium text-gray-400 flex justify-between"><span>Geofence Radius</span> <span className="font-bold text-white">{geofenceRadiusKm.toFixed(1)} km</span></label>
              <input type="range" id="radius" min="0.5" max="10" step="0.1" value={geofenceRadiusKm} onChange={e => setGeofenceRadiusKm(parseFloat(e.target.value))} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500" />
            </div>
            <div className={`p-2 rounded text-center text-sm font-semibold ${isInside ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
              Status: Vehicle is {isInside ? 'INSIDE' : 'OUTSIDE'} Geofence
              {distanceToCenter !== null && ` (${distanceToCenter.toFixed(2)} km from center)`}
            </div>
          </div>
        )}

        <div className="mt-4">
          <h3 className="text-lg font-semibold text-white mb-2">Vehicle Photo</h3>
          <div className="aspect-video bg-gray-700 rounded-lg flex items-center justify-center relative border border-gray-600">
              {vehiclePhoto ? (
                  <>
                      <img src={vehiclePhoto.src} alt="Vehicle" className="w-full h-full object-cover rounded-lg" />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-white text-xs font-mono rounded-b-lg text-center">
                          Photo taken at: {vehiclePhoto.lat.toFixed(4)}, {vehiclePhoto.lng.toFixed(4)}
                      </div>
                      <button 
                        onClick={() => setVehiclePhoto(null)} 
                        className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white hover:bg-red-600/80 transition-colors"
                        aria-label="Clear photo"
                        title="Clear photo"
                      >
                          <TrashIcon className="w-4 h-4"/>
                      </button>
                  </>
              ) : (
                  <div className="text-center text-gray-500">
                      <UserCircleIcon className="w-16 h-16 mx-auto text-gray-600" />
                      <p className="mt-2 text-sm">No photo taken</p>
                  </div>
              )}
          </div>
        </div>
      </div>

      {isCameraOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50 animate-fade-in">
          <div className="bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-700">
            <video ref={videoRef} autoPlay playsInline className="w-full max-w-lg rounded-lg mb-4"></video>
            <div className="flex justify-center space-x-4">
                <button onClick={handleCapturePhoto} className="px-6 py-2 rounded-lg font-semibold text-white transition-colors duration-200 bg-blue-600 hover:bg-blue-700">
                  Capture
                </button>
                <button onClick={handleCloseCamera} className="px-6 py-2 rounded-lg font-semibold text-white transition-colors duration-200 bg-gray-600 hover:bg-gray-500">
                  Cancel
                </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VehicleMap;
