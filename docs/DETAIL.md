![Voice mode: the native DSH chat with a blue cross in the composer's send-button position; a side guide shows the five bars when off, the cross when on, and the send arrow while typing](preview.svg)

Voice mode adds no panel of its own. It only takes over the composer's send-button position, leaving the chat thread, streaming output, model selector and permission controls untouched.

### The three button states

- **Off, empty composer**: five vertical bars on the same solid primary circle as the send button. Click to enter voice mode and start listening.
- **On, empty composer, sendable**: the five bars become a cross on the same solid primary fill, with a gentle pulse. Click the cross to leave; the native send button returns.
- **Text or attachments present**: the native send arrow comes back. Clicking it triggers DSH's own submit, steer and queue behaviour.
- **While the assistant is generating**: DSH's native Stop button stays in place; the voice button does not cover it.

### Reading replies

- Every newly finalized assistant message with readable text (a stage reply) is queued for reading immediately, without waiting for the turn to end; the final reply is read next.
- A new user message (spoken or typed) stops the current playback and clears the old queue.
- The next audio segment is requested only shortly before the current one finishes; leaving or interrupting stops further requests.
- Code blocks, tables and formulas follow the existing Read aloud skip rules. A message with nothing readable is skipped and listening resumes.
- Recoverable read failures keep the reading plan and resume from the failed segment. Errors appear in a compact card above the send button, not a full-screen panel.

### Listening and sending

- Local audio-level detection starts the recording. About **2 seconds** of silence ends the utterance, transcribes it with the configured speech service and sends it; resumed speech resets the timer. One utterance is capped at 60 seconds.
- Spoken messages are sent through the session's ordinary message API and never overwrite an existing draft. A non-empty draft or attachment pauses listening and shows the send arrow instead.
- It is half-duplex and turn-based: the microphone stays closed while a reply is generated or read, then listening resumes. There is no full-duplex or live barge-in.
- Window blur, a hidden page, a session switch or another surface taking over the composer exits voice mode and stops microphone and playback; the running answer is not cancelled.

### Privacy, cost and limits

- Recordings are encoded in memory and sent only to the configured speech-to-text service; they are never saved. The microphone opens only while requesting or listening.
- Recognition and reading reuse the existing Voice input and Read aloud settings and billing (possibly metered against your DeepSeek account or API key). Enable those two plugins and complete sign-in or model preparation first.
- This is turn-based voice mode, not full-duplex live speech; there are no live captions or word-level highlighting.
- The 2-second silence window and the 60-second utterance cap are not configurable yet.
- Headphones or a quiet room are recommended so speaker output is not picked up by the microphone.
