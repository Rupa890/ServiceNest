const axios = require('axios');
const googleMapsConfig = require('../config/googleMaps');

const apiKey = process.env.GOOGLE_MAPS_API_KEY;
const baseUrl = googleMapsConfig.baseUrl;

/**
 * Geocode address to coordinates
 */
const getGeocode = async (address) => {
  try {
    if (!apiKey) throw new Error('API key missing');
    const response = await axios.get(`${baseUrl}/geocode/json`, {
      params: { address, key: apiKey }
    });
    if (response.data.status !== 'OK') throw new Error(`Geocoding failed: ${response.data.status}`);
    const result = response.data.results[0];
    return {
      formattedAddress: result.formatted_address,
      location: result.geometry.location,
      placeId: result.place_id
    };
  } catch (error) {
    console.warn(`[Mock] getGeocode fallback due to: ${error.message}`);
    return {
      formattedAddress: address || 'Mock Address',
      location: { lat: 12.9716, lng: 77.5946 },
      placeId: 'mock_place_id'
    };
  }
};

/**
 * Reverse geocode coordinates to address
 */
const getReverseGeocode = async (lat, lng) => {
  try {
    if (!apiKey) throw new Error('API key missing');
    const response = await axios.get(`${baseUrl}/geocode/json`, {
      params: { latlng: `${lat},${lng}`, key: apiKey }
    });
    if (response.data.status !== 'OK') throw new Error(`Reverse geocoding failed: ${response.data.status}`);
    const result = response.data.results[0];
    return {
      formattedAddress: result.formatted_address,
      addressComponents: result.address_components,
      placeId: result.place_id
    };
  } catch (error) {
    console.warn(`[Mock] getReverseGeocode fallback due to: ${error.message}`);
    return {
      formattedAddress: 'Mock Reverse Address',
      addressComponents: [],
      placeId: 'mock_place_id'
    };
  }
};

/**
 * Get distance and duration between two points
 */
const getDistance = async (origin, destination) => {
  try {
    if (!apiKey) throw new Error('API key missing');
    const response = await axios.get(`${baseUrl}/distancematrix/json`, {
      params: { origins: `${origin.lat},${origin.lng}`, destinations: `${destination.lat},${destination.lng}`, key: apiKey, units: 'metric' }
    });
    if (response.data.status !== 'OK') throw new Error(`Distance matrix failed: ${response.data.status}`);
    const element = response.data.rows[0].elements[0];
    if (element.status !== 'OK') throw new Error(`No route found: ${element.status}`);
    return {
      distance: element.distance,
      duration: element.duration,
      origin: response.data.origin_addresses[0],
      destination: response.data.destination_addresses[0]
    };
  } catch (error) {
    console.warn(`[Mock] getDistance fallback due to: ${error.message}`);
    return {
      distance: { value: 5000, text: '5 km' },
      duration: { value: 600, text: '10 mins' },
      origin: 'Mock Origin',
      destination: 'Mock Destination'
    };
  }
};

/**
 * Get directions between two points
 */
const getDirections = async (origin, destination) => {
  try {
    if (!apiKey) throw new Error('API key missing');
    const response = await axios.get(`${baseUrl}/directions/json`, {
      params: { origin: `${origin.lat},${origin.lng}`, destination: `${destination.lat},${destination.lng}`, key: apiKey, mode: 'driving' }
    });
    if (response.data.status !== 'OK') throw new Error(`Directions failed: ${response.data.status}`);
    const route = response.data.routes[0];
    const leg = route.legs[0];
    return {
      distance: leg.distance,
      duration: leg.duration,
      startAddress: leg.start_address,
      endAddress: leg.end_address,
      steps: [],
      polyline: route.overview_polyline.points,
      bounds: route.bounds
    };
  } catch (error) {
    console.warn(`[Mock] getDirections fallback due to: ${error.message}`);
    return {
      distance: { value: 5000, text: '5 km' },
      duration: { value: 600, text: '10 mins' },
      startAddress: 'Mock Start',
      endAddress: 'Mock End',
      steps: [],
      polyline: '',
      bounds: {}
    };
  }
};

/**
 * Get place autocomplete suggestions
 */
const getPlaceAutocomplete = async (input, location = null) => {
  try {
    if (!apiKey) throw new Error('API key missing');
    const params = { input, key: apiKey, components: 'country:in' };
    if (location) { params.location = `${location.lat},${location.lng}`; params.radius = 50000; }
    const response = await axios.get(`${baseUrl}/place/autocomplete/json`, { params });
    if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') throw new Error(`Autocomplete failed: ${response.data.status}`);
    return response.data.predictions.map(prediction => ({
      placeId: prediction.place_id,
      description: prediction.description,
      mainText: prediction.structured_formatting.main_text,
      secondaryText: prediction.structured_formatting.secondary_text
    }));
  } catch (error) {
    console.warn(`[Mock] getPlaceAutocomplete fallback due to: ${error.message}`);
    return [
      { placeId: 'mock1', description: 'Mock Place 1', mainText: 'Mock 1', secondaryText: 'City' },
      { placeId: 'mock2', description: 'Mock Place 2', mainText: 'Mock 2', secondaryText: 'City' }
    ];
  }
};

/**
 * Get place details by place ID
 */
const getPlaceDetails = async (placeId) => {
  try {
    if (!apiKey) throw new Error('API key missing');
    const response = await axios.get(`${baseUrl}/place/details/json`, {
      params: { place_id: placeId, key: apiKey, fields: 'name,formatted_address,geometry,address_components' }
    });
    if (response.data.status !== 'OK') throw new Error(`Place details failed: ${response.data.status}`);
    const result = response.data.result;
    return {
      name: result.name,
      formattedAddress: result.formatted_address,
      location: result.geometry.location,
      addressComponents: result.address_components
    };
  } catch (error) {
    console.warn(`[Mock] getPlaceDetails fallback due to: ${error.message}`);
    return {
      name: 'Mock Place',
      formattedAddress: '123 Mock Address',
      location: { lat: 12.9716, lng: 77.5946 },
      addressComponents: []
    };
  }
};

module.exports = {
  getGeocode,
  getReverseGeocode,
  getDistance,
  getDirections,
  getPlaceAutocomplete,
  getPlaceDetails
};