import { sendCounselRequest } from "./api";

describe("sendCounselRequest district filtering", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test("sends selected districts without a city or location filter", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ summary: "ok" }),
    });

    await sendCounselRequest({
      ui_percentile: 90,
      ui_districts: ["Pune", "Nashik"],
      ui_city: ["Akurdi"],
    });

    const requestBody = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(requestBody.student_profile.preferred_districts).toEqual([
      "Pune",
      "Nashik",
    ]);
    expect(requestBody.student_profile.preferred_locations).toEqual([]);
  });
});
