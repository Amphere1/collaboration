export function Card({ className = '', children }) {
  return <div className={`rounded-lg border border-neutral-200 bg-white shadow-sm ${className}`}>{children}</div>;
}
export function CardHeader({ className = '', children }) { return <div className={`p-4 border-b ${className}`}>{children}</div>; }
export function CardTitle({ className = '', children }) { return <h3 className={`font-semibold leading-none tracking-tight ${className}`}>{children}</h3>; }
export function CardContent({ className = '', children }) { return <div className={`p-4 pt-2 ${className}`}>{children}</div>; }
