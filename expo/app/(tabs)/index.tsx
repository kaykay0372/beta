import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";

import { GradeTag, Field, PixelBox, PixelButton, T, useTabInsets } from "@/components/game/ui";
import { useNow } from "@/components/native";
import { elapsed, formatDuration, SENDS_TO_FINISH, startSession } from "@/lib/game/rules";
import { updateGame, useGame } from "@/lib/game/store";
import type { Seat, SessionLog } from "@/lib/game/types";
import { shortDate } from "@/lib/game/walls";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { cn } from "@/lib/utils";

const scene = require("../../assets/scene.png");

export default function ClimbScreen() {
  const data = useGame();
  const pad = useTabInsets();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={data.history}
        keyExtractor={(log) => log.id}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingBottom: pad.paddingBottom }}
        ListHeaderComponent={<Header />}
        ListEmptyComponent={
          <View style={readable} className="px-margin">
            <T className="text-muted-foreground">Every session you finish becomes a route here, named with your new word.</T>
          </View>
        }
        renderItem={({ item }) => <RouteRow log={item} />}
      />
    </KeyboardAvoidingView>
  );
}

function Header() {
  const data = useGame();
  const router = useRouter();
  const [first, setFirst] = useState<Seat>(0);
  const s = data.session;
  const name = (seat: Seat) => data.players[seat].trim() || `Player ${seat + 1}`;
  const setName = (seat: Seat) => (value: string) =>
    updateGame((d) => ({ ...d, players: seat === 0 ? [value, d.players[1]] : [d.players[0], value] }));

  return (
    <View>
      <View className="border-b-2 border-border">
        <Image source={scene} style={{ width: "100%", aspectRatio: 1.35 }} contentFit="cover" accessibilityLabel="A pixel climbing gym: one friend on the wall, one spotting from the mat" />
        <View className="absolute bottom-item left-margin rounded-[4px] border-2 border-border bg-card px-item">
          <T bold className="text-[34px] leading-[42px]">
            Beta
          </T>
        </View>
      </View>

      <View style={readable} className="gap-inset px-margin pt-margin">
        {s ? (
          <>
            <ActiveSession />
            <PixelButton
              tone="primary"
              label={s.phase === "climb" ? "Back on the wall" : s.phase === "word" ? "Name your new word" : "Set your new routes"}
              onPress={() => router.push("/session")}
            />
          </>
        ) : (
          <>
            <View className="flex-row gap-item">
              <View className="flex-1">
                <Field label="Player 1" value={data.players[0]} onChangeText={setName(0)} placeholder="Name" autoCorrect={false} />
              </View>
              <View className="flex-1">
                <Field label="Player 2" value={data.players[1]} onChangeText={setName(1)} placeholder="Name" autoCorrect={false} />
              </View>
            </View>
            <View className="gap-stack">
              <T className="text-[13px] leading-[17px] text-muted-foreground">Who went climbing most recently? They climb first.</T>
              <View className="flex-row gap-item">
                {([0, 1] as const).map((seat) => (
                  <Pressable
                    key={seat}
                    accessibilityRole="button"
                    accessibilityState={{ selected: first === seat }}
                    accessibilityLabel={`${name(seat)} climbs first`}
                    onPress={() => {
                      tick();
                      setFirst(seat);
                    }}
                    className={cn(
                      "min-h-[44px] flex-1 items-center justify-center rounded-control border-2 px-item active:opacity-70",
                      first === seat ? "border-border bg-card" : "border-transparent bg-muted",
                    )}
                  >
                    <T bold={first === seat} numberOfLines={1}>
                      {name(seat)}
                    </T>
                  </Pressable>
                ))}
              </View>
            </View>
            <PixelButton
              tone="primary"
              label="Start a session"
              detail="The clock starts when you do"
              onPress={() => {
                updateGame((d) => startSession(d, first, Date.now()));
                router.push("/session");
              }}
            />
          </>
        )}
        <T bold className="pt-inset text-[22px] leading-[28px]">
          Routes you have set
        </T>
      </View>
    </View>
  );
}

function ActiveSession() {
  const data = useGame();
  const now = useNow("second");
  const s = data.session;
  if (!s) return null;
  const left = Math.max(0, SENDS_TO_FINISH - s.sentIds.length);
  return (
    <PixelBox className="gap-inline p-inset">
      <T className="text-[13px] leading-[17px] text-muted-foreground">{s.runningSince === null ? "Session on a break" : "Session on the wall"}</T>
      <T bold className="text-[34px] leading-[42px]" style={{ fontVariant: ["tabular-nums"] }}>
        {formatDuration(elapsed(s, now.getTime()))}
      </T>
      <T>
        {s.sentIds.length} sent{s.highest !== null ? `, up to V${s.highest}` : ""}
        {s.phase === "climb" && left > 0 ? `. Send ${left} more to set a route.` : ""}
      </T>
    </PixelBox>
  );
}

function RouteRow({ log }: { log: SessionLog }) {
  return (
    <View style={readable} className="px-margin pb-item">
      <PixelBox className="flex-row items-center gap-item p-item">
        <GradeTag grade={log.grade} />
        <View className="flex-1">
          <T bold numberOfLines={1}>
            {log.word || "Unnamed route"}
          </T>
          <T className="text-[13px] leading-[17px] text-muted-foreground">
            {shortDate(log.date)}, {log.sent} sent, {formatDuration(log.durationMs)}
          </T>
        </View>
      </PixelBox>
    </View>
  );
}
