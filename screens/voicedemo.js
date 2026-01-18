// import Voice, {
//   SpeechResultsEvent,
//   SpeechErrorEvent,
//   SpeechRecognizedEvent,
//   SpeechStartEvent,
//   SpeechEndEvent,
//   SpeechPartialResultsEvent,
// } from '@react-native-voice/voice';
// import { Header as HeaderRNE } from '@rneui/themed';

// export default function FactCheckerScreen() {
//   const [query, setQuery] = useState('');
//   const [isListening, setIsListening] = useState(false);
//   const [isBusy, setIsBusy] = useState(false);
//   const lastPartialRef = useRef<string>('');

//   // Bind voice events once
//   useEffect(() => {
//     Voice.onSpeechStart = (_: SpeechStartEvent) => setIsBusy(true);
//     Voice.onSpeechRecognized = (_: SpeechRecognizedEvent) => {};
//     Voice.onSpeechEnd = (_: SpeechEndEvent) => {
//       setIsListening(false);
//       setIsBusy(false);
//     };
//     Voice.onSpeechError = (e: SpeechErrorEvent) => {
//       setIsListening(false);
//       setIsBusy(false);
//       Alert.alert('Speech error', e.error?.message ?? 'Unknown error');
//     };
//     Voice.onSpeechPartialResults = (e: SpeechPartialResultsEvent) => {
//       const text = (e.value?.[0] ?? '').trim();
//       lastPartialRef.current = text;
//       if (text) setQuery(text);
//     };
//     Voice.onSpeechResults = (e: SpeechResultsEvent) => {
//       const text = (e.value?.[0] ?? '').trim();
//       if (text) setQuery(text);
//       setIsListening(false);
//       setIsBusy(false);
//     };

//     return () => {
//       Voice.destroy().then(Voice.removeAllListeners);
//     };
//   }, []);

//   const startListening = useCallback(async () => {
//     try {
//       setIsListening(true);
//       setIsBusy(true);
//       // change locale as needed, e.g. 'en-IN', 'hi-IN'
//       await Voice.start('en-IN', {
//         RECOGNIZER_ENGINE: 'Google', // Android hint
//         EXTRA_PARTIAL_RESULTS: true,
//       });
//     } catch (err: any) {
//       setIsListening(false);
//       setIsBusy(false);
//       Alert.alert('Mic not available', err?.message ?? 'Failed to start listening');
//     }
//   }, []);

//   const stopListening = useCallback(async () => {
//     try {
//       await Voice.stop();
//     } catch (err: any) {
//       await Voice.cancel();
//     } finally {
//       setIsListening(false);
//       setIsBusy(false);
//     }
//   }, []);

//   const toggleMic = useCallback(() => {
//     if (isListening) stopListening();
//     else startListening();
//   }, [isListening, startListening, stopListening]);

//   const handleSubmit = useCallback(() => {
//     // TODO: plug this into your fact-check pipeline (API/search)
//     // For now, we just alert the dictated query.
//     Alert.alert('Fact check query', query || 'No query');
//   }, [query]);

//   return (
//     <View style={styles.root}>
//       <HeaderRNE
//         centerComponent={{ text: 'Fact Checker', style: { color: 'white', fontSize: 20, fontWeight: '700' } }}
//         backgroundColor="teal"
//       />

//       <View style={styles.card}>
//         <Text style={styles.label}>Ask something to verify</Text>

//         <TextInput
//           value={query}
//           onChangeText={setQuery}
//           placeholder="e.g., The Taj Mahal was built in 1632."
//           multiline
//           style={styles.input}
//         />

//         <View style={styles.row}>
//           <TouchableOpacity onPress={toggleMic} style={[styles.micBtn, isListening && styles.micBtnActive]} activeOpacity={0.85}>
//             {isBusy ? <ActivityIndicator /> : <Text style={styles.micText}>{isListening ? 'Stop' : 'Speak'}</Text>}
//           </TouchableOpacity>

//           <TouchableOpacity onPress={handleSubmit} style={styles.goBtn} activeOpacity={0.85}>
//             <Text style={styles.goText}>Check Facts</Text>
//           </TouchableOpacity>
//         </View>

//         <Text style={styles.hint}>
//           Tip: You can speak naturally. We’ll convert speech to text and feed it to the checker.
//         </Text>
//       </View>
//     </View>
//   );
// }