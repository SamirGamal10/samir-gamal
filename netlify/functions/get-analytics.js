// netlify/functions/get-analytics.js
//
// Secure server-side function that fetches real Google Analytics 4 data
// using a Service Account. The private key NEVER touches the browser —
// it lives only in Netlify's encrypted Environment Variables.
//
// Required Environment Variables (set in Netlify dashboard, NOT in code):
//   GA_CLIENT_EMAIL   -> the service account email (e.g. ga-reader@samir-portfolio-499906.iam.gserviceaccount.com)
//   GA_PRIVATE_KEY    -> the private key from the JSON file (keep the \n characters as literal \n)
//   GA_PROPERTY_ID    -> your GA4 property id (e.g. 542231844)
//
// Optional query parameter:
//   ?days=N  -> how many days back to fetch (default 7, max 365).
//               GA4 only retains data for as long as your property's
//               data retention setting allows (commonly 14 months),
//               so requesting a very large N simply returns everything
//               GA actually has, capped at that retention window.

const { GoogleAuth } = require('google-auth-library');

exports.handler = async function (event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const clientEmail = process.env.GA_CLIENT_EMAIL;
    const privateKey = (process.env.GA_PRIVATE_KEY || '').replace(/\\n/g, '\n');
    const propertyId = process.env.GA_PROPERTY_ID;

    if (!clientEmail || !privateKey || !propertyId) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'Missing GA environment variables on server.' }),
      };
    }

    const qsDays = parseInt((event.queryStringParameters || {}).days, 10);
    const days = Number.isFinite(qsDays) && qsDays > 0 ? Math.min(qsDays, 365) : 7;
    const startDate = `${days}daysAgo`;

    const auth = new GoogleAuth({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey,
      },
      scopes: ['https://www.googleapis.com/auth/analytics.readonly'],
    });

    const client = await auth.getClient();
    const accessTokenResponse = await client.getAccessToken();
    const accessToken = accessTokenResponse.token;

    const reportBody = {
      dateRanges: [{ startDate, endDate: 'today' }],
      dimensions: [{ name: 'date' }],
      metrics: [
        { name: 'activeUsers' },
        { name: 'sessions' },
        { name: 'screenPageViews' },
        { name: 'averageSessionDuration' },
      ],
      orderBys: [{ dimension: { dimensionName: 'date' } }],
      limit: 400,
    };

    const summaryBody = {
      dateRanges: [{ startDate, endDate: 'today' }],
      metrics: [
        { name: 'activeUsers' },
        { name: 'sessions' },
        { name: 'screenPageViews' },
        { name: 'averageSessionDuration' },
        { name: 'bounceRate' },
        { name: 'newUsers' },
      ],
    };

    const topPagesBody = {
      dateRanges: [{ startDate, endDate: 'today' }],
      dimensions: [{ name: 'pagePath' }],
      metrics: [{ name: 'screenPageViews' }],
      orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
      limit: 15,
    };

    const countryBody = {
      dateRanges: [{ startDate, endDate: 'today' }],
      dimensions: [{ name: 'country' }],
      metrics: [{ name: 'activeUsers' }],
      orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
      limit: 15,
    };

    const deviceBody = {
      dateRanges: [{ startDate, endDate: 'today' }],
      dimensions: [{ name: 'deviceCategory' }],
      metrics: [{ name: 'activeUsers' }],
    };

    const baseUrl = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`;

    async function runReport(body) {
      const res = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`GA API error (${res.status}): ${errText}`);
      }
      return res.json();
    }

    const [daily, summary, topPages, countries, devices] = await Promise.all([
      runReport(reportBody),
      runReport(summaryBody),
      runReport(topPagesBody),
      runReport(countryBody),
      runReport(deviceBody),
    ]);

    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        daily,
        summary,
        topPages,
        countries,
        devices,
        days,
        fetchedAt: new Date().toISOString(),
      }),
    };
  } catch (err) {
    console.error('GA fetch error:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'Unknown error fetching analytics.' }),
    };
  }
};
