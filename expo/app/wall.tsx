import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { Image } from "expo-image";

import { FormScreen } from "@/components/game/FormScreen";
import { Field, PixelButton, T } from "@/components/game/ui";
import { newId } from "@/lib/game/rules";
import { updateGame } from "@/lib/game/store";
import type { HoldKey } from "@/lib/game/types";
import { holdKeys, holds } from "@/lib/game/walls";
import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

export default function WallScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("");
  const [hold, setHold] = useState<HoldKey>("volume");
  return (
    <FormScreen title="Add a wall" back="Guidebook">
      <Field label="Wall name" value={name} onChangeText={setName} placeholder="Balance" />
      <Field label="Its theme" value={theme} onChangeText={setTheme} placeholder="what keeps you steady" autoCapitalize="none" />
      <View className="gap-stack">
        <T className="text-[13px] leading-[17px] text-muted-foreground">Its hold</T>
        <View className="flex-row flex-wrap gap-stack">
          {holdKeys.map((k) => (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityLabel={`${holds[k].name} hold`}
              accessibilityState={{ selected: hold === k }}
              onPress={() => {
                tick();
                setHold(k);
              }}
              className={cn("h-[60px] w-[60px] items-center justify-center rounded-control border-2 active:opacity-70", hold === k ? "border-border" : "border-transparent bg-muted")}
              style={hold === k ? { backgroundColor: holds[k].color } : undefined}
            >
              <Image source={holds[k].image} style={{ width: 40, height: 40 }} contentFit="contain" />
            </Pressable>
          ))}
        </View>
      </View>
      <PixelButton
        tone="primary"
        label="Add the wall"
        disabled={name.trim().length === 0}
        onPress={() => {
          updateGame((d) => ({ ...d, walls: [...d.walls, { id: newId("wall"), name: name.trim(), theme: theme.trim(), hold }] }));
          router.back();
        }}
      />
    </FormScreen>
  );
}
