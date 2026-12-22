/** Marks the Japanese inside an English line, so screen readers and fonts treat it as Japanese. */
export function Ja({ children }: { children: string }) {
  return children.split(/([\u3040-\u30ff\u4e00-\u9fff\u301c\uff5e]+)/).map((part, i) => (i % 2 ? <span key={i} lang="ja">{part}</span> : part));
}
