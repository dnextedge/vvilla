const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function searchListings(query = '') {
  const response = await fetch(`${API_URL}/listings/search${query}`);
  return response.json();
}

export async function createBooking(payload: Record<string, unknown>) {
  const response = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return response.json();
}
