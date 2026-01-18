// screens/HomeScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ImageBackground,
  Image,
  TouchableOpacity,
} from "react-native";
import { Header, Icon } from "@rneui/themed";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { signOut } from "firebase/auth";

import GeminiService from "../components/gemini";
import { auth } from "../config";
import VoiceComp from "./voice"; 

const imageBg =
  "https://static.vecteezy.com/system/resources/thumbnails/006/429/746/small/abstract-background-gradient-abstract-modern-background-for-mobile-apps-free-vector.jpg";
const logo =
  "https://cdn.vectorstock.com/i/500p/34/66/fact-check-inverted-circle-black-vector-57143466.jpg";

const HomeScreen = () => {
  const navigation = useNavigation();
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      alert("Please enter or speak a statement to check.");
      return;
    }

    const result = await GeminiService.fetchResponse(trimmed);
    console.log("Gemini result:", result);
console.log("FETCH RESULT (raw):", JSON.stringify(result, null, 2));
console.log("success:", result?.success, "result:", result?.result, "error:", result?.errorMessage);
    if (result.success) {
      setResponse(result.result || "No response");
    } else {
      setResponse(result.errorMessage || "Unable to fetch response");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      alert("User signed out");
      // navigation.replace("Profile"); // only if you are not using onAuthStateChanged
    } catch (error) {
      alert("Logout error: " + error);
      console.error("Logout failed", error);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ImageBackground source={{ uri: imageBg }} resizeMode="cover" style={styles.image}>
        <SafeAreaProvider>
          <Header
            leftComponent={{ icon: "menu", color: "#fff" }}
            centerComponent={{ text: "Fact Checker", style: styles.heading }}
            containerStyle={{
              backgroundColor: "lightblue",
              justifyContent: "space-around",
            }}
            rightComponent={
              <Icon
                name="logout"
                type="material"
                color="white"
                onPress={handleLogout}
              />
            }
          />

          <Image source={{ uri: logo }} style={styles.logo} />

          <TextInput
            placeholder="Enter or speak a statement to verify"
            placeholderTextColor="#eee"
            value={prompt}
            onChangeText={setPrompt}
            style={styles.promptInput}
          />

          {/* ✅ Voice is now separate component file */}
          <VoiceComp onFinalText={setPrompt} />

          <TouchableOpacity onPress={handleGenerate} style={styles.factBtn}>
            <Text style={styles.factBtnText}>GO</Text>
          </TouchableOpacity>

          <Text style={styles.resultBox}>
            {response || "Response will appear here"}
          </Text>
        </SafeAreaProvider>
      </ImageBackground>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  image: {
    flex: 1,
    justifyContent: "center",
  },
  heading: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignSelf: "center",
    margin: 20,
    borderWidth: 2,
    borderColor: "white",
  },
  promptInput: {
    height: 40,
    borderColor: "white",
    borderWidth: 1,
    borderRadius: 20,
    marginHorizontal: 10,
    paddingHorizontal: 10,
    textAlign: "center",
    color: "white",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  factBtn: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    justifyContent: "center",
    alignSelf: "center",
    backgroundColor: "black",
    borderColor: "white",
    marginTop: 12,
  },
  factBtnText: {
    marginTop: 2,
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 40,
    color: "white",
  },
  resultBox: {
    width: "80%",
    height: 200,
    backgroundColor: "transparent",
    borderWidth: 2,
    alignSelf: "center",
    borderRadius: 20,
    borderColor: "white",
    textAlign: "center",
    margin: 20,
    padding: 10,
    color: "white",
  },
});
