BEGIN;
CREATE TABLE cities (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) NOT NULL CHECK (trim(name) <> ''),
    country varchar(100) NOT NULL CHECK (trim(country) <> ''),
    latitude double precision NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude double precision NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    UNIQUE (name, country)
);
CREATE TABLE observations (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    city_id integer NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    temperature double precision NOT NULL CHECK (temperature BETWEEN -100 AND 70),
    humidity integer NOT NULL CHECK (humidity BETWEEN 0 AND 100),
    pressure integer NOT NULL CHECK (pressure BETWEEN 300 AND 850),
    wind_speed double precision NOT NULL CHECK (wind_speed BETWEEN 0 AND 150),
    conditions varchar(100) NOT NULL CHECK (trim(conditions) <> ''),
    observed_at timestamptz NOT NULL,
    UNIQUE (city_id, observed_at)
);
CREATE TABLE forecasts (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    city_id integer NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    temperature double precision NOT NULL CHECK (temperature BETWEEN -100 AND 70),
    humidity integer NOT NULL CHECK (humidity BETWEEN 0 AND 100),
    pressure integer NOT NULL CHECK (pressure BETWEEN 300 AND 850),
    wind_speed double precision NOT NULL CHECK (wind_speed BETWEEN 0 AND 150),
    conditions varchar(100) NOT NULL CHECK (trim(conditions) <> ''),
    forecast_date date NOT NULL,
    UNIQUE (city_id, forecast_date)
);
COMMIT;