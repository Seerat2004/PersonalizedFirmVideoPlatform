
import sys
import os
import numpy as np
import soundfile as sf
from kokoro import KPipeline

def generate_audio(input_path, output_path):
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Script not found: {input_path}")

    with open(input_path, "r", encoding="utf-8") as file:
        text = file.read().strip()

    if not text:
        raise ValueError("Input script is empty")

    pipeline = KPipeline(lang_code="a")

    generator = pipeline(
        text,
        voice="am_michael",
        speed=1.0
    )

    audio_segments = []

    for result in generator:
        if result.audio is not None:
            audio_segments.append(result.audio.numpy())

    if not audio_segments:
        raise RuntimeError("No audio generated")

    audio = np.concatenate(audio_segments)

    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    sf.write(output_path, audio, 24000)

    print(f"Audio generated: {output_path}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python generate_audio.py input.txt output.wav")
        sys.exit(1)

    generate_audio(sys.argv[1], sys.argv[2])
