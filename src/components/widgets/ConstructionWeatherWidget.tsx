/**
 * Construction Weather Widget
 * Fetches weather from OpenMeteo API (Free, No Auth Required)
 * Auto-flags projects as delayed if heavy rain (>50mm)
 */

import React, { useEffect, useState } from 'react';
import { Cloud, CloudRain, Sun, Wind, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface WeatherData {
  district: string;
  temperature: number;
  humidity: number;
  rainfall: number;
  condition: string;
  windSpeed: number;
  isRaining: boolean;
  rainfallAlert: boolean;
  lastFetched: string;
}

interface ProjectDelay {
  projectId: string;
  projectName: string;
  flaggedReason: string;
}

// OpenMeteo API endpoints for Gujarat districts
const DISTRICT_COORDINATES: Record<string, { lat: number; lon: number }> = {
  'Rajkot': { lat: 22.3039, lon: 70.8022 },
  'Ahmedabad': { lat: 23.0225, lon: 72.5714 },
  'Surat': { lat: 21.1458, lon: 72.8342 },
  'Vadodara': { lat: 22.3072, lon: 73.1812 },
  'Jamnagar': { lat: 22.4707, lon: 70.0883 },
  'Bhavnagar': { lat: 21.7645, lon: 71.9520 },
  'Gandhinagar': { lat: 23.2156, lon: 72.6369 },
  'Anand': { lat: 22.5646, lon: 72.9289 }
};

/**
 * Fetch weather from OpenMeteo (Free API)
 * No authentication required
 */
const fetchWeatherFromOpenMeteo = async (
  district: string
): Promise<WeatherData | null> => {
  try {
    const coords = DISTRICT_COORDINATES[district];
    if (!coords) return null;

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=precipitation_sum&temperature_unit=celsius&wind_speed_unit=kmh&timezone=Asia/Kolkata`
    );

    if (!response.ok) throw new Error('OpenMeteo API failed');

    const data = await response.json();
    const current = data.current;
    const daily = data.daily;

    // WMO Weather codes: 51-67 = rain
    const isRaining = [51, 53, 55, 61, 63, 65, 71, 73, 75, 77, 80, 81, 82, 85, 86].includes(
      current.weather_code
    );

    const rainfallToday = daily.precipitation_sum[0] || 0;
    const rainfallAlert = rainfallToday > 50; // Alert if >50mm rain

    return {
      district,
      temperature: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      rainfall: rainfallToday,
      condition: getWeatherCondition(current.weather_code),
      windSpeed: current.wind_speed_10m,
      isRaining,
      rainfallAlert,
      lastFetched: new Date().toLocaleTimeString('en-IN')
    };
  } catch (error) {
    console.error(`Weather fetch error for ${district}:`, error);
    return null;
  }
};

/**
 * Map WMO weather codes to readable conditions
 */
const getWeatherCondition = (code: number): string => {
  if ([0].includes(code)) return 'Clear Sky';
  if ([1, 2].includes(code)) return 'Partly Cloudy';
  if ([3].includes(code)) return 'Overcast';
  if ([45, 48].includes(code)) return 'Foggy';
  if ([51, 53, 55].includes(code)) return 'Drizzle';
  if ([61, 63, 65].includes(code)) return 'Rain';
  if ([71, 73, 75, 77].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Heavy Rain';
  if ([85, 86].includes(code)) return 'Heavy Snow Showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Unknown';
};

/**
 * Flag all projects in a district as delayed due to rain
 */
const flagProjectsForRain = async (
  district: string,
  rainfallMm: number
): Promise<ProjectDelay[]> => {
  try {
    // Get all active projects in the district
    const { data: projects, error: projectError } = await supabase
      .from('projects')
      .select('id, name')
      .eq('district', district)
      .eq('status', 'active')
      .is('weather_impact', false); // Not yet flagged for weather

    if (projectError) throw projectError;

    if (!projects || projects.length === 0) return [];

    const flaggedProjects: ProjectDelay[] = [];

    // Create delay records for each project
    for (const project of projects) {
      const { error: delayError } = await supabase
        .from('project_delays')
        .insert({
          project_id: project.id,
          delay_reason: 'Heavy rainfall affecting construction',
          external_factor: 'weather',
          rainfall_impact: rainfallMm,
          affected_days: rainfallMm > 100 ? 3 : 1 // More rain = more days affected
        });

      if (!delayError) {
        // Update project to mark weather impact
        await supabase
          .from('projects')
          .update({
            weather_impact: true,
            delay_reason: `Rain impact: ${rainfallMm}mm recorded on ${new Date().toLocaleDateString('en-IN')}`
          })
          .eq('id', project.id);

        flaggedProjects.push({
          projectId: project.id,
          projectName: project.name,
          flaggedReason: `Heavy rain (${rainfallMm.toFixed(1)}mm) flagged on ${new Date().toLocaleDateString('en-IN')}`
        });
      }
    }

    return flaggedProjects;
  } catch (error) {
    console.error('Error flagging projects for rain:', error);
    return [];
  }
};

/**
 * Update weather data in Supabase cache
 */
const updateWeatherCache = async (weatherData: WeatherData) => {
  try {
    await supabase
      .from('weather_data')
      .upsert(
        {
          district: weatherData.district,
          latitude: DISTRICT_COORDINATES[weatherData.district]?.lat || 0,
          longitude: DISTRICT_COORDINATES[weatherData.district]?.lon || 0,
          temperature: weatherData.temperature,
          humidity: weatherData.humidity,
          rainfall_mm: weatherData.rainfall,
          weather_condition: weatherData.condition,
          wind_speed: weatherData.windSpeed,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'district' }
      );
  } catch (error) {
    console.error('Error updating weather cache:', error);
  }
};

interface ConstructionWeatherWidgetProps {
  selectedDistrict?: string;
}

export const ConstructionWeatherWidget: React.FC<ConstructionWeatherWidgetProps> = ({
  selectedDistrict = 'Rajkot'
}) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flaggedProjects, setFlaggedProjects] = useState<ProjectDelay[]>([]);

  useEffect(() => {
    fetchWeather();
    // Refresh every 30 minutes
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedDistrict]);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      const weatherData = await fetchWeatherFromOpenMeteo(selectedDistrict);

      if (!weatherData) {
        setError('Weather data not available for this district');
        return;
      }

      setWeather(weatherData);
      await updateWeatherCache(weatherData);

      // If heavy rain, flag projects
      if (weatherData.rainfallAlert) {
        const flagged = await flagProjectsForRain(selectedDistrict, weatherData.rainfall);
        setFlaggedProjects(flagged);
      } else {
        setFlaggedProjects([]);
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch weather');
      console.error('Weather fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg p-6 flex items-center justify-center h-72">
        <div className="animate-pulse text-slate-400">Loading Weather...</div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-gradient-to-br from-yellow-900/20 to-yellow-800/20 rounded-lg p-6 border border-yellow-500/30 h-72 flex items-center justify-center">
        <div className="text-yellow-400 text-sm">{error || 'Weather unavailable'}</div>
      </div>
    );
  }

  const isAlertVisible = weather.rainfallAlert || weather.isRaining;
  const bgColor = isAlertVisible 
    ? 'bg-gradient-to-br from-orange-900/20 to-red-900/20 border-orange-500/30' 
    : 'bg-gradient-to-br from-blue-900/20 to-slate-800/20 border-blue-500/30';

  const WeatherIcon = weather.condition.includes('Rain')
    ? CloudRain
    : weather.condition.includes('Cloud')
    ? Cloud
    : Sun;

  return (
    <div className={`rounded-lg p-6 border transition-all duration-300 ${bgColor} h-full flex flex-col`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Construction Weather</h3>
          <p className="text-xs text-slate-400">{weather.district}</p>
        </div>
        <div className={`p-2 rounded-lg ${isAlertVisible ? 'bg-red-500/20' : 'bg-blue-500/20'}`}>
          <WeatherIcon className={`w-6 h-6 ${isAlertVisible ? 'text-red-400' : 'text-blue-400'}`} />
        </div>
      </div>

      {/* Heavy Rain Alert */}
      {weather.rainfallAlert && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-2 animate-pulse">
          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-red-300">
            <p className="font-semibold">🚨 HEAVY RAINFALL ALERT</p>
            <p>{weather.rainfall.toFixed(1)}mm rain recorded</p>
            <p className="mt-1">{flaggedProjects.length} project(s) flagged as delayed</p>
          </div>
        </div>
      )}

      {/* Weather Main Display */}
      <div className="flex items-center justify-between py-4">
        <div>
          <div className="text-5xl font-bold text-white">{weather.temperature.toFixed(1)}°C</div>
          <div className="text-lg text-slate-300 mt-2">{weather.condition}</div>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <Cloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs text-slate-400">Humidity</p>
            <p className="text-xl font-bold text-white">{weather.humidity}%</p>
          </div>
          <div className="text-center">
            <Wind className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs text-slate-400">Wind</p>
            <p className="text-xl font-bold text-white">{weather.windSpeed.toFixed(1)}</p>
            <p className="text-xs text-slate-500">km/h</p>
          </div>
        </div>
      </div>

      {/* Rainfall Info */}
      <div className="bg-slate-700/30 rounded-lg p-3 my-4">
        <p className="text-xs text-slate-400 mb-2">Rainfall (24h)</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-slate-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((weather.rainfall / 100) * 100, 100)}%` }}
            />
          </div>
          <span className={`text-sm font-bold ${weather.rainfallAlert ? 'text-red-400' : 'text-blue-400'}`}>
            {weather.rainfall.toFixed(1)}mm
          </span>
        </div>
        {weather.rainfallAlert && (
          <p className="text-xs text-red-400 mt-2">⚠️ Construction halted ({'>'} 50mm threshold)</p>
        )}
      </div>

      {/* Flagged Projects */}
      {flaggedProjects.length > 0 && (
        <div className="flex-1 overflow-hidden">
          <p className="text-xs font-semibold text-yellow-400 mb-2">Delayed Projects</p>
          <div className="space-y-2 overflow-y-auto max-h-24">
            {flaggedProjects.map((project) => (
              <div key={project.projectId} className="bg-red-500/10 border border-red-500/30 rounded p-2 text-xs">
                <p className="font-semibold text-red-300">{project.projectName}</p>
                <p className="text-red-400 text-xs">{project.flaggedReason}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Updated */}
      <div className="mt-4 text-xs text-slate-500 text-center">
        Updated: {weather.lastFetched}
      </div>
    </div>
  );
};
