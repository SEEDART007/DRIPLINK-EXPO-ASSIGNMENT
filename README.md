# React Native Video Player with ASS Subtitles

This is a React Native application that plays video files and displays **ASS (Advanced SubStation Alpha) subtitles**. It provides customizable subtitle options and video controls for a smooth viewing experience.

---

## Features

- Play local video files with **native controls**.
- Load and display **ASS subtitle files**.
- Toggle subtitles on or off.
- Adjust subtitle font size dynamically.
- Switch between dark and light subtitle backgrounds.
- Automatically scales video according to device width while maintaining aspect ratio.
- Subtitles are displayed over the video with proper positioning and styling.

---

## Installation

1. **Clone the repository**:

```bash
git clone <repository-url>
cd <repository-directory>
```

2. **Install dependencies**:

```bash
npm install
```

or

```bash
yarn install
```

3. **Install Expo CLI** if you haven't already:

```bash
npm install -g expo-cli
```

4. **Start the project**:

```bash
expo start
```

---

## Usage

1. Place your video file in the `assets` folder (default: `sample.mp4`).
2. Place your subtitle file in **ASS format** in the `assets` folder (default: `subtitles.ass`).
3. The app automatically loads the video and subtitles when it starts.
4. Use the on-screen controls to:
   - Toggle subtitles visibility.
   - Increase or decrease subtitle font size.
   - Change subtitle background from dark to light.

---

## ASS Subtitle Support

The app parses ASS subtitle files and displays the text based on the timing information.  

- Only the `[Events]` section of the ASS file is processed.
- Inline formatting tags in ASS (like `{\i1}` or `{\b0}`) are removed automatically.
- Line breaks (`\N`) in the subtitle text are preserved.

---

## Components

- **Video Player**
  - Uses `expo-av`'s `Video` component.
  - Supports native playback controls.
  - Adjusts video size to maintain aspect ratio.

- **Subtitles**
  - Positioned dynamically above the bottom of the video.
  - Can toggle dark/light background for better readability.
  - Font size is adjustable via controls.

- **Controls**
  - Toggle subtitles visibility.
  - Increase or decrease font size.
  - Switch background color (dark/light).

---

## Code Structure

- `App.js`: Main entry point for the app.
- `assets/`: Folder for videos and subtitle files.
- `parseAss(content)`: Parses the ASS subtitle file into an array of subtitles with start and end times.
- `handlePlaybackStatusUpdate(status)`: Updates the currently visible subtitle according to the video playback time.
- `handleVideoLoad(status)`: Adjusts video dimensions according to the device screen.

---

## Dependencies

- `react-native`  
- `expo-av` – for video playback  
- `expo-file-system` – to read local files  
- `expo-asset` – to load assets  
- `@expo/vector-icons` – for icons  

---

## Customization

- Adjust subtitle default font size by modifying the `fontSize` state.
- Change subtitle background default color by modifying `darkBackground` state.
- Modify video source and subtitles by replacing files in the `assets` folder.

---

## License

This project is open-source and available under the MIT License.

