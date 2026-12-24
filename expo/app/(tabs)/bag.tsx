import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { Field, PixelBox, PixelButton, T, useTabInsets } from "@/components/game/ui";
import { useToast } from "@/components/ui/Toast";
import { parseBackup } from "@/lib/game/rules";
import { rulebook } from "@/lib/game/rulebook";
import { exportGame, updateGame, useGame } from "@/lib/game/store";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function BagScreen() {
  const data = useGame();
  const pad = useTabInsets();
  const toast = useToast();
  const c = useThemeColors();
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [pasted, setPasted] = useState("");
  const [confirming, setConfirming] = useState(false);
  const backup = pasted.trim() ? parseBackup(pasted) : null;

  const save = async () => {
    const text = exportGame();
    try {
      await Share.share({ message: text, title: "Beta backup" });
    } catch {
      // Where the phone has no share sheet, show the backup so it can be copied.
      setShown(text);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingTop: pad.paddingTop + 16, paddingBottom: pad.paddingBottom }]}
        contentContainerClassName="gap-inset px-margin"
      >
        <T bold className="text-[34px] leading-[42px]">
          Chalk Bag
        </T>

        <T bold className="text-[22px] leading-[28px]">
          Rulebook
        </T>
        <PixelBox>
          {rulebook.map((section, i) => (
            <View key={section.title} className={i > 0 ? "border-t-2 border-border" : undefined}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open === section.title }}
                onPress={() => setOpen(open === section.title ? null : section.title)}
                className="min-h-[48px] flex-row items-center justify-between gap-item px-inset active:bg-muted"
              >
                <T bold className="flex-1">
                  {section.title}
                </T>
                <SymbolView {...symbolProps(open === section.title ? "chevron.up" : "chevron.down")} size={18} tintColor={c.foreground} />
              </Pressable>
              {open === section.title ? (
                <View className="gap-stack px-inset pb-inset">
                  {section.lines.map((line) => (
                    <T key={line} className="text-[15px] leading-[21px]">
                      {line}
                    </T>
                  ))}
                </View>
              ) : null}
            </View>
          ))}
        </PixelBox>

        <T bold className="pt-inset text-[22px] leading-[28px]">
          Keep it safe
        </T>
        <T className="text-muted-foreground">
          Your Guidebook, Beta Book and sessions are saved on this phone and work without internet. A backup is a copy you keep somewhere else, such as your notes or a message to yourself.
        </T>
        <PixelButton tone="primary" label="Save a backup" detail={`${data.problems.length} problems, ${data.words.length} words, ${data.history.length} sessions`} onPress={() => void save()} />
        {shown ? <Field label="Your backup: select all of it and copy" value={shown} multiline editable={false} selectTextOnFocus /> : null}

        <Field
          label="Bring a backup back: paste it here"
          value={pasted}
          onChangeText={(t) => {
            setPasted(t);
            setConfirming(false);
          }}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
        />
        {pasted.trim() && !backup ? <T className="text-destructive">That is not a Beta backup. Paste the whole text you saved.</T> : null}
        {backup && !confirming ? (
          <PixelButton label="Restore this backup" detail={`${backup.problems.length} problems, ${backup.words.length} words`} onPress={() => setConfirming(true)} />
        ) : null}
        {backup && confirming ? (
          <View className="gap-item">
            <T>This replaces everything on this phone with the backup.</T>
            <View className="flex-row gap-item">
              <PixelButton className="flex-1" label="Keep mine" onPress={() => setConfirming(false)} />
              <PixelButton
                className="flex-1"
                tone="primary"
                label="Replace"
                onPress={() => {
                  updateGame(() => backup);
                  setPasted("");
                  setConfirming(false);
                  toast.show({ message: "Backup restored" });
                }}
              />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
