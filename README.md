# Noise Detector

A real-time ambient noise monitoring web application with a beautiful semicircular gauge display.

## Features

- **Real-time Audio Monitoring**: Continuously monitors microphone input using Web Audio API
- **Visual Gauge Display**: Semicircular gauge showing current noise levels in dB
- **Color-coded Feedback**: Green (quiet), Yellow (moderate), Red (loud) based on noise thresholds
- **Microphone Selection**: Choose from available audio input devices
- **Audio Feedback**: Beep sound when noise exceeds safe threshold
- **Responsive Design**: Modern UI built with Tailwind CSS and Alpine.js

## How It Works

The application uses the Web Audio API to:

1. Capture audio from the selected microphone
2. Analyze frequency data using FFT (Fast Fourier Transform)
3. Calculate RMS (Root Mean Square) values for noise level measurement
4. Convert RMS to approximate dBFS (decibels relative to full scale)
5. Display results on a dynamic SVG gauge

## Technical Details

- **Audio Analysis**: 256-point FFT for real-time frequency analysis
- **Noise Calculation**: RMS-based algorithm for accurate level measurement
- **dB Conversion**: Logarithmic conversion from linear RMS to decibel scale
- **Gauge Rendering**: SVG path calculations for smooth arc animations

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari (limited Web Audio API support)

## Usage

1. Open `index.html` in a modern web browser
2. Allow microphone access when prompted
3. Select your preferred microphone from the dropdown
4. Click "Start Monitoring" to begin
5. Speak or make noise to see the gauge respond in real-time

## File Structure

```
noise-detector/
├── index.html          # Main HTML file with UI components
├── script.js           # JavaScript logic and audio processing
└── README.md           # This documentation file
```

## Dependencies

- **Tailwind CSS**: Utility-first CSS framework for styling
- **Alpine.js**: Lightweight JavaScript framework for reactive components
- **Web Audio API**: Native browser API for audio processing

## Development

The code is structured with:

- **Separation of Concerns**: HTML for structure, JavaScript for logic
- **ES6 Classes**: Modern JavaScript with class-based architecture
- **Async/Await**: Clean asynchronous code for audio operations
- **Modular Design**: Easy to extend and maintain

## Screenshots
<img width="1920" height="1085" alt="image" src="https://github.com/user-attachments/assets/786915ec-5d1e-421b-a1aa-8cecd390e2f1" />

