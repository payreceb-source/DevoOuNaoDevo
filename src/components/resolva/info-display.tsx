'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { TrafficData, WeatherData } from '@/lib/types';
import { Thermometer, Umbrella, Clock } from 'lucide-react';

type InfoDisplayProps = {
  weather: WeatherData | null;
  traffic: TrafficData | null;
  isLoading: boolean;
};

export default function InfoDisplay({
  weather,
  traffic,
  isLoading,
}: InfoDisplayProps) {
  if (!isLoading && !weather && !traffic) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card className="shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Clima Atual</CardTitle>
          {isLoading || !weather ? (
            <Skeleton className="h-6 w-6" />
          ) : (
            <weather.Icon className="h-6 w-6 text-muted-foreground" />
          )}
        </CardHeader>
        <CardContent>
          {isLoading || !weather ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : (
            <>
              <div className="text-2xl font-bold">{weather.description}</div>
              <div className="mt-2 flex items-center space-x-4 text-xs text-muted-foreground">
                <div className="flex items-center">
                  <Thermometer className="mr-1 h-4 w-4" />
                  <span>{weather.temperature}°C</span>
                </div>
                <div className="flex items-center">
                  <Umbrella className="mr-1 h-4 w-4" />
                  <span>{weather.chanceOfRain}% de chuva</span>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Trânsito Agora</CardTitle>
          {isLoading || !traffic ? (
            <Skeleton className="h-6 w-6" />
          ) : (
            <traffic.Icon className="h-6 w-6 text-muted-foreground" />
          )}
        </CardHeader>
        <CardContent>
          {isLoading || !traffic ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : (
            <>
              <div className="text-2xl font-bold">{traffic.level}</div>
              <div className="mt-2 flex items-center space-x-2 text-xs text-muted-foreground">
                 <Clock className="mr-1 h-4 w-4" />
                <span>Acréscimo de ~{traffic.extraTime} min</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
