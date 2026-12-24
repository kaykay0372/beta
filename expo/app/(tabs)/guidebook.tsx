import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, useWindowDimensions, View } from "react-native";

import { ProblemCard } from "@/components/game/ProblemCard";
import { HoldImage, PixelButton, T, useTabInsets } from "@/components/game/ui";
import { useGame } from "@/lib/game/store";
import type { Wall } from "@/lib/game/types";
import { READABLE_WIDTH, readable } from "@/lib/layout";

export default function GuidebookScreen() {
  const data = useGame();
  const router = useRouter();
  const pad = useTabInsets();
  const { width } = useWindowDimensions();
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState(false);
  const cardWidth = Math.floor((Math.min(width, READABLE_WIDTH) - 40 - 12) / 2);
  const sent = data.problems.filter((p) => p.sends.length > 0).length;

  const renderWall = ({ item: wall }: { item: Wall }) => {
    const problems = data.problems.filter((p) => p.wallId === wall.id).sort((a, b) => a.grade - b.grade);
    return (
      <View style={readable} className="gap-item px-margin pb-group">
        <View className="flex-row items-center gap-item">
          <HoldImage wall={wall} size={40} />
          <View className="flex-1">
            <T bold className="text-[22px] leading-[28px]">
              {wall.name}
            </T>
            <T className="text-[13px] leading-[17px] text-muted-foreground">{wall.theme}</T>
          </View>
        </View>
        {problems.length === 0 ? <T className="text-muted-foreground">No problems on this wall yet.</T> : null}
        <View className="flex-row flex-wrap gap-item">
          {problems.map((p) => (
            <ProblemCard
              key={p.id}
              problem={p}
              wall={wall}
              width={cardWidth}
              faceUp={!!flipped[p.id]}
              dimmed={p.retired}
              onPress={() =>
                editing ? router.push({ pathname: "/problem", params: { id: p.id } }) : setFlipped((f) => ({ ...f, [p.id]: !f[p.id] }))
              }
            />
          ))}
        </View>
      </View>
    );
  };

  return (
    <FlatList
      className="bg-background"
      data={data.walls}
      keyExtractor={(w) => w.id}
      renderItem={renderWall}
      extraData={[flipped, editing, data.problems, cardWidth]}
      contentContainerStyle={{ paddingTop: pad.paddingTop + 16, paddingBottom: pad.paddingBottom }}
      ListHeaderComponent={
        <View style={readable} className="gap-item px-margin pb-group">
          <T bold className="text-[34px] leading-[42px]">
            Guidebook
          </T>
          <T className="text-muted-foreground">
            {data.problems.length} problems, {sent} sent. {editing ? "Tap a card to regrade, reword, retire or remove it." : "Tap a card to turn it over."}
          </T>
          <View className="flex-row gap-item">
            <PixelButton className="flex-1" tone="primary" label="Set a problem" onPress={() => router.push("/problem")} />
            <PixelButton className="flex-1" label={editing ? "Done" : "Change cards"} onPress={() => setEditing((e) => !e)} />
          </View>
        </View>
      }
      ListFooterComponent={
        <View style={readable} className="gap-stack px-margin">
          <PixelButton label="Add a wall" detail="Once three problems fit nowhere else" onPress={() => router.push("/wall")} />
        </View>
      }
    />
  );
}
