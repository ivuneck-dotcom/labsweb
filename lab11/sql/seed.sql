BEGIN;
SET LOCAL TIME ZONE 'UTC';
INSERT INTO cities (name, country, latitude, longitude) VALUES
('Йошкар-Ола', 'Россия', 56.63, 47.89),
('Казань', 'Россия', 55.79, 49.12),
('Москва', 'Россия', 55.75, 37.62),
('Самара', 'Россия', 53.20, 50.15);

INSERT INTO observations
(city_id,temperature,humidity,pressure,wind_speed,conditions,observed_at)
SELECT id, (ARRAY[10,14,12,8])[id] + (ARRAY[0,2,-1,1,-2,-3])[d+1], 54 + d, 750 - d, 2 + d,
       (ARRAY['Ясно','Дождь','Облачно с прояснениями','Облачно'])[id],
       now() - d * interval '1 day'
FROM cities CROSS JOIN generate_series(0, 5) AS days(d)
WHERE country='Россия' AND name IN ('Казань','Йошкар-Ола','Москва','Самара');

INSERT INTO forecasts
(city_id,temperature,humidity,pressure,wind_speed,conditions,forecast_date)
SELECT id, (ARRAY[10,14,12,8])[id] + (ARRAY[0,2,-2,-4,-1])[d+1], 61 - d, 750 + d, 3 + d,
       (ARRAY['Облачно с прояснениями','Ясно','Дождь','Облачно','Ясно'])[d+1], current_date + d
FROM cities CROSS JOIN generate_series(0, 4) AS days(d)
WHERE country='Россия' AND name IN ('Казань','Йошкар-Ола','Москва','Самара');
COMMIT;