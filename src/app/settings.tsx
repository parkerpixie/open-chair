import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Button,
  Card,
  Copy,
  ErrorMessage,
  Eyebrow,
  Heading,
  Screen,
  confirmDelete,
} from "../components/app/ui";
import { palette as c } from "../constants/palette";
import { useRepository } from "../db/provider";
import { useAction } from "../lib/hooks";

const flowSteps = [
  {
    title: "Notice",
    body: "Pause and name what is here.",
  },
  {
    title: "Understand",
    body: "Get curious about what may be underneath the surface.",
  },
  {
    title: "Respond",
    body: "Choose a tool, support, or small next step.",
  },
  {
    title: "Remember",
    body: "Keep what mattered, helped, or felt true.",
  },
  {
    title: "Notice patterns",
    body: "Over time, see what repeats and what helps.",
  },
];

const dbtAreas = [
  {
    title: "Mindfulness",
    body: "Notice what is happening in the present moment without immediately judging it or reacting to it.",
  },
  {
    title: "Emotion Regulation",
    body: "Understand emotions, what influences them, and how to respond with more intention.",
  },
  {
    title: "Distress Tolerance",
    body: "Get through difficult moments without making the situation worse, especially when it cannot be fixed right away.",
  },
  {
    title: "Interpersonal Effectiveness",
    body: "Communicate needs, set boundaries, navigate conflict, and care for relationships while respecting yourself.",
  },
];

const policy = [
  [
    "What stays on your phone",
    "Open Chair works without an account. It saves entries in a local database on your device, including feelings, reflections, exercise responses, sleep logs, library items, and support details such as schedules, notes, phone numbers, links and meeting passcodes. Patterns are calculated on your device. We do not receive a copy of your journal or provide app-managed cloud sync."
  ],
  [
    "Your choices",
    "A fresh installation starts empty unless you restore data. Anyone with access to your unlocked app may see saved entries. Use a device passcode and leave sensitive optional fields blank. Open Chair does not add a separate layer of database encryption. Your device backups may include app data."
  ],
  [
    "Optional podcast searches",
    "When you request artwork or details, the app can send a show name, search terms or podcast ID to Apple, or a Spotify link to Spotify. Keep personal information out of search fields. You can skip searches and save items manually."
  ],
  [
    "Artwork and links",
    "Displaying a cover can contact its image host automatically, including when you revisit a saved item. The host can receive your IP address and the requested image URL. To avoid this, omit artwork or remove the cover URL. Opening a saved link or phone number passes it to the relevant app or service. Those providers handle requests under their own privacy policies."
  ],
  [
    "Tracking and diagnostics",
    "Open Chair has no advertising or developer analytics SDKs. We do not sell personal information or use entries for tracking. Apple may provide crash reports, usage statistics or feedback under its own settings and terms."
  ],
  [
    "Keeping and deleting data",
    "Entries remain on your device until removed. Use the delete controls where available. Deleting a support leaves its takeaways in your history. To remove the entire local database on iPhone, choose Delete App, rather than Offload App. This can permanently erase your journal. Manage backup copies separately in your device settings. We cannot retrieve your local entries."
  ],
  [
    "Support and privacy requests",
    "Email Jennifer Talbot at jenniferltalbot82@gmail.com for support, privacy questions or to request deletion of correspondence. We use your address and what you send to respond and troubleshoot. We keep messages only as long as needed to resolve the issue or meet legal obligations. Please leave out journal entries, access codes and other people’s details."
  ],
  [
    "Changes",
    "We will update this policy and its date when our practices change."
  ]
];

export default function Settings() {
  const [showPolicy, setShowPolicy] = useState(false);
  const repository = useRepository();
  const action = useAction();
  const [message, setMessage] = useState("");

  return (
    <Screen>
      <Heading>About & Settings</Heading>
      <Copy muted>Open Chair · Reflect. Adjust. Grow.</Copy>

      <Card tinted>
        <Eyebrow>How Open Chair works</Eyebrow>
        <Copy>
          Open Chair is built to help you slow down, notice what is happening,
          and respond with more intention.
        </Copy>

        <View style={styles.flowList}>
          {flowSteps.map((step, index) => (
            <View key={step.title}>
              <View style={styles.flowCard}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.flowCopy}>
                  <Text style={styles.flowTitle}>{step.title}</Text>
                  <Text style={styles.flowBody}>{step.body}</Text>
                </View>
              </View>
              {index < flowSteps.length - 1 && (
                <Text accessibilityElementsHidden style={styles.flowArrow}>
                  ↓
                </Text>
              )}
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Eyebrow>About the tools</Eyebrow>
        <Copy>
          Many of the tools in Open Chair are inspired by skills used in DBT,
          or Dialectical Behavior Therapy.
        </Copy>

        <View style={styles.dbtGrid}>
          {dbtAreas.map((area) => (
            <View key={area.title} style={styles.dbtCard}>
              <Text style={styles.dbtTitle}>{area.title}</Text>
              <Text style={styles.dbtBody}>{area.body}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card tinted>
        <Eyebrow>What is DBT?</Eyebrow>
        <Copy>
          DBT stands for Dialectical Behavior Therapy. It is an evidence-based
          form of therapy that teaches practical skills for handling intense
          emotions, stressful situations, relationships, and overwhelming
          moments.
        </Copy>
        <Copy>
          One of its core ideas is that two things can be true at the same
          time: you can accept what you are feeling right now and still choose
          to respond differently.
        </Copy>
        <Copy muted>
          Open Chair uses DBT-informed tools to support reflection, grounding,
          and intentional action. You do not need to know DBT or be in therapy
          to use them.
        </Copy>
      </Card>

      <Card>
        <Eyebrow>About this space</Eyebrow>
        <Copy>
          Open Chair is a reflection and self-awareness tool. It does not
          provide medical or mental health diagnosis, therapy, or emergency
          support.
        </Copy>
        <Copy muted>
          Feelings are information. Patterns describe entries, not causes.
        </Copy>
      </Card>

      <Card>
        <Eyebrow>Privacy & your data</Eyebrow>
        <Copy>
          Entries are stored on this device. Device backups may include them.
          Podcast searches and cover images can contact outside services.
        </Copy>
        <Button
          secondary
          label={showPolicy ? "Close privacy policy" : "Read privacy policy"}
          onPress={() => setShowPolicy((open) => !open)}
        />
        {showPolicy && (
          <>
            <Copy muted>Privacy policy · December 16, 2026</Copy>
            {policy.map(([title, body]) => (
              <View key={title}>
                <Heading small>{title}</Heading>
                <Copy>{body}</Copy>
              </View>
            ))}
          </>
        )}
      </Card>

      <Card>
        <Eyebrow>Help & feedback</Eyebrow>
        <Copy>Email jenniferltalbot82@gmail.com with a description of the problem and your device model.</Copy>
        <Copy muted>Leave out personal entries and meeting details.</Copy>
        <Copy>Open Chair 1.0.0</Copy>
      </Card>

      {__DEV__ && (
        <Card>
          <Eyebrow>Development only</Eyebrow>
          <Copy>
            Demo history is synthetic, marked internally, and only added when
            you choose. Seeding replaces previous demo entries.
          </Copy>
          <Button
            label={action.busy ? "Working…" : "Seed demo history"}
            disabled={action.busy}
            onPress={() =>
              action.run(async () => {
                await repository.seed();
                setMessage(
                  "18 days of demo history added. Open Patterns to explore.",
                );
              })
            }
          />
          <Button
            secondary
            label="Clear demo data"
            disabled={action.busy}
            onPress={() =>
              confirmDelete(
                "Clear demo history?",
                () =>
                  void action.run(async () => {
                    await repository.clear(true);
                    setMessage("Demo history cleared.");
                  }),
              )
            }
          />
          <Button
            secondary
            label="Clear all local data"
            disabled={action.busy}
            onPress={() =>
              confirmDelete(
                "Delete all local data?",
                () =>
                  void action.run(async () => {
                    await repository.clear();
                    setMessage("All local data cleared.");
                  }),
                "This permanently removes check-ins, reflections, tool sessions, supports, and takeaways from this device.",
              )
            }
          />
          <ErrorMessage message={action.error} />
          {!!message && <Copy>{message}</Copy>}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flowList: {
    gap: 0,
  },
  flowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.primary,
  },
  stepNumberText: {
    color: c.onPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  flowCopy: {
    flex: 1,
    gap: 3,
  },
  flowTitle: {
    color: c.ink,
    fontSize: 17,
    fontWeight: "700",
  },
  flowBody: {
    color: c.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  flowArrow: {
    alignSelf: "center",
    color: c.primary,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: "600",
  },
  dbtGrid: {
    gap: 10,
  },
  dbtCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.tint,
    gap: 5,
  },
  dbtTitle: {
    color: c.primary,
    fontSize: 16,
    fontWeight: "700",
  },
  dbtBody: {
    color: c.ink,
    fontSize: 14,
    lineHeight: 20,
  },
});
