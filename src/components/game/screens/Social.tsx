import { Leaderboard } from "@/components/game/premium/Leaderboard";
import { SocialFeed } from "@/components/game/premium/SocialFeed";

export function Social() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Leaderboard />
      <SocialFeed />
    </div>
  );
}
