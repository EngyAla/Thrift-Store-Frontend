/** Per-navigation entrance for the public site (landing, auth, sustainability). */
export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
