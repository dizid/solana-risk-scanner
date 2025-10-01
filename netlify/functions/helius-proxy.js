// netlify/functions/helius-proxy.js
const axios = require('axios');
exports.handler = async function (event) {
  const { endpoint, params: paramsStr } = event.queryStringParameters || {};
  if (!endpoint) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Missing endpoint parameter' }),
    };
  }
  const apiKey = process.env.HELIUS_API_KEY;
  if (!apiKey) {
    console.error('HELIUS_API_KEY not set in environment');
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Server configuration error: Missing HELIUS_API_KEY' }),
    };
  }
  console.log('API key loaded (masked):', apiKey.substring(0, 8) + '...');
  let queryParams = {};
  if (paramsStr) {
    try {
      queryParams = paramsStr === '{}' ? {} : JSON.parse(paramsStr);
    } catch (e) {
      console.error('Failed to parse params:', paramsStr, e);
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Invalid params JSON' }),
      };
    }
  }
  const baseUrl = 'https://api.helius.xyz';
  const url = `${baseUrl}${endpoint}`;
  queryParams['api-key'] = apiKey;
  try {
    console.log('Proxying to:', url);
    console.log('With params:', JSON.stringify(queryParams));
    const response = await axios.get(url, { 
      params: queryParams,
      timeout: 15000
    });
    console.log('Helius response status:', response.status);
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(response.data),
    };
  } catch (error) {
    console.error('Helius proxy error details:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
      url: url,
      params: queryParams,
    });
    return {
      statusCode: error.response?.status || 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        error: error.response?.data?.error || error.message || 'Helius API request failed',
        details: error.response?.data
      }),
    };
  }
};