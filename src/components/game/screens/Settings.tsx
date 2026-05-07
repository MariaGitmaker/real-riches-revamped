import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { sound } from "@/game/sound";
import { useGame } from "@/game/store";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { LogOut, RotateCcw, Volume2 } from "lucide-react";

export function Settings() {
  const [snd, setSnd] = useState(sound.isEnabled());
  const finish = useGame((s) => s.finishTutorial);
  const reset = useGame((s) => s.reset);
  const nav = useNavigate();

  return (
    <div className="grid gap-4 max-w-xl">
      <Card className="surface-card p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><Volume2 className="size-4 text-primary" /> Áudio</h3>
        <div className="flex items-center justify-between">
          <span className="text-sm">Sons do jogo</span>
          <Switch checked={snd} onCheckedChange={(v) => { sound.toggle(v); setSnd(v); if (v) sound.click(); }} />
        </div>
      </Card>

      <Card className="surface-card p-5 space-y-3">
        <h3 className="font-semibold">Tutorial</h3>
        <p className="text-xs text-muted-foreground">Mostrar novamente o passo a passo inicial.</p>
        <Button variant="outline" size="sm" onClick={() => useGame.setState((s) => ({ state: s.state ? { ...s.state, tutorialDone: false } : s.state }))}>
          <RotateCcw className="size-3.5" /> Rever tutorial
        </Button>
      </Card>

      <Card className="surface-card p-5 space-y-3">
        <h3 className="font-semibold">Conta</h3>
        <Button variant="outline" size="sm" onClick={async () => { await supabase.auth.signOut(); reset(); nav("/"); }}>
          <LogOut className="size-3.5" /> Sair da conta
        </Button>
      </Card>
    </div>
  );
}
