import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  View,
  StyleSheet,
  Text,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { Video } from "expo-av";
import * as FileSystem from "expo-file-system";
import { Asset } from "expo-asset";
import { Ionicons } from "@expo/vector-icons";

export default function App() {
  const videoRef = useRef(null);


  const [assContent, setAssContent] = useState(null);
  const [subtitles, setSubtitles] = useState([]);
  const [currentSubtitle, setCurrentSubtitle] = useState("");
  const [fontSize, setFontSize] = useState(20);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [darkBackground, setDarkBackground] = useState(true);
  const [videoDimensions, setVideoDimensions] = useState({
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").width * (10 / 16),
  });

  // Load ASS file on mount
  useEffect(() => {
    loadAssFile();
  }, []);

  const loadAssFile = async () => {
    try {
      const asset = Asset.fromModule(require("./assets/subtitles.ass"));
      await asset.downloadAsync();
      const uri = asset.localUri || asset.uri;
      const content = await FileSystem.readAsStringAsync(uri);

      setAssContent(content);
      setSubtitles(parseAss(content));
    } catch (error) {
      console.error("Error loading ASS file:", error);
    }
  };

  //ass parsing util
  const parseAss = (content) => {
    const lines = content.split("\n");
    const events = [];
    let inEvents = false;

    for (const line of lines) {
      if (line.startsWith("[Events]")) {
        inEvents = true;
        continue;
      }
      if (!inEvents || line.startsWith("Format:")) continue;

      if (line.startsWith("Dialogue:")) {
        const parts = line.split(",");
        if (parts.length >= 10) {
          const start = parseTime(parts[1]);
          const end = parseTime(parts[2]);
          const text = parts
            .slice(9)
            .join(",")
            .replace(/\\N/g, "\n")
            .replace(/\{.*?\}/g, "")
            .trim();

          if (text && !text.includes("\r")) events.push({ start, end, text });
        }
      }
    }
    return events;
  };

  const parseTime = (timeStr) => {
    const [hours, minutes, seconds] = timeStr.split(":").map(Number);
    return hours * 3600 + minutes * 60 + seconds;
  };

  //video handler
  const handlePlaybackStatusUpdate = useCallback(
    (status) => {
      if (!status.isLoaded || subtitles.length === 0) return;

      const currentTime = status.positionMillis / 1000;
      const activeSub = subtitles.find(
        (sub) => currentTime >= sub.start && currentTime <= sub.end
      );

      setCurrentSubtitle(activeSub?.text || "");
    },
    [subtitles]
  );

  const handleVideoLoad = (status) => {
    const { width, height } = status.naturalSize || {};
    if (width && height) {
      const screenWidth = Dimensions.get("window").width;
      const aspectRatio = width / height;

      setVideoDimensions({
        width: screenWidth,
        height: screenWidth / aspectRatio,
      });
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Video */}
        <Video
          ref={videoRef}
          style={[styles.video, videoDimensions]}
          source={require("./assets/sample.mp4")}
          useNativeControls
          resizeMode="contain"
          isLooping
          onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
          onLoad={handleVideoLoad}
        />

        {/* Controls */}
        <View style={styles.controlsContainer}>
          <View style={styles.controls}>
            {/* Toggle Subtitles */}
            <TouchableOpacity
              style={[styles.controlButton, showSubtitles && styles.activeButton]}
              onPress={() => setShowSubtitles((prev) => !prev)}
            >
              <Ionicons
                name={showSubtitles ? "eye" : "eye-off"}
                size={24}
                color={showSubtitles ? "#4CAF50" : "#fff"}
              />
              <Text
                style={[styles.controlText, showSubtitles && styles.activeText]}
              >
                {showSubtitles ? "Visible" : "Hidden"}
              </Text>
            </TouchableOpacity>

            {/* Font Size Controls */}
            <View style={styles.fontControls}>
              <TouchableOpacity
                style={styles.fontControlButton}
                onPress={() => setFontSize((prev) => Math.max(12, prev - 2))}
              >
                <Ionicons name="remove-circle" size={24} color="#fff" />
              </TouchableOpacity>

              <View style={styles.fontSizeDisplay}>
                <Text style={styles.fontSizeText}>{fontSize}px</Text>
              </View>

              <TouchableOpacity
                style={styles.fontControlButton}
                onPress={() => setFontSize((prev) => prev + 2)}
              >
                <Ionicons name="add-circle" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Toggle Background */}
            <TouchableOpacity
              style={[styles.controlButton, darkBackground && styles.activeButton]}
              onPress={() => setDarkBackground((prev) => !prev)}
            >
              <Ionicons
                name="contrast"
                size={24}
                color={darkBackground ? "#FF9800" : "#fff"}
              />
              <Text
                style={[styles.controlText, darkBackground && styles.activeText]}
              >
                {darkBackground ? "Dark" : "Light"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Subtitles */}
        {showSubtitles && currentSubtitle ? (
          <View
            style={[
              styles.subtitleContainer,
              {
                bottom:
                  (Dimensions.get("window").height - videoDimensions.height) /
                    2 +
                  60,
                maxWidth: videoDimensions.width * 0.95,
                backgroundColor: darkBackground
                  ? "rgba(0,0,0,0.7)"
                  : "rgba(255,255,255,0.8)",
              },
            ]}
          >
            <Text
              style={[
                styles.subtitleText,
                {
                  fontSize,
                  color: darkBackground ? "#fff" : "#000",
                },
              ]}
            >
              {currentSubtitle}
            </Text>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#000" },
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#000",
    paddingTop: 10,
  },
  video: {
    backgroundColor: "#000",
    borderRadius: 12,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  controlsContainer: {
    width: "100%",
    paddingHorizontal: 20,
    marginTop: 15,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(30, 30, 30, 0.8)",
    borderRadius: 15,
    padding: 12,
    paddingHorizontal: 15,
  },
  controlButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    borderRadius: 10,
    minWidth: 70,
  },
  activeButton: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  controlText: {
    color: "#aaa",
    fontSize: 12,
    marginTop: 4,
    fontWeight: "500",
  },
  activeText: {
    color: "#fff",
    fontWeight: "600",
  },
  fontControls: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    borderRadius: 20,
    padding: 5,
  },
  fontControlButton: {
    padding: 5,
  },
  fontSizeDisplay: {
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginHorizontal: 8,
  },
  fontSizeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  subtitleContainer: {
    position: "absolute",
    alignSelf: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  subtitleText: {
    fontWeight: "500",
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.9)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    lineHeight: 26,
  },
});
