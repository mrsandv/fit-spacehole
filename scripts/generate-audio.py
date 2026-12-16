#!/usr/bin/env python3
"""
Generador reproducible de audios en español usando Piper TTS (open source) + ffmpeg.
Genera clips MP3 ligeros en public/audio/ para guía manos libres 100% offline.
"""

from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"

CLIPS: dict[str, str] = {
    # Comunes / transiciones
    "common_warmup_intro": (
        "Antes de empezar, realiza cinco minutos de calentamiento suave de bajo impacto, "
        "como caminar o bicicleta estática. Puedes saltar este paso cuando estés listo."
    ),
    "common_prep": "Prepárate para el siguiente ejercicio.",
    "common_start_hold": "Mantén la postura.",
    "common_switch_side": "Cambia de lado con calma.",
    "common_side_right": "Lado derecho.",
    "common_side_left": "Lado izquierdo.",
    "common_rest": "Descansa unos segundos.",
    "common_next_set": "Descansa y prepárate para la siguiente serie.",
    "common_last_rep": "Última repetición.",
    "common_halfway": "Vas a la mitad del tiempo.",
    "common_cooldown_intro": (
        "Excelente trabajo en fortalecimiento. Ahora repetimos suavemente los estiramientos "
        "para relajar la espalda."
    ),
    "common_complete": (
        "Rutina completada. Excelente trabajo cuidando tu columna. "
        "Recuerda hidratarte y escuchar siempre a tu cuerpo."
    ),

    # Ejercicio 1: Rotaciones de cabeza
    "ex01_intro": (
        "Ejercicio uno: Rotaciones de cabeza. Siéntate o ponte de pie con el peso parejo "
        "y lleva suavemente la barbilla al pecho."
    ),
    "ex01_tip": "Recuerda: no subas los hombros durante el ejercicio.",
    "ex01_phase_right": "Gira la cabeza a la derecha hasta que tu oreja quede sobre el hombro. Mantén.",
    "ex01_phase_left": "Regresa al centro y gira suavemente a la izquierda. Mantén.",
    "ex01_phase_cw": "Haz tres círculos lentos de la cabeza en sentido horario.",
    "ex01_phase_ccw": "Ahora repite tres círculos lentos en sentido antihorario.",

    # Ejercicio 2: Extensión en cuatro apoyos
    "ex02_intro": (
        "Ejercicio dos: Extensión de espalda en cuatro apoyos. "
        "Colócate con las manos debajo de los hombros y las rodillas bajo la cadera."
    ),
    "ex02_phase_a": "Avanza el peso hacia adelante, redondea los hombros y deja caer suavemente la espalda baja.",
    "ex02_phase_b": "Ahora lleva la cadera hacia los talones con los brazos extendidos al frente.",
    "ex02_tip": "Tip: mira hacia el suelo para mantener el cuello alineado.",

    # Ejercicio 3: Rotación sentado
    "ex03_intro": (
        "Ejercicio tres: Estiramiento de rotación sentado. Siéntate con piernas estiradas, "
        "cruza una pierna sobre la otra y gira el tronco hacia la pierna doblada mirando sobre el hombro."
    ),
    "ex03_tip": "Tip: mantén la espalda erguida y los huesos de la pelvis apoyados en el suelo.",

    # Ejercicio 4: Lateral sentado modificado
    "ex04_intro": (
        "Ejercicio cuatro: Estiramiento lateral sentado modificado. "
        "Siéntate con una pierna extendida de lado y la otra doblada."
    ),
    "ex04_phase_a": "Espalda recta, flexiona desde la cadera y estira las manos hacia los dedos del pie.",
    "ex04_phase_b": "Ahora redondea la espalda y acerca suavemente la cabeza a la rodilla.",
    "ex04_tip": "Tip: mantén la pierna extendida completamente recta mientras bajas la cabeza.",

    # Ejercicio 5: Rodilla al pecho
    "ex05_intro": (
        "Ejercicio cinco: Rodilla al pecho. Acuéstate boca arriba, lleva una rodilla al pecho "
        "sujetándola con las manos y pega la espalda al suelo."
    ),
    "ex05_tip": "Tip: aprieta los abdominales y no dejes que la pelvis caiga.",

    # Ejercicio 6: Bird Dog
    "ex06_intro": (
        "Ejercicio seis: Bird Dog, extensión alternada de brazo y pierna. "
        "En cuatro apoyos, activa el abdomen, estira un brazo al frente y extiende la pierna contraria."
    ),
    "ex06_tip": "Tip: mantén el abdomen contraído y la espalda recta.",

    # Ejercicio 7: Plancha
    "ex07_intro": (
        "Ejercicio siete: Plancha. Acuéstate boca abajo con los antebrazos apoyados, "
        "activa abdomen y glúteos y despega las rodillas manteniendo el cuerpo recto."
    ),
    "ex07_tip": "Tip: no dejes que la pelvis caiga y respira de forma constante.",

    # Ejercicio 8: Plancha lateral modificada
    "ex08_intro": (
        "Ejercicio ocho: Plancha lateral modificada. Acuéstate de lado con la pierna inferior doblada "
        "y la superior recta, codo bajo el hombro, y eleva la cadera."
    ),
    "ex08_tip": "Tip: mantén el cuello alineado y el codo justo debajo del hombro.",

    # Ejercicio 9: Puente de cadera
    "ex09_intro": (
        "Ejercicio nueve: Puente de cadera. Acuéstate boca arriba con rodillas dobladas, "
        "activa abdomen y glúteos y eleva la pelvis alineando hombros, caderas y rodillas."
    ),
    "ex09_tip": "Tip: apoya el peso en los omóplatos, no en el cuello.",

    # Ejercicio 10: Contracción abdominal
    "ex10_intro": (
        "Ejercicio diez: Contracción abdominal. Acuéstate boca arriba con rodillas dobladas "
        "y activa los abdominales llevando el ombligo suavemente hacia el suelo."
    ),
    "ex10_tip": "Tip: aplana la zona lumbar contra el suelo sin contener la respiración.",

    # Ejercicio 11: Abdominal crunch
    "ex11_intro": (
        "Ejercicio once: Abdominal crunch. Acuéstate boca arriba con rodillas dobladas "
        "y manos detrás de la cabeza. Eleva cabeza y omóplatos dos segundos y baja despacio."
    ),
    "ex11_phase_a": "Arriba.",
    "ex11_phase_b": "Baja despacio.",
    "ex11_tip": "Tip: relaja el cuello y no tires de la cabeza con las manos.",
}


def main() -> None:
    if len(sys.argv) < 2:
        print("Uso: python3 scripts/generate-audio.py /ruta/al/modelo.onnx [ruta_binario_piper]")
        sys.exit(1)

    model_path = Path(sys.argv[1])
    piper_bin = sys.argv[2] if len(sys.argv) > 2 else "piper"
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    for key, text in CLIPS.items():
        wav_path = AUDIO_DIR / f"{key}.wav"
        mp3_path = AUDIO_DIR / f"{key}.mp3"

        subprocess.run(
            [
                piper_bin,
                "--model",
                str(model_path),
                "--length_scale",
                "1.04",
                "--sentence_silence",
                "0.25",
                "--output_file",
                str(wav_path),
            ],
            input=text.encode("utf-8"),
            check=True,
        )

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(wav_path),
                "-af",
                "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-50dB,loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ac",
                "1",
                "-ar",
                "24000",
                "-b:a",
                "48k",
                str(mp3_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        wav_path.unlink(missing_ok=True)
        print(f"OK: {mp3_path.name}")

    print(f"\nGenerados {len(CLIPS)} clips MP3 en {AUDIO_DIR}")


if __name__ == "__main__":
    main()
