export default function PageHeader({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line/70 bg-paper/95 px-5 backdrop-blur">
      <h1 className="font-serif text-lg font-semibold tracking-tight">{title}</h1>
      {right}
    </header>
  );
}
