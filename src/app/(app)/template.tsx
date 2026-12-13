/**
 * Re-mounts on every navigation inside the app shell, so each screen fades and
 * lifts in once. The animation only uses opacity/transform and releases the
 * transform at the end, keeping `position: fixed` overlays anchored to the viewport.
 */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
