// WMO Weather Interpretation Codes (WW)
// https://open-meteo.com/en/docs
export const getWeatherCondition = (code: number): string => {
    if (code === 0) return 'Clear sky';
    if (code >= 1 && code <= 3) return 'Partly cloudy';
    if (code >= 45 && code <= 48) return 'Foggy';
    if (code >= 51 && code <= 55) return 'Drizzle';
    if (code >= 56 && code <= 57) return 'Freezing Drizzle';
    if (code >= 61 && code <= 65) return 'Rain';
    if (code >= 66 && code <= 67) return 'Freezing Rain';
    if (code >= 71 && code <= 75) return 'Snow fall';
    if (code === 77) return 'Snow grains';
    if (code >= 80 && code <= 82) return 'Rain showers';
    if (code >= 85 && code <= 86) return 'Snow showers';
    if (code >= 95 && code <= 99) return 'Thunderstorm';
    return 'Unknown';
};

// Helper to extract US Zip Code (5 digits) from input
const extractZipCode = (input: string) => {
    const match = input.match(/\b\d{5}\b/);
    return match ? match[0] : null;
};

async function getZipCoordinates(zip: string) {
    try {
        const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
        if (!res.ok) throw new Error('Zip code not found');
        const data = await res.json();

        return {
            lat: parseFloat(data.places[0].latitude),
            long: parseFloat(data.places[0].longitude),
            name: `${data.places[0]['place name']}, ${data.places[0]['state abbreviation']} ${zip}`,
        };
    } catch (error) {
        console.warn('Zip lookup failed:', error);
        return null; // Return null to allow fallback to text search if zip fails
    }
}

export async function getCoordinates(city: string) {
    // 0. Check for Zip Code and try it first
    const extractedZip = extractZipCode(city);
    if (extractedZip) {
        const zipResult = await getZipCoordinates(extractedZip);
        if (zipResult) return zipResult;
    }

    try {
        // 1. Try searching exactly as typed
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;
        let res = await fetch(url);
        let data = await res.json();

        // 2. If no results and input has a comma (e.g., "Weston, FL"), try searching just the city name
        if ((!data.results || data.results.length === 0) && city.includes(',')) {
            const simpleName = city.split(',')[0].trim();
            const retryUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(simpleName)}&count=5&language=en&format=json`;
            res = await fetch(retryUrl);
            data = await res.json();
        }

        if (!data.results || data.results.length === 0) {
            throw new Error('City not found');
        }

        // Default to first result
        const result = data.results[0];

        // Format name nicely: "City, StateCode" or "City, Country"
        let displayName = result.name;
        if (result.admin1) displayName += `, ${result.admin1}`;
        else if (result.country_code) displayName += `, ${result.country_code}`;

        return {
            lat: result.latitude,
            long: result.longitude,
            name: displayName,
        };
    } catch (error) {
        console.error('Geocoding error:', error);
        throw error;
    }
}

export async function getWeather(lat: number, long: number) {
    try {
        const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current_weather=true&temperature_unit=fahrenheit`
        );
        const data = await res.json();
        return {
            temp: Math.round(data.current_weather.temperature),
            condition: getWeatherCondition(data.current_weather.weathercode),
        };
    } catch (error) {
        console.error('Weather fetch error:', error);
        throw error;
    }
}
