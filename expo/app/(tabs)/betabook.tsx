import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { FlatList, Pressable, View } from "react-native";

import { GradeTag, PixelBox, PixelButton, T, useTabInsets } from "@/components/game/ui";
import { useGame } from "@/lib/game/store";
import type { Word } from "@/lib/game/types";
import { shortDate } from "@/lib/game/walls";
import { readable } from "@/lib/layout";

const book = require("../../assets/book.png");

export default function BetaBookScreen() {
  const data = useGame();
  const router = useRouter();
  const pad = useTabInsets();

  const renderWord = ({ item: w }: { item: Word }) => (
    <View style={readable} className="px-margin pb-inset">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${w.word}. ${w.meaning}`}
        accessibilityHint="Opens the entry to change it"
        onPress={() => router.push({ pathname: "/word", params: { id: w.id } })}
        className="active:opacity-70"
      >
        <PixelBox className="gap-stack p-inset">
          <View className="flex-row items-center justify-between gap-item">
            <T bold className="flex-1 text-[28px] leading-[34px]">
              {w.word}
            </T>
            <GradeTag grade={w.grade} />
          </View>
          {w.pronunciation || w.partOfSpeech ? (
            <T className="text-muted-foreground">{[w.pronunciation, w.partOfSpeech].filter(Boolean).join("  ")}</T>
          ) : null}
          <T>{w.meaning}</T>
          {w.etymology ? <T className="text-[15px] leading-[21px] text-muted-foreground">From: {w.etymology}</T> : null}
          {w.example ? <T className="text-[15px] leading-[21px]">"{w.example}"</T> : null}
          {w.moment ? <T className="text-[15px] leading-[21px] text-muted-foreground">The moment: {w.moment}</T> : null}
          <T className="text-[13px] leading-[17px] text-muted-foreground">First ascent, {shortDate(w.date)}</T>
        </PixelBox>
      </Pressable>
    </View>
  );

  return (
    <FlatList
      className="bg-background"
      data={data.words}
      keyExtractor={(w) => w.id}
      renderItem={renderWord}
      contentContainerStyle={{ paddingTop: pad.paddingTop + 16, paddingBottom: pad.paddingBottom }}
      ListHeaderComponent={
        <View style={readable} className="flex-row items-center gap-item px-margin pb-group">
          <View className="flex-1 gap-inline">
            <T bold className="text-[34px] leading-[42px]">
              Beta Book
            </T>
            <T className="text-muted-foreground">
              {data.words.length === 1 ? "1 word" : `${data.words.length} words`} only the two of you know.
            </T>
          </View>
          <Image source={book} style={{ width: 96, height: 96 }} contentFit="contain" accessibilityLabel="A pink notebook with a carabiner" />
        </View>
      }
      ListEmptyComponent={
        <View style={readable} className="gap-inset px-margin">
          <T>Your first word is logged here when you finish a session and name the route.</T>
          <PixelButton label="Add a word by hand" onPress={() => router.push("/word")} />
        </View>
      }
      ListFooterComponent={
        data.words.length > 0 ? (
          <View style={readable} className="px-margin">
            <PixelButton label="Add a word by hand" onPress={() => router.push("/word")} />
          </View>
        ) : undefined
      }
    />
  );
}
