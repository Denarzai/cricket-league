import type { Player, Team } from "@/types";
import { playerRoleLabels } from "@/lib/labels";
import { inputClass } from "./forms/Field";

// The inputs of the admin "add player" and "edit player" forms.
// Pass a player to fill in the current values (edit), or nothing (add).
export default function PlayerFormFields({ teams, player }: { teams: Team[]; player?: Player }) {
  const numbers = [
    ["age", "Age", 1], ["matches", "Matches", 1], ["runs", "Runs", 1], ["highScore", "High score", 1],
    ["average", "Average", 0.1], ["strikeRate", "Strike rate", 0.1], ["wickets", "Wickets", 1],
    ["economy", "Economy", 0.1], ["credits", "Fantasy credits", 0.5],
  ] as const;

  return (
    <div className="grid gap-3 md:grid-cols-3">
      <label className="text-sm font-semibold">Name<input name="name" defaultValue={player?.name} className={inputClass} /></label>
      <label className="text-sm font-semibold">
        Team
        <select name="teamId" defaultValue={player?.teamId ?? ""} className={inputClass}>
          <option value="">-- Choose --</option>
          {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">
        Role
        <select name="role" defaultValue={player?.role ?? ""} className={inputClass}>
          <option value="">-- Choose --</option>
          {Object.entries(playerRoleLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">Batting style<input name="battingStyle" defaultValue={player?.battingStyle ?? "Right-hand bat"} className={inputClass} /></label>
      <label className="text-sm font-semibold">Bowling style<input name="bowlingStyle" defaultValue={player?.bowlingStyle ?? "None"} className={inputClass} /></label>
      {numbers.map(([name, label, step]) => (
        <label key={name} className="text-sm font-semibold">
          {label}
          <input name={name} type="number" step={step} min={0} defaultValue={player ? player[name] : name === "credits" ? 8 : name === "age" ? 25 : 0} className={inputClass} />
        </label>
      ))}
    </div>
  );
}
