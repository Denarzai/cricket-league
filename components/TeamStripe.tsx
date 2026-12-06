// The 10 team colours (MI, CSK, RCB, KKR, DC, SRH, RR, GT, LSG, PBKS).
// This bar is only decoration, so a fixed list is fine and avoids a database call on every page.
const teamColors = ["#045093", "#a77b06", "#a50d20", "#3a225d", "#17479e", "#1b2133", "#e4007c", "#e2571c", "#0079b8", "#dd1f2d"];

// A thin bar made of the 10 team colours, side by side.
// Used under the navbar and on top of the footer.
// When the page loads, the pieces drop in one by one (each one starts 60 ms after the last).

interface TeamStripeProps {
  height?: "thin" | "thick"; // optional, default is thin
}

export default function TeamStripe({ height = "thin" }: TeamStripeProps) {
  return (
    <div className={`flex w-full ${height === "thick" ? "h-2" : "h-1"}`} aria-hidden="true">
      {teamColors.map((color, index) => (
        <div
          key={color}
          className="flex-1 origin-top motion-safe:animate-drop"
          style={{ backgroundColor: color, animationDelay: `${index * 60}ms` }}
        />
      ))}
    </div>
  );
}
