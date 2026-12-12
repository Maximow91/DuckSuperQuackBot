export const frankfurterApiClient = {
  baseUrl: "https://api.frankfurter.dev/v2",
  timeoutMs: 5000,

  async getRate(base, quote) {
    const response = await fetch(`${this.baseUrl}/rate/${encodeURIComponent(base)}/${encodeURIComponent(quote)}`, {
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (response.status === 404 || response.status === 422) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Frankfurter: status ${response.status}`);
    }

    const { rate, date } = await response.json();
    return { rate, date };
  },
};
