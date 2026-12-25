const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kuala_Lumpur" });
const nameOf = (day: string) => date.format(new Date(`${day}T12:00:00+08:00`));

/** A column for each day: right answers below, mistakes stacked on top in the teacher's red. */
export function AnswerColumns({ days }: { days: { day: string; right: number; wrong: number }[] }) {
  const most = Math.max(0, ...days.map((d) => d.right + d.wrong));
  const height = (count: number) => ({ height: `${(count / Math.max(1, most)) * 100}%` });
  return (
    <figure className="px flex flex-1 flex-col gap-3 bg-sheet p-4">
      <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px]">
        <Key colour="bg-main">Right</Key>
        <Key colour="bg-mark">Wrong</Key>
        <span className="ml-auto text-muted">Busiest day: {most}</span>
      </figcaption>
      <div aria-hidden className="flex min-h-36 flex-1 items-stretch gap-1 border-b-[3px] border-edge">
        {days.map((d) => (
          <div key={d.day} title={`${nameOf(d.day)}: ${d.right} right, ${d.wrong} wrong`} className="relative flex-1">
            <div className="absolute inset-0 flex flex-col justify-end">
              <span className="block bg-mark" style={height(d.wrong)} />
              <span className="block bg-main" style={height(d.right)} />
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="flex justify-between text-[15px] text-muted">
        <span>{nameOf(days[0].day)}</span>
        <span>{nameOf(days[days.length - 1].day)}</span>
      </div>
      <table className="sr-only">
        <caption>Answers per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Right</th>
            <th scope="col">Wrong</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.day}>
              <th scope="row">{nameOf(d.day)}</th>
              <td>{d.right}</td>
              <td>{d.wrong}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function Key({ colour, children }: { colour: string; children: string }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className={`size-3.5 ${colour}`} />
      {children}
    </span>
  );
}
