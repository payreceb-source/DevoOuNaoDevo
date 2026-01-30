import type { LucideIcon } from 'lucide-react';

export type WeatherData = {
  temperature: number;
  description: string;
  chanceOfRain: number;
  Icon: LucideIcon;
};

export type TrafficData = {
  level: 'Leve' | 'Moderado' | 'Pesado';
  extraTime: number;
  Icon: LucideIcon;
};

export type LocationCoords = {
  latitude: number;
  longitude: number;
};
