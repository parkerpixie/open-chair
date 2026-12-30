import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Copy, ErrorMessage, Field, Heading, Row, confirmDelete } from "../../components/app/ui";
import { palette as c } from "../../constants/palette";
import { useRepository } from "../../db/provider";
import type { MomentKind, Reflection } from "../../db/types";
import { useAction } from "../../lib/hooks";

const prompts = {
  star: { icon: "★", name: "Gold Star", question: "What do you want to give yourself credit for?", example: "I asked for help." },
  gratitude: { icon: "♡", name: "Gratitude", question: "What are you grateful for?", example: "That first cup of coffee." },
};
type Moment = Reflection & { kind: MomentKind };
export function isMoment(record: Reflection): record is Moment {
  return record.kind === "star" || record.kind === "gratitude";
}

export function DailyMoments({ day, records, refresh }: {
  day: string;
  records: Reflection[];
  refresh: () => Promise<void>;
}) {
  const repo = useRepository();
  const action = useAction();
  const [draft, setDraft] = useState<{ kind: MomentKind; text: string; id?: string } | null>(null);
  const items = records.filter(isMoment).filter(r => r.local_date === day);
  const stars = items.filter(item => item.kind === "star").length;
  const prompt = draft && prompts[draft.kind];

  async function save(remove = false) {
    if (!draft) return;
    await action.run(async () => {
      if (remove && draft.id) await repo.deleteReflection(draft.id);
      else await repo.saveMoment(draft.kind, draft.text, day, draft.id);
      setDraft(null);
      await refresh();
    });
  }

  return (
    <Card>
      <Heading small>Gold Stars &amp; Gratitude</Heading>
      {draft && prompt ? (
        <>
          <Field label={prompt.question} placeholder={prompt.example} multiline
            maxLength={500} editable={!action.busy} value={draft.text}
            onChangeText={text => setDraft({ ...draft, text })} />
          <ErrorMessage message={action.error} />
          <Button label={draft.id ? "Save changes" : "Save " + prompt.name}
            disabled={action.busy || !draft.text.trim()} onPress={() => void save()} />
          <Row>
            <Button secondary label="Cancel" disabled={action.busy} onPress={() => setDraft(null)} />
            {draft.id && <Button secondary label="Delete" disabled={action.busy}
              onPress={() => confirmDelete("Delete this entry?", () => void save(true))} />}
          </Row>
        </>
      ) : (
        <>
          {stars > 0 && <Copy muted>{stars} {stars === 1 ? "gold star" : "gold stars"} for the day</Copy>}
          {!items.length && <Copy muted>Give yourself credit for a small win or jot down something you’re grateful for.</Copy>}
          <View style={styles.buttons}>
            {(["star", "gratitude"] as const).map(kind => (
              <Pressable key={kind} accessibilityRole="button" disabled={action.busy}
                accessibilityLabel={"Add " + prompts[kind].name}
                style={[styles.add, kind === "star" && styles.gold]}
                onPress={() => setDraft({ kind, text: "" })}>
                <Text style={styles.label}>{prompts[kind].icon}  {prompts[kind].name}  +</Text>
              </Pressable>
            ))}
          </View>
          {items.map(item => (
            <Pressable key={item.id} accessibilityRole="button" disabled={action.busy}
              accessibilityLabel={"Edit " + prompts[item.kind].name + ". " + item.text}
              onPress={() => setDraft(item)} style={styles.entry}>
              <Text style={[styles.icon, item.kind === "star" && styles.star]}>{prompts[item.kind].icon}</Text>
              <View style={{ flex: 1 }}><Copy>{item.text}</Copy></View>
              <Text style={styles.edit}>Edit</Text>
            </Pressable>
          ))}
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  add: { flexGrow: 1, backgroundColor: c.tint, padding: 12, minHeight: 46, borderRadius: 14, justifyContent: "center" },
  gold: { backgroundColor: "#FFEDB8" },
  label: { color: c.ink, fontSize: 16, fontWeight: "600", textAlign: "center" },
  entry: { flexDirection: "row", gap: 10, alignItems: "center", minHeight: 44, borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.border, paddingVertical: 8 },
  icon: { color: c.primary, fontSize: 24 },
  star: { color: "#C48909" },
  edit: { color: c.primary, fontWeight: "600" },
});
