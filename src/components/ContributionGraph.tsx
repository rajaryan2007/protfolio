import { useEffect, useState } from "react";

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface Response {
  total: { lastYear: number };
  contributions: Day[];
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function ContributionGraph({ user }: { user: string }) {
  const [data, setData] = useState<Response | "error">();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(setData)
      .catch(() => controller.signal.aborted || setData("error"));
    return () => controller.abort();
  }, [user]);

  if (data === "error") return <p className="faint">Contributions are unavailable right now.</p>;

  if (!data) return <div className="graph loading" aria-busy="true" />;

  // Columns are weeks starting on Sunday, so pad the first column up to the first day's weekday.
  const lead = new Date(data.contributions[0].date).getUTCDay();
  const days: (Day | null)[] = [...Array<null>(lead).fill(null), ...data.contributions];
  const weeks = Math.ceil(days.length / 7);

  const labels: { month: string; week: number }[] = [];
  for (let week = 0; week < weeks; week++) {
    const day = days[week * 7] ?? days[lead];
    const month = months[new Date(day!.date).getUTCMonth()];
    // A label in one of the last two columns would overflow the graph's right edge.
    if (labels.at(-1)?.month !== month && week < weeks - 2) labels.push({ month, week });
  }

  return (
    <figure className="contributions">
      <div className="graph" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
        {labels.map(({ month, week }, i) => (
          // Every other label is dropped on narrow screens, where adjacent months collide.
          <span key={week} className={i % 2 ? "month alt" : "month"} style={{ gridColumn: week + 1 }}>
            {month}
          </span>
        ))}
        {days.map((day, i) =>
          day ? (
            <span
              key={day.date}
              className="day"
              data-level={day.level}
              style={{ gridColumn: Math.floor(i / 7) + 1, gridRow: (i % 7) + 2 }}
              title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
            />
          ) : null,
        )}
      </div>
      <figcaption>
        <span>{data.total.lastYear.toLocaleString()} contributions in the last year</span>
        <span className="legend" aria-hidden="true">
          less
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="day" data-level={level} />
          ))}
          more
        </span>
      </figcaption>
    </figure>
  );
}
