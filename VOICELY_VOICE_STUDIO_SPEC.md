# Voicely Voice Studio Specification

## Overview
Voicely Voice Studio is a customer-facing feature for exploring, creating, and managing voices.

## Interface sections
1. **Explore Voices** — browse available voices with filters.  
2. **Create Voice** — create a new voice from provider templates.  
3. **Clone My Voice** — instant or professional cloning.  
4. **Design a Voice** — customize voice parameters (pitch, speed, style).  
5. **My Voice Library** — manage saved voices.  
6. **Voice Preview** — listen to a voice sample.  
7. **Assign Voice to Agent** — link a voice to an AI agent.

## Voice library fields
- Voice name  
- Provider  
- Voice type  
- Language  
- Accent  
- Gender presentation (if provider supplies it)  
- Voice description  
- Preview  
- Availability  
- Assigned agents  
- Usage statistics

## Filtering
- Language  
- Accent  
- Provider  
- Voice type  
- Clone status

## Rules
- Do not invent voice metadata. Only display what the provider returns.  
- Voice preview must use the actual provider voice.  
- Assignment must update the agent configuration.  
- Usage statistics must reflect real calls.

## Known limitations (as of this pass)
- No Voice Studio UI exists.  
- No voice library database table exists.  
- No voice assignment endpoint exists beyond existing agent config.
