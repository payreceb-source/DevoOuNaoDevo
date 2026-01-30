'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Car,
  Cloudy,
  CloudRain,
  Loader2,
  Sun,
  TrafficCone,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { LocationCoords, TrafficData, WeatherData } from '@/lib/types';
import { generateHumorousAdvice } from '@/ai/flows/generate-humorous-advice';
import { improveAdviceWithUserFeedback } from '@/ai/flows/improve-advice-with-user-feedback';

import InfoDisplay from './info-display';
import AdviceCard from './advice-card';

const formSchema = z.object({
  question: z
    .string()
    .min(10, 'Sua pergunta precisa ter pelo menos 10 caracteres.')
    .max(200, 'Sua pergunta não pode ter mais de 200 caracteres.'),
});

// Mock functions to simulate fetching data
const mockFetchWeather = async (
  coords: LocationCoords
): Promise<WeatherData> => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const descriptions = [
    { desc: 'Ensolarado', Icon: Sun },
    { desc: 'Parcialmente Nublado', Icon: Cloudy },
    { desc: 'Chuvoso', Icon: CloudRain },
  ];
  const { desc, Icon } =
    descriptions[Math.floor(Math.random() * descriptions.length)];
  return {
    temperature: Math.floor(Math.random() * 15) + 15, // 15 to 29
    description: desc,
    chanceOfRain: Math.floor(Math.random() * 101),
    Icon,
  };
};

const mockFetchTraffic = async (
  coords: LocationCoords
): Promise<TrafficData> => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const levels: { level: 'Leve' | 'Moderado' | 'Pesado'; Icon: any }[] = [
    { level: 'Leve', Icon: Car },
    { level: 'Moderado', Icon: Car },
    { level: 'Pesado', Icon: TrafficCone },
  ];
  const { level, Icon } = levels[Math.floor(Math.random() * levels.length)];
  return {
    level,
    extraTime: Math.floor(Math.random() * 30) + 5,
    Icon,
  };
};

export default function ResolvaApp() {
  const [isPending, startTransition] = useTransition();
  const [advice, setAdvice] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [traffic, setTraffic] = useState<TrafficData | null>(null);
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [originalQuestion, setOriginalQuestion] = useState<string | null>(null);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { question: '' },
  });

  const getLocation = (): Promise<LocationCoords> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        return reject(
          new Error('Geolocalização não é suportada pelo seu navegador.')
        );
      }
      navigator.geolocation.getCurrentPosition(
        (position) =>
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }),
        () =>
          reject(
            new Error(
              'Não foi possível obter sua localização. Por favor, permita o acesso.'
            )
          )
      );
    });
  };

  const handleGenerateAdvice = (values: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      try {
        setAdvice(null);
        setWeather(null);
        setTraffic(null);
        setOriginalQuestion(values.question);

        const currentLoc = location || (await getLocation());
        if (!location) setLocation(currentLoc);

        const [weatherData, trafficData] = await Promise.all([
          mockFetchWeather(currentLoc),
          mockFetchTraffic(currentLoc),
        ]);
        setWeather(weatherData);
        setTraffic(trafficData);

        const weatherString = `Temperatura: ${weatherData.temperature}°C, Descrição: ${weatherData.description}, Chance de chuva: ${weatherData.chanceOfRain}%`;
        const trafficString = `Nível de trânsito: ${trafficData.level}, Tempo extra: ${trafficData.extraTime} min`;

        const result = await generateHumorousAdvice({
          question: values.question,
          weather: weatherString,
          traffic: trafficString,
        });

        if (result?.advice) {
          setAdvice(result.advice);
        } else {
          throw new Error('Não foi possível gerar um conselho. Tente novamente.');
        }
      } catch (e: any) {
        toast({
          variant: 'destructive',
          title: 'Oops! Algo deu errado.',
          description: e.message,
        });
      }
    });
  };

  const handleFeedbackSubmit = (feedback: string) => {
    if (!advice || !originalQuestion || !weather || !traffic) return;

    startTransition(async () => {
      try {
        const weatherString = `Temperatura: ${weather.temperature}°C, Descrição: ${weather.description}, Chance de chuva: ${weather.chanceOfRain}%`;
        const trafficString = `Nível de trânsito: ${traffic.level}, Tempo extra: ${traffic.extraTime} min`;

        const result = await improveAdviceWithUserFeedback({
          advice,
          feedback,
          userQuestion: originalQuestion,
          weatherData: weatherString,
          trafficData: trafficString,
        });

        if (result?.improvedAdvice) {
          setAdvice(result.improvedAdvice);
          toast({
            title: 'Obrigado pelo feedback!',
            description: 'Ajustamos o conselho com sua ajuda.',
          });
        } else {
          throw new Error('Não foi possível melhorar o conselho. Tente novamente.');
        }
      } catch (e: any) {
        toast({
          variant: 'destructive',
          title: 'Oops! Algo deu errado.',
          description: e.message,
        });
      }
    });
  };

  return (
    <div className="w-full max-w-2xl space-y-8">
      <header className="text-center">
        <h1 className="font-headline text-5xl font-bold text-primary">
          Resolva Já!
        </h1>
        <p className="mt-2 text-lg text-foreground/80">
          Seu guru digital para os dilemas do dia a dia.
        </p>
      </header>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Faça sua pergunta
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleGenerateAdvice)}
              className="space-y-6"
            >
              <FormField
                control={form.control}
                name="question"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Qual é a sua dúvida existencial de hoje?
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Ex: Devo levar um guarda-chuva ou minha dignidade para o trabalho?"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Pensando...
                  </>
                ) : (
                  'Obter Conselho'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <InfoDisplay weather={weather} traffic={traffic} isLoading={isPending} />

      {(isPending || advice) && (
        <AdviceCard
          advice={advice}
          isLoading={isPending && !advice}
          onFeedbackSubmit={handleFeedbackSubmit}
        />
      )}
    </div>
  );
}
