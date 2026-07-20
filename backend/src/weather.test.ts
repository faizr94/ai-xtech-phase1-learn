import { afterEach, describe, expect, it, vi } from 'vitest';
import { SingaporeWeatherClient } from './weather.js';

describe('SingaporeWeatherClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('maps the nearest two-hour forecast area to the condition snapshot', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 0,
          data: {
            area_metadata: [
              {
                name: 'Ang Mo Kio',
                label_location: { latitude: 1.375, longitude: 103.839 },
              },
              {
                name: 'Tuas',
                label_location: { latitude: 1.295, longitude: 103.635 },
              },
            ],
            items: [
              {
                update_timestamp: '2026-07-18T20:21:45+08:00',
                valid_period: { text: '8.00 pm to 10.00 pm' },
                forecasts: [
                  { area: 'Ang Mo Kio', forecast: 'Cloudy' },
                  { area: 'Tuas', forecast: 'Showers' },
                ],
              },
            ],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const weather = await new SingaporeWeatherClient({
      baseUrl: 'https://weather.example.test',
    }).getCurrentWeather(1.376, 103.84);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://weather.example.test/v2/real-time/api/two-hr-forecast',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(weather).toMatchObject({
      condition: 'Cloudy',
      area: 'Ang Mo Kio',
      valid_period_text: '8.00 pm to 10.00 pm',
      source: 'api-open.data.gov.sg',
    });
  });

  it('retrieves and maps all real-time metrics for the nearest available stations', async () => {
    const readings = (nearValue: number, farValue: number) => ({
      code: 0,
      data: {
        stations: [
          { id: 'far', location: { latitude: 1.2, longitude: 103.6 } },
          { id: 'near', location: { latitude: 1.35, longitude: 103.85 } },
        ],
        readings: [
          {
            timestamp: '2026-07-18T20:20:00+08:00',
            data: [
              { stationId: 'far', value: farValue },
              { stationId: 'near', value: nearValue },
            ],
          },
        ],
      },
    });
    const payloads: Record<string, unknown> = {
      'two-hr-forecast': {
        code: 0,
        data: {
          area_metadata: [{ name: 'Central', label_location: { latitude: 1.35, longitude: 103.85 } }],
          items: [{ timestamp: '2026-07-18T20:00:00+08:00', forecasts: [{ area: 'Central', forecast: 'Fair' }] }],
        },
      },
      'air-temperature': readings(29.4, 31.2),
      'relative-humidity': readings(72, 80),
      rainfall: readings(0.6, 2.1),
      'wind-speed': readings(8.5, 12),
      'wind-direction': readings(135, 270),
      uv: {
        code: 0,
        data: {
          records: [{ updatedTimestamp: '2026-07-18T20:30:00+08:00', index: [{ value: 6 }] }],
        },
      },
      psi: {
        code: 0,
        data: {
          regionMetadata: [
            { name: 'west', labelLocation: { latitude: 1.35, longitude: 103.7 } },
            { name: 'central', labelLocation: { latitude: 1.35, longitude: 103.85 } },
          ],
          items: [
            {
              updatedTimestamp: '2026-07-18T20:40:00+08:00',
              readings: { psi_twenty_four_hourly: { west: 65, central: 42 } },
            },
          ],
        },
      },
      pm25: {
        code: 0,
        data: {
          items: [
            {
              updatedTimestamp: '2026-07-18T20:35:00+08:00',
              readings: { pm25_one_hourly: { west: 18, central: 9 } },
            },
          ],
        },
      },
      'twenty-four-hr-forecast': {
        code: 0,
        data: {
          records: [
            {
              updatedTimestamp: '2026-07-18T20:50:00+08:00',
              general: { temperature: { low: 25, high: 32 } },
              periods: [
                {
                  timePeriod: { text: 'Tonight' },
                  regions: { central: { text: 'Partly Cloudy' } },
                },
                {
                  timePeriod: { text: 'Tomorrow morning' },
                  regions: { central: { text: 'Light Showers' } },
                },
              ],
            },
          ],
        },
      },
      '4-day-weather-forecast': {
        items: [
          {
            update_timestamp: '2026-07-18T21:00:00+08:00',
            forecasts: [
              { date: '2026-07-19', forecast: 'Fair', temperature: { low: 25, high: 33 } },
              { date: '2026-07-20', forecast: 'Showers', temperature: { low: 24, high: 31 } },
            ],
          },
        ],
      },
    };
    const fetchMock = vi.fn(async (input: string | URL) => {
      const endpoint = new URL(input.toString()).pathname.split('/').at(-1) as string;
      return new Response(JSON.stringify(payloads[endpoint]), { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const weather = await new SingaporeWeatherClient({
      baseUrl: 'https://weather.example.test',
    }).getCurrentWeather(1.351, 103.851);

    expect(fetchMock).toHaveBeenCalledTimes(11);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(
      expect.arrayContaining([
        'https://weather.example.test/v2/real-time/api/air-temperature',
        'https://weather.example.test/v2/real-time/api/relative-humidity',
        'https://weather.example.test/v2/real-time/api/rainfall',
        'https://weather.example.test/v2/real-time/api/wind-speed',
        'https://weather.example.test/v2/real-time/api/wind-direction',
        'https://weather.example.test/v2/real-time/api/uv',
        'https://weather.example.test/v2/real-time/api/psi',
        'https://weather.example.test/v2/real-time/api/pm25',
        'https://weather.example.test/v2/real-time/api/twenty-four-hr-forecast',
        'https://api.data.gov.sg/v1/environment/4-day-weather-forecast',
      ]),
    );
    expect(weather).toMatchObject({
      condition: 'Fair',
      temperature_c: 29.4,
      humidity_percent: 72,
      rainfall_mm: 0.6,
      wind_speed_knots: 8.5,
      wind_direction_degrees: 135,
      uv_index: 6,
      psi_twenty_four_hourly: 42,
      pm25_one_hourly: 9,
      air_quality_region: 'central',
      forecast_low_c: 25,
      forecast_high_c: 32,
      forecast_periods: [
        { label: 'Tonight', forecast: 'Partly Cloudy' },
        { label: 'Tomorrow morning', forecast: 'Light Showers' },
      ],
      daily_forecast: [
        { date: '2026-07-19', forecast: 'Fair', temperature_low_c: 25, temperature_high_c: 33 },
        { date: '2026-07-20', forecast: 'Showers', temperature_low_c: 24, temperature_high_c: 31 },
      ],
      observed_at: '2026-07-18T21:00:00+08:00',
    });
  });
});
