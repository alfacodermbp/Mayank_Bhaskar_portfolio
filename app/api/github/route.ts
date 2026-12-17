export const revalidate = 3600;
export const dynamic = "force-static";
type Repo = {
  private: boolean;
  name: string;
  language: string;
  stargazers_count: number;
};
async function query(url: string, options: RequestInit = {}) {
  const r = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(5500),
    next: { revalidate: 3600 },
  });
  if (!r.ok) throw Error();
  return r.json();
}
export async function GET() {
  try {
    let repos: Repo[] = [];
    for (let page = 1; page <= 20; page++) {
      const list: Repo[] = await query(
        "https://api.github.com/users/alfacodermbp/repos?type=owner&sort=pushed&per_page=100&page=" +
          page,
      );
      repos = repos.concat(list.filter((r) => !r.private));
      if (list.length < 100) break;
    }
    const counts = new Map<string, number>();
    for (const r of repos)
      if (r.language) counts.set(r.language, (counts.get(r.language) || 0) + 1);
    let days, leetcode;
    if (process.env.GITHUB_TOKEN)
      try {
        const result = await query("https://api.github.com/graphql", {
          method: "POST",
          headers: { Authorization: "Bearer " + process.env.GITHUB_TOKEN },
          body: JSON.stringify({
            query:
              '{user(login:"alfacodermbp"){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount}}}}}}',
          }),
        });
        days =
          result.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(
            (w: { contributionDays: { contributionCount: number }[] }) =>
              w.contributionDays.map((d) => d.contributionCount),
          );
      } catch {}
    if (
      process.env.LEETCODE_USERNAME &&
      process.env.LEETCODE_ENDPOINT?.startsWith("https://")
    )
      try {
        const stats = await query(
          process.env.LEETCODE_ENDPOINT +
            encodeURIComponent(process.env.LEETCODE_USERNAME),
        );
        if (
          stats.username === process.env.LEETCODE_USERNAME &&
          Number.isSafeInteger(stats.totalSolved)
        )
          leetcode = stats.totalSolved;
      } catch {}
    return Response.json({
      count: repos.length,
      stars: repos.reduce((s, r) => s + r.stargazers_count, 0),
      languages: [...counts]
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => k + " (" + v + ")"),
      recent: repos
        .filter((r) => !/erp|assignment/i.test(r.name))
        .slice(0, 3)
        .map((r) => r.name),
      days,
      leetcode,
    });
  } catch {
    return Response.json({}, { status: 503 });
  }
}
