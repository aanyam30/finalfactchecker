import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView,
} from "react-native";
import * as Device from "expo-device";

let Voice;
if (Platform.OS !== "web") {
  Voice = require("@react-native-voice/voice").default;
}

export default function VoiceComp({ onFinalText }) {
  const [isListening, setIsListening] = useState(false);
  const [partial, setPartial] = useState("");
  const [finalText, setFinalText] = useState("");
  const [error, setError] = useState("");

  const webRecRef = useRef(null);

  useEffect(() => {
    if (Platform.OS === "web" || !Voice) return;

    Voice.onSpeechStart = () => setError("");
    Voice.onSpeechEnd = () => setIsListening(false);
    Voice.onSpeechError = (e) => {
      setError(String(e?.error?.message || e?.message || "Speech error"));
      setIsListening(false);
    };
    Voice.onSpeechPartialResults = (e) => {
      const txt = (e.value && e.value[0]) || "";
      setPartial(txt);
    };
    Voice.onSpeechResults = (e) => {
      const txt = (e.value && e.value[0]) || "";
      setFinalText((prev) => {
        const newText = prev ? prev + " " + txt : txt;
        onFinalText?.(newText);
        return newText;
      });
      setPartial("");
    };

    return () => {
      try {
        Voice.destroy().then(Voice.removeAllListeners);
      } catch {}
    };
  }, [onFinalText]);

  const start = async () => {
    setError("");

    if (Platform.OS === "web") {
      const SR =
        window.SpeechRecognition || window.webkitSpeechRecognition || null;
      if (!SR) {
        setError("Web Speech API not supported in this browser.");
        return;
      }

      const rec = new SR();
      webRecRef.current = rec;
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = true;

      rec.onresult = (event) => {
        let interim = "";
        let finalChunk = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalChunk += transcript + " ";
          else interim += transcript;
        }

        if (interim) setPartial(interim);

        if (finalChunk) {
          setFinalText((prev) => {
            const newText = prev ? prev + " " + finalChunk : finalChunk;
            onFinalText?.(newText);
            return newText;
          });
          setPartial("");
        }
      };

      rec.onerror = (e) => {
        setError(e?.error || "Speech error");
        setIsListening(false);
      };
      rec.onend = () => setIsListening(false);

      try {
        rec.start();
        setIsListening(true);
      } catch (e) {
        setError(String(e));
      }
      return;
    }

    try {
      await Voice.start("en-US");
      setIsListening(true);
    } catch (e) {
      setError(String(e?.message || e));
    }
  };

  const stop = async () => {
    if (Platform.OS === "web") {
      const rec = webRecRef.current;
      try {
        rec && rec.stop();
      } catch {}
      setIsListening(false);
      return;
    }

    try {
      await Voice.stop();
      setIsListening(false);
    } catch (e) {
      setError(String(e?.message || e));
    }
  };

  const clearText = () => {
    setPartial("");
    setFinalText("");
    setError("");
    onFinalText?.("");
  };

  const listeningHint =
    Platform.OS === "web"
      ? "Web Speech API"
      : `${Device.osName || "Device"} • ${Platform.OS.toUpperCase()}`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Voice Input</Text>
      <Text style={styles.sub}>{listeningHint}</Text>

      <View style={styles.row}>
        {!isListening ? (
          <TouchableOpacity style={[styles.btn, styles.start]} onPress={start}>
            <Text style={styles.btnText}>Start</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.btn, stylesVoice.stop]} onPress={stop}>
            <Text style={styles.btnText}>Stop</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.btn, stylesVoice.clear]} onPress={clearText}>
          <Text style={styles.btnText}>Clear</Text>
        </TouchableOpacity>
      </View>

      {!!error && <Text style={styles.error}>⚠️ {error}</Text>}

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Live:</Text>
        <Text style={styles.text}>{partial || "…"}</Text>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockTitle}>Recognized text:</Text>
        <ScrollView style={styles.scrollBox}>
          <Text style={styles.final}>{finalText || "—"}</Text>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 5,
    backgroundColor: "#7db4ebff",
    borderRadius:50,
  
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 4,
    alignSelf:'center'
  },
  sub: {
    fontSize: 10,
    color: "#64748b",
    marginBottom: 14,
    alignSelf:'center'
  },

  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },

  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  start: {
    backgroundColor: "teal",
  },
  btnText: {
    color: "white",
    fontWeight: "800",
  },

  error: {
    marginTop: 4,
    marginBottom: 10,
    color: "crimson",
    fontWeight: "700",
  },

  block: {
    backgroundColor: "rgba(135, 200, 196, 1)",
    borderRadius: 50,
    padding: 5,
    marginTop: 5,
    marginLeft:5,
    borderWidth: 2,
    borderColor: "rgba(95, 158, 155, 1)",
    height:60
  },
  blockTitle: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 8,
  },
  text: {
    fontSize: 15,
    color: "#111827",
  },
  scrollBox: {
    maxHeight: 110,
  },
  final: {
    fontSize: 15,
    lineHeight: 22,
    color: "#0f172a",
  },
});

const stylesVoice = StyleSheet.create({
  stop: { backgroundColor: "rgba(220,20,60,0.92)" },
  clear: { backgroundColor: "rgba(70,70,70,0.92)" },
});
